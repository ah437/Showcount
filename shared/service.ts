// Every rule of the product. The server runs it on Postgres, the browser version runs it on Postgres in the tab.
import { z } from 'zod';
import { RATES, goingRate, learn, turnout, bestOrder, PAST, type Group } from './model.ts';
import { compare, sampleSize, splitCheck } from './stats.ts';
import { MEALS } from './order.ts';
import { isOn, sliderHint, type Felt, type Rollout } from './flags.ts';

export type Db = { query(sql: string, params?: unknown[]): Promise<{ rows: any[] }> };
export class Problem extends Error { status: number; constructor(status: number, message: string) { super(message); this.status = status; } }
function stop(when: unknown, status: number, message: string): asserts when is false | null | undefined | 0 | '' { if (when) throw new Problem(status, message); }

export const PLANNED = sampleSize(0.5, 0.65); // people per question before the test is read
export const ANSWERS = ['going', 'maybe', 'no'] as const;
type Answer = (typeof ANSWERS)[number];
export type Event = { id: string; name: string; place: string; starts_at: number; order_by: number; food: string; feeds: number; price_cents: number; regret: number; walk_ins: number; check_sent_at: number | null;
  ordered_at: number | null; ordered_packs: number | null; suggested_packs: number | null; forecast_low: number | null; forecast_high: number | null; closed_at: number | null; walked_in: number; club_id: string; felt: Felt | null };
export type Guest = { id: string; event_id: string; name: string; answer: Answer; meal: string; version: 'A' | 'B' | null; check_answer: 'yes' | 'no' | null; came: boolean };
export type Past = { id: string; name: string; yes: number; maybe: number; came: number };
export type Score = { event_id: string; name: string; starts_at: number; yes: number; came: number; plates: number; extra: number; short: number; beat_usual: boolean; in_range: boolean; forecast_low: number; forecast_high: number; saved_cents: number; felt: Felt | null };

const text = (max: number, what: string) => z.string(`Add ${what}.`).trim().min(1, `Add ${what}.`).max(max, `Keep ${what} under ${max} characters.`);
const whole = (lo: number, hi: number, what: string) => z.coerce.number(`${what} has to be a number.`).int(`${what} has to be a whole number.`).min(lo, `${what} has to be at least ${lo}.`).max(hi, `${what} can't be more than ${hi}.`);
const food = { food: text(40, 'what you’re ordering'), feeds: whole(1, 100, 'People each one feeds'), price_cents: whole(0, 1_000_000, 'Price'), regret: whole(1, 20, 'The slider'), walk_ins: whole(0, 200, 'Walk-ins') };
const person = { name: text(60, 'a name'), answer: z.enum(ANSWERS, 'Pick yes, maybe or no.'), meal: z.enum(MEALS, 'Pick a meal option.') };
const read = <T extends z.ZodType>(schema: T, a: unknown): z.infer<T> => { const r = schema.safeParse(a ?? {}); if (!r.success) throw new Problem(400, r.error.issues[0].message); return r.data; };
// A backup file. Guests' private links are left out on purpose: the file might get emailed around.
const date = z.number().nullable(), int = z.number().int().nullable();
const BACKUP = z.object({
  showcount: z.literal(1, 'That isn’t a Showcount backup.'), name: text(60, 'a name'),
  past: z.array(z.object({ name: z.string().max(80), said_yes: z.number().int().min(1).max(500), said_maybe: z.number().int().min(0).max(500), came: z.number().int().min(0).max(1000) })).max(500),
  events: z.array(z.object({ name: z.string().max(80), place: z.string().max(80), starts_at: z.number(), order_by: z.number(), food: z.string().max(40), feeds: z.number().int().min(1).max(100), price_cents: z.number().int().min(0), regret: z.number().int().min(1).max(20), walk_ins: z.number().int().min(0).max(200),
    check_sent_at: date, ordered_at: date, ordered_packs: int, suggested_packs: int, forecast_low: int, forecast_mid: int, forecast_high: int, closed_at: date, walked_in: z.number().int().min(0), felt: z.enum(['too little', 'about right', 'too much']).nullable(),
    guests: z.array(z.object({ name: z.string().max(60), answer: z.enum(ANSWERS), meal: z.enum(MEALS), version: z.enum(['A', 'B']).nullable(), check_answer: z.enum(['yes', 'no']).nullable(), came: z.boolean() })).max(500) })).max(500),
}, 'That isn’t a Showcount backup.');
const S = {
  club: z.object({ name: text(60, 'a name for your group') }),
  past: z.object({ name: text(80, 'a name').default('Past event'), yes: whole(1, 500, 'Yeses'), maybe: whole(0, 500, 'Maybes').default(0), came: whole(0, 1000, 'People who came') }),
  event: z.object({ name: text(80, 'an event name'), place: text(80, 'a place'), starts_at: z.coerce.number('Pick a start time.'), order_by: z.coerce.number('Pick an order deadline.'), ...food }),
  food: z.object(food).partial(), guests: z.object({ guests: z.array(z.object({ ...person, came: z.boolean().default(false) })).min(1, 'There’s nobody on that list.').max(500, 'That’s more than 500 people.') }),
  felt: z.object({ felt: z.enum(['too little', 'about right', 'too much'], 'Pick one.') }), early: z.object({ early: z.boolean('Pick on or off.') }), backup: BACKUP,
  rsvp: z.object(person), packs: z.object({ packs: whole(0, 1000, 'The order') }), guest: z.object({ came: z.boolean(), answer: person.answer, check_answer: z.enum(['yes', 'no']) }).partial(),
};

export type Options = { db: Db; insights: Record<string, string>; site?: Record<string, string>; rollout?: Rollout; now?: () => number; newId: (n: number) => string; hash: (s: string) => string | Promise<string> };
export function makeService({ db, insights, site = {}, rollout = {}, now = Date.now, newId, hash }: Options) {
  const ms = (r: any) => { if (r) for (const k in r) if (r[k] instanceof Date) r[k] = +r[k]; return r; };
  const all = async (sql: string, p: unknown[] = []) => (await db.query(sql, p)).rows.map(ms);
  const one = async (sql: string, p: unknown[] = []) => (await all(sql, p))[0];
  const at = () => new Date(now());
  const insert = (table: string, row: object) => { const k = Object.keys(row); return db.query(`INSERT INTO ${table} (${k}) VALUES (${k.map((_, i) => '$' + (i + 1))})`, Object.values(row)); };
  const track = (name: string, club: string, event: string | null = null, guest: string | null = null) => insert('activity', { at: at(), name, club_id: club, event_id: event, guest_id: guest });

  const club = async (key?: string) => { const c = key && await one('SELECT id, name, sample, early FROM club WHERE key_hash = $1', [await hash(key)]); if (!c) throw new Problem(401, 'This organizer link isn’t valid.'); return c as { id: string; name: string; sample: boolean; early: boolean }; };
  const own = async (key: string | undefined, id: string): Promise<Event> => { const c = await club(key), e = await one('SELECT * FROM event WHERE id = $1 AND club_id = $2', [id, c.id]); if (!e) throw new Problem(404, 'We couldn’t find that event.'); return e; };
  const guestsOf = (id: string): Promise<Guest[]> => all('SELECT id, event_id, name, answer, meal, version, check_answer, came FROM guest WHERE event_id = $1 ORDER BY created_at, name, id', [id]);
  const pastOf = (id: string): Promise<Past[]> => all('SELECT id, name, said_yes AS yes, said_maybe AS maybe, came FROM past_event WHERE club_id = $1 ORDER BY created_at, id', [id]);

  const status = (g: Guest) => (g.answer === 'no' || g.check_answer === 'no' ? 'released' : g.check_answer === 'yes' ? 'confirmed' : g.answer) as 'released' | 'confirmed' | 'going' | 'maybe';
  // Silence says little an hour after we ask and a lot by the deadline, so it's phased in
  function groupsFor(e: Event, guests: Guest[], when: number): (Group & { key: string })[] {
    const n = { released: 0, confirmed: 0, going: 0, maybe: 0 }; guests.forEach(g => { if (g.answer !== 'no') n[status(g)]++; });
    const wait = e.check_sent_at ? Math.min(1, Math.max(0, (when - e.check_sent_at) / Math.max(1, e.order_by - e.check_sent_at))) : 0;
    const base = goingRate(guests.filter(g => g.answer === 'going').length), fade = (p: number) => p + (p * RATES.silent / 0.63 - p) * wait;
    return [{ key: 'confirmed', n: n.confirmed, p: RATES.confirmed }, { key: 'going', n: n.going, p: fade(base) }, { key: 'maybe', n: n.maybe, p: fade(RATES.maybe) }, { key: 'released', n: n.released, p: RATES.released }];
  }
  async function memory(e: Event) { // what earlier events say about this group
    const events: Event[] = await all('SELECT * FROM event WHERE club_id = $1 AND closed_at IS NOT NULL AND starts_at < $2', [e.club_id, new Date(e.starts_at)]);
    const seen = await Promise.all(events.map(async p => { const gs = await guestsOf(p.id); return { groups: groupsFor(p, gs, p.order_by), came: gs.filter(g => g.answer !== 'no' && g.came).length }; }));
    return learn([...(await pastOf(e.club_id)).map(PAST), ...seen]);
  }
  async function forecast(e: Event, guests: Guest[]) {
    const groups = groupsFor(e, guests, e.ordered_at ?? Math.min(now(), e.order_by)), group = await memory(e), t = turnout(groups, group, e.walk_ins);
    const meals: Record<string, number> = {}; guests.forEach(g => { if (g.answer !== 'no') meals[g.meal] = (meals[g.meal] ?? 0) + 1; });
    return { ...t, groups, club: group, meals, best: bestOrder(t.pmf, e), yes: guests.filter(g => g.answer === 'going').length, maybe: guests.filter(g => g.answer === 'maybe').length };
  }
  async function hint(e: Event) { // only for groups that have the flag
    const c = await one('SELECT id, early FROM club WHERE id = $1', [e.club_id]); if (e.ordered_at || !isOn('slider_hint', c, rollout)) return null;
    const rated = await all('SELECT felt, regret FROM event WHERE club_id = $1 AND closed_at IS NOT NULL AND felt IS NOT NULL ORDER BY starts_at', [e.club_id]); return sliderHint(rated.map(r => r.felt), e.regret, rated.at(-1)?.regret);
  }
  const score = (id: string): Promise<Score | undefined> => one('SELECT * FROM event_score WHERE event_id = $1', [id]);
  async function view(id: string) { const event: Event = await one('SELECT * FROM event WHERE id = $1', [id]), guests = await guestsOf(id); return { event, guests: guests.map(g => ({ ...g, status: status(g) })), forecast: await forecast(event, guests), score: (await score(id)) ?? null, hint: await hint(event) }; }
  const open = (e: Event) => !e.ordered_at && !e.closed_at && now() < e.order_by;
  const card = (e: Event) => ({ id: e.id, name: e.name, place: e.place, starts_at: e.starts_at, order_by: e.order_by, open: open(e) });
  const guestBy = async (token?: string) => { const g = token && await one('SELECT * FROM guest WHERE token_hash = $1', [await hash(token)]); if (!g) throw new Problem(404, 'This link isn’t valid any more.'); return [g as Guest, await one('SELECT * FROM event WHERE id = $1', [g.event_id]) as Event] as const; };
  const guestView = ([g, e]: readonly [Guest, Event]) => ({ event: card(e), name: g.name, answer: g.answer, version: g.version, check: g.check_answer, checking: !!e.check_sent_at && !!g.version && open(e) });
  const coin = (id: string) => { let h = 2166136261; for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 7) & 1 ? 'B' : 'A'; };

  type Id = { id: string };
  const ops = {
    async createClub(a: { name: string }) { const { name } = read(S.club, a), key = newId(24), id = newId(10); await insert('club', { id, name, key_hash: await hash(key), created_at: at() }); await track('club_created', id); return { key, name }; },
    async club(_: object, key?: string) {
      const c = await club(key), events: (Event & { yes: number })[] = await all(`SELECT e.*, (SELECT count(*) FROM guest g WHERE g.event_id = e.id AND g.answer = 'going')::int AS yes FROM event e WHERE club_id = $1 ORDER BY starts_at DESC`, [c.id]);
      return { name: c.name, sample: c.sample, early: c.early, events, scores: await all('SELECT * FROM event_score WHERE club_id = $1 ORDER BY starts_at DESC', [c.id]) as Score[], past: await pastOf(c.id) };
    },
    async updateClub(a: { early: boolean }, key?: string) { const c = await club(key), { early } = read(S.early, a); await db.query('UPDATE club SET early = $2 WHERE id = $1', [c.id, early]); await track(early ? 'early_on' : 'early_off', c.id); return { early }; },
    async rate(a: Id & { felt: Felt }, key?: string) { const e = await own(key, a.id), { felt } = read(S.felt, a); stop(!e.closed_at, 409, 'Finish the event first.'); await db.query('UPDATE event SET felt = $2 WHERE id = $1', [e.id, felt]); await track('order_rated', e.club_id, e.id); return view(e.id); },
    async backup(_: object, key?: string) {
      const c = await club(key), events = await all('SELECT * FROM event WHERE club_id = $1 ORDER BY starts_at, id', [c.id]);
      return S.backup.parse({ showcount: 1, name: c.name, past: await all('SELECT name, said_yes, said_maybe, came FROM past_event WHERE club_id = $1 ORDER BY created_at, id', [c.id]), events: await Promise.all(events.map(async e => ({ ...e, guests: await guestsOf(e.id) }))) });
    },
    async restore(a: unknown, key?: string) { // adds to what's there and never overwrites, so a wrong file can't wipe anything
      const c = await club(key), ok = S.backup.safeParse(a); if (!ok.success) throw new Problem(400, 'That isn’t a Showcount backup, or it’s been damaged. Nothing was changed.');
      const b = ok.data, t = at(), when = (n: number | null) => (n === null ? null : new Date(n)); stop(c.sample, 409, 'The example can’t be changed this way.');
      const have = new Set((await all('SELECT name, starts_at FROM event WHERE club_id = $1', [c.id])).map(e => e.name + e.starts_at)), fresh = b.events.filter(e => !have.has(e.name + e.starts_at));
      const old = (await pastOf(c.id)).map(p => `${p.name}|${p.yes}|${p.maybe}|${p.came}`), past = b.past.filter(p => { const i = old.indexOf(`${p.name}|${p.said_yes}|${p.said_maybe}|${p.came}`); if (i < 0) return true; old.splice(i, 1); return false; });
      for (const p of past) await insert('past_event', { ...p, id: newId(10), club_id: c.id, created_at: t });
      for (const { guests, ...e } of fresh) {
        const id = newId(10); await insert('event', { ...e, id, club_id: c.id, created_at: t, starts_at: when(e.starts_at), order_by: when(e.order_by), check_sent_at: when(e.check_sent_at), ordered_at: when(e.ordered_at), closed_at: when(e.closed_at) });
        for (const g of guests) await insert('guest', { ...g, id: newId(10), event_id: id, created_at: t });
      }
      await track('backup_restored', c.id); return { events: fresh.length, past: past.length, skipped: b.events.length - fresh.length + b.past.length - past.length };
    },
    async addPast(a: { name?: string; yes: number; maybe?: number; came: number }, key?: string) { const c = await club(key), p = read(S.past, a), id = newId(10); await insert('past_event', { id, club_id: c.id, name: p.name, said_yes: p.yes, said_maybe: p.maybe, came: p.came, created_at: at() }); await track('past_event_added', c.id); return { id }; },
    async removePast(a: Id, key?: string) { const c = await club(key); await db.query('DELETE FROM past_event WHERE id = $1 AND club_id = $2', [a.id, c.id]); return { ok: true }; },
    async createEvent(a: z.input<typeof S.event>, key?: string) {
      const c = await club(key), e = read(S.event, a);
      stop(e.starts_at <= now(), 400, 'Pick a start time in the future.'); stop(e.order_by > e.starts_at, 400, 'The order deadline has to be before the event starts.'); stop(e.order_by <= now(), 400, 'That order deadline has already passed.');
      const id = newId(10); await insert('event', { ...e, id, club_id: c.id, starts_at: new Date(e.starts_at), order_by: new Date(e.order_by), created_at: at() }); await track('event_created', c.id, id); return { id };
    },
    async event(a: Id, key?: string) { await own(key, a.id); return view(a.id); },
    async updateEvent(a: Id & z.input<typeof S.food>, key?: string) {
      const e = await own(key, a.id); stop(e.ordered_at, 409, 'The order is locked. Unlock it to change this.'); const f = read(S.food, a), k = Object.keys(f);
      if (k.length) await db.query(`UPDATE event SET ${k.map((x, i) => `${x} = $${i + 2}`)} WHERE id = $1`, [e.id, ...Object.values(f)]); return view(e.id);
    },
    async addGuests(a: Id & z.input<typeof S.guests>, key?: string) {
      const e = await own(key, a.id); stop(e.closed_at, 409, 'This event is closed.'); const { guests } = read(S.guests, a), t = at(), have = (await guestsOf(e.id)).length;
      stop(have + guests.length > 500, 409, 'An event can have up to 500 people.');
      const p: unknown[] = [e.id, t], rows = guests.map(g => { p.push(newId(10), g.name, g.answer, g.meal, g.came); const n = p.length; return `($${n - 4}, $1, $${n - 3}, $${n - 2}, $${n - 1}, $${n}, $2)`; });
      await db.query(`INSERT INTO guest (id, event_id, name, answer, meal, came, created_at) VALUES ${rows}`, p); await track('guests_added', e.club_id, e.id); return view(e.id);
    },
    async updateGuest(a: Id & { guest: string } & z.input<typeof S.guest>, key?: string) { // the door list, and changes the organizer hears about
      const e = await own(key, a.id); stop(e.closed_at, 409, 'This event is closed. Reopen it to make changes.'); const f = read(S.guest, a), k = Object.keys(f); stop(!k.length, 400, 'Nothing to change.');
      const g = await one(`UPDATE guest SET ${k.map((x, i) => `${x} = $${i + 3}`)} WHERE id = $1 AND event_id = $2 RETURNING id`, [a.guest, e.id, ...Object.values(f)]); stop(!g, 404, 'We couldn’t find that person.');
      if (f.came) await track('checked_in', e.club_id, e.id, a.guest); return view(e.id);
    },
    async sendCheck(a: Id, key?: string) {
      const e = await own(key, a.id); stop(e.ordered_at, 409, 'The order is already locked.'); stop(e.check_sent_at, 409, 'You’ve already asked everyone.'); stop(now() >= e.order_by, 409, 'The order deadline has passed.');
      const gs = (await guestsOf(e.id)).filter(g => g.answer !== 'no' && !g.check_answer); stop(!gs.length, 409, 'Nobody has said yes or maybe yet.');
      await db.query('UPDATE event SET check_sent_at = $2 WHERE id = $1', [e.id, at()]);
      const b = gs.filter(g => coin(g.id) === 'B').map(g => g.id); await db.query(`UPDATE guest SET version = CASE WHEN id = ANY($2::text[]) THEN 'B' ELSE 'A' END WHERE id = ANY($1::text[])`, [gs.map(g => g.id), b]);
      await track('check_sent', e.club_id, e.id); return view(e.id);
    },
    async lockOrder(a: Id & { packs: number }, key?: string) {
      const e = await own(key, a.id), { packs } = read(S.packs, a), f = await forecast(e, await guestsOf(e.id)); stop(e.closed_at, 409, 'This event is closed.'); stop(!f.yes && !f.maybe, 409, 'Add your guests first.');
      const done = await one('UPDATE event SET ordered_at = $2, ordered_packs = $3, suggested_packs = $4, forecast_low = $5, forecast_mid = $6, forecast_high = $7 WHERE id = $1 AND ordered_at IS NULL RETURNING id', [e.id, at(), packs, f.best.packs, f.low, f.mid, f.high]);
      stop(!done, 409, 'The order is already locked.'); await track('order_locked', e.club_id, e.id); return view(e.id);
    },
    async unlockOrder(a: Id, key?: string) { const e = await own(key, a.id); stop(e.closed_at, 409, 'This event is closed.'); stop(now() >= e.starts_at, 409, 'The event has started, so the order stays as it was.');
      await db.query('UPDATE event SET ordered_at = NULL, ordered_packs = NULL, suggested_packs = NULL, forecast_low = NULL, forecast_mid = NULL, forecast_high = NULL WHERE id = $1', [e.id]); await track('order_unlocked', e.club_id, e.id); return view(e.id); },
    async walkIn(a: Id & { by: 1 | -1 }, key?: string) { const e = await own(key, a.id); stop(e.closed_at, 409, 'This event is closed.'); await db.query('UPDATE event SET walked_in = greatest(0, walked_in + $2::int) WHERE id = $1', [e.id, a.by === -1 ? -1 : 1]); return view(e.id); },
    async close(a: Id, key?: string) { const e = await own(key, a.id); stop(!e.ordered_at, 409, 'Lock an order first, so there’s something to score.'); stop(!(await one('SELECT 1 AS x FROM guest WHERE event_id = $1 AND came UNION ALL SELECT 1 FROM event WHERE id = $1 AND walked_in > 0 LIMIT 1', [e.id])), 409, 'Mark who came first. Closing an empty door list would teach the forecast that nobody shows up.');
      await db.query('UPDATE event SET closed_at = coalesce(closed_at, $2) WHERE id = $1', [e.id, at()]); await track('event_closed', e.club_id, e.id); return view(e.id); },
    async reopen(a: Id, key?: string) { const e = await own(key, a.id); await db.query('UPDATE event SET closed_at = NULL WHERE id = $1', [e.id]); await track('event_reopened', e.club_id, e.id); return view(e.id); },
    async forget(a: Id, key?: string) { const e = await own(key, a.id); stop(!e.closed_at, 409, 'Close the event first.'); await db.query(`UPDATE guest g SET name = 'Guest ' || r.n, token_hash = NULL FROM (SELECT id, row_number() OVER (ORDER BY created_at, id) AS n FROM guest WHERE event_id = $1) r WHERE r.id = g.id`, [e.id]); return view(e.id); },
    async insights(_: object, key?: string) {
      const c = await club(key), r: Record<string, any[]> = {}; for (const [k, sql] of Object.entries(insights)) r[k] = await all(sql, [c.id]);
      const arm = (v: string) => ({ asked: 0, answered: 0, kept: 0, came: 0, ...r.experiment.find(x => x.version === v) }), A = arm('A'), B = arm('B');
      return { sample: c.sample, orders: r.orders as Score[], answers: r.answers as { answer: string; people: number; came: number }[], funnel: r.funnel[0] as Record<string, number>, sql: insights,
        experiment: { A, B, planned: PLANNED, split: splitCheck(A.asked, B.asked), result: compare({ x: A.kept, n: A.asked }, { x: B.kept, n: B.asked }) } };
    },
    async site() { const r: Record<string, any[]> = {}; for (const [k, sql] of Object.entries(site)) r[k] = await all(sql); return { rows: r, sql: site }; },
    async invite(a: Id) { const e = await one('SELECT * FROM event WHERE id = $1', [a.id]); if (!e) throw new Problem(404, 'We couldn’t find that event.'); await track('invite_viewed', e.club_id, e.id); return card(e); },
    async rsvp(a: Id & z.input<typeof S.rsvp>) {
      const e: Event = await one('SELECT * FROM event WHERE id = $1', [a.id]); if (!e) throw new Problem(404, 'We couldn’t find that event.'); stop(!open(e), 409, 'RSVPs are closed because the food’s been ordered.'); const g = read(S.rsvp, a); stop((await guestsOf(e.id)).length >= 500, 409, 'This event is full.');
      const token = newId(24), id = newId(10), late = e.check_sent_at && g.answer === 'going'; // answered after the check went out: fresh news, but not part of the test
      await insert('guest', { id, event_id: e.id, token_hash: await hash(token), ...g, check_answer: late ? 'yes' : null, check_at: late ? at() : null, created_at: at() }); await track('rsvp_' + g.answer, e.club_id, e.id, id); return { token };
    },
    async me(_: object, token?: string) { return guestView(await guestBy(token)); },
    async answer(a: { check?: 'yes' | 'no'; answer?: Answer }, token?: string) {
      const [g, e] = await guestBy(token); stop(!open(e), 409, 'The food’s been ordered, so answers are locked.');
      if (a.check) { stop(!['yes', 'no'].includes(a.check), 400, 'Pick one.'); stop(!e.check_sent_at, 409, 'There’s nothing to answer yet.'); await db.query('UPDATE guest SET check_answer = $2, check_at = $3 WHERE id = $1', [g.id, a.check, at()]); await track('check_' + a.check, e.club_id, e.id, g.id); }
      else { const { answer } = read(z.object({ answer: person.answer }), a), fresh = e.check_sent_at && answer === 'going'; await db.query('UPDATE guest SET answer = $2, check_answer = CASE WHEN $3 THEN \'yes\' ELSE check_answer END WHERE id = $1', [g.id, answer, !!fresh]); await track('rsvp_changed', e.club_id, e.id, g.id); }
      return guestView(await guestBy(token));
    },
  };
  return { ops, db };
}
export type Service = ReturnType<typeof makeService>;
export type Ops = Service['ops'];
export type EventView = Awaited<ReturnType<Ops['event']>>;
export type Insights = Awaited<ReturnType<Ops['insights']>>;
// One typed function to call anything, whether it goes over the network or stays in the tab
export type Api = <K extends keyof Ops>(op: K, args?: Parameters<Ops[K]>[0]) => Promise<Awaited<ReturnType<Ops[K]>>>;
