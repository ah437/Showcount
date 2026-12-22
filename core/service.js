// Every rule of the product lives here. The server and the browser demo both call it, with different storage.
import { RATES, goingRate, learn, turnout, bestOrder, chanceOfEnough, costOf } from './model.js';
import { compare, sampleSize } from './stats.js';

export const MEALS = ['No preference', 'Vegetarian', 'Vegan', 'Halal'];
export const PLANNED_PER_VERSION = sampleSize(0.50, 0.65);
export class Problem extends Error { constructor(status, message) { super(message); this.status = status; } }
const stop = (cond, status, msg) => { if (cond) throw new Problem(status, msg); };
const text = (v, max, name) => { const s = String(v ?? '').trim().slice(0, max); stop(!s, 400, `Add ${name}.`); return s; };
const num = (v, lo, hi, name) => { const n = Number(v); stop(v === '' || v == null || !Number.isFinite(n) || n < lo || n > hi, 400, `${name} must be between ${lo} and ${hi}.`); return n; };

export function makeService({ store, now = Date.now, newId, hash = x => x }) {
  const track = (name, clubId, eventId, guestId = null) => store.addActivity({ at: now(), name, club_id: clubId, event_id: eventId, guest_id: guestId });

  // What a guest's latest answer means, and the rate that goes with it
  const statusOf = g => g.answer === 'no' || g.check_answer === 'no' ? 'released' : g.check_answer === 'yes' ? 'confirmed' : g.answer;
  function groupsFor(e, guests, at = now()) {
    const c = { going: 0, maybe: 0, confirmed: 0, released: 0 };
    guests.forEach(g => { if (g.answer !== 'no') c[statusOf(g)]++; });
    // Silence says little an hour after we ask and a lot by the order deadline, so it is phased in
    const wait = e.check_sent_at ? Math.min(1, Math.max(0, (at - e.check_sent_at) / Math.max(1, e.order_by - e.check_sent_at))) : 0;
    const yes = guests.filter(g => g.answer === 'going').length, base = goingRate(yes), fade = p => p + (p * RATES.silent / 0.63 - p) * wait;
    return [{ key: 'confirmed', n: c.confirmed, p: RATES.confirmed }, { key: 'going', n: c.going, p: fade(base) },
      { key: 'maybe', n: c.maybe, p: fade(RATES.maybe) }, { key: 'released', n: c.released, p: RATES.released }];
  }
  function clubHistory(clubId, before) {
    return learn(store.eventsOf(clubId).filter(e => e.closed_at && e.starts_at < before).map(e => {
      const gs = store.guestsOf(e.id);
      return { groups: groupsFor(e, gs, e.order_by), came: gs.filter(g => g.answer !== 'no' && g.came).length };
    }));
  }
  function forecast(e, guests) {
    const at = e.ordered_at ?? Math.min(now(), e.order_by), groups = groupsFor(e, guests, at), club = clubHistory(e.club_id, e.starts_at);
    const t = turnout(groups, club, e.walk_ins), food = { feeds: e.feeds, price: e.price, regret: e.regret };
    const best = bestOrder(t.pmf, food), yes = guests.filter(g => g.answer === 'going').length;
    const expected = Object.fromEntries(MEALS.map(m => [m, 0])), list = guests.filter(g => g.answer !== 'no');
    list.forEach(g => { expected[g.meal]++; });
    const allYes = Math.ceil(yes / e.feeds);
    return { ...t, groups, best, club: { shift: club.shift, sd: club.sd, events: club.events }, yes, maybe: guests.filter(g => g.answer === 'maybe').length,
      allYes: { packs: allYes, plates: allYes * e.feeds, enough: chanceOfEnough(t.pmf, allYes * e.feeds), cost: costOf(t.pmf, allYes * e.feeds, e.price / e.feeds, e.regret) },
      meals: MEALS.slice(1).map(m => ({ meal: m, plates: list.length ? Math.ceil(expected[m] / list.length * best.plates) : 0 })).filter(m => m.plates) };
  }
  function result(e, guests) {
    if (!e.closed_at) return null;
    const came = guests.filter(g => g.came).length + e.walked_in, plates = e.ordered_packs * e.feeds, yes = guests.filter(g => g.answer === 'going').length;
    const short = Math.max(0, came - plates), extra = Math.max(0, plates - came), usual = Math.ceil(yes / e.feeds) * e.feeds;
    const mistakes = n => Math.max(0, n - came) + e.regret * Math.max(0, came - n); // in wasted plates, by the organizer's own rule
    return { came, plates, yes, short, extra, good: mistakes(plates) < mistakes(usual), // the main measure, see D7
      inRange: e.forecast_low == null ? null : came >= e.forecast_low && came <= e.forecast_high,
      saved: (Math.ceil(yes / e.feeds) - e.ordered_packs) * e.price };
  }
  const versionOf = id => { let h = 2166136261; for (const c of id) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 7) & 1 ? 'B' : 'A'; };
  function experiment(clubIds) {
    const arms = { A: { asked: 0, answered: 0, right: 0, n: 0 }, B: { asked: 0, answered: 0, right: 0, n: 0 } };
    clubIds.flatMap(id => store.eventsOf(id)).filter(e => e.check_sent_at && e.closed_at).forEach(e => store.guestsOf(e.id).filter(g => g.version).forEach(g => {
      const a = arms[g.version]; a.asked++; a.n++;
      if (g.check_answer) { a.answered++; if ((g.check_answer === 'yes') === !!g.came) a.right++; }
    }));
    return { arms, planned: PLANNED_PER_VERSION, result: compare({ x: arms.A.right, n: arms.A.n }, { x: arms.B.right, n: arms.B.n }) };
  }

  const club = key => { const c = key && store.clubByKey(hash(key)); stop(!c, 401, 'This organizer link is not valid.'); return c; };
  const own = (key, id) => { const c = club(key), e = store.event(id); stop(!e || e.club_id !== c.id, 404, 'Event not found.'); return [e, c]; };
  const view = e => { const guests = store.guestsOf(e.id); return { event: e, guests: guests.map(({ token_hash, ...g }) => ({ ...g, status: statusOf(g) })), forecast: forecast(e, guests), result: result(e, guests) }; };
  const guestView = g => { const e = store.event(g.event_id); return { event: publicEvent(e), name: g.name, answer: g.answer, meal: g.meal, version: g.version, check: g.check_answer,
    checking: !!e.check_sent_at && !!g.version && !e.ordered_at && now() < e.order_by }; };
  const publicEvent = e => ({ id: e.id, name: e.name, place: e.place, starts_at: e.starts_at, order_by: e.order_by, open: !e.ordered_at && !e.closed_at && now() < e.order_by });
  const food = a => ({ food: text(a.food, 40, 'what you are ordering'), feeds: Math.round(num(a.feeds, 1, 100, 'People each one feeds')), price: num(a.price, 0.01, 5000, 'Price'),
    regret: num(a.regret, 1, 20, 'Regret'), walk_ins: num(a.walk_ins, 0, 200, 'Walk-ins') });

  const ops = {
    createClub(a) {
      const key = newId(24), c = { id: newId(10), name: text(a.name, 60, 'a name for your group'), key_hash: hash(key), created_at: now(), sample: 0 };
      store.addClub(c); track('club_created', c.id, null); return { key, name: c.name };
    },
    club(a, key) { const c = club(key); return { name: c.name, sample: !!c.sample, events: store.eventsOf(c.id).sort((x, y) => y.starts_at - x.starts_at).map(e => { const g = store.guestsOf(e.id);
      return { ...e, yes: g.filter(x => x.answer === 'going').length, result: result(e, g) }; }) }; },
    createEvent(a, key) {
      const c = club(key), starts = num(a.starts_at, 1, 1e14, 'Start time'), by = num(a.order_by, 1, 1e14, 'Order deadline');
      stop(starts <= now(), 400, 'Pick a start time in the future.'); stop(by >= starts, 400, 'The order deadline has to be before the event starts.'); stop(by <= now(), 400, 'The order deadline has already passed.');
      const e = { id: newId(10), club_id: c.id, name: text(a.name, 80, 'an event name'), place: text(a.place, 80, 'a place'), starts_at: starts, order_by: by, ...food(a), created_at: now(),
        check_sent_at: null, ordered_at: null, ordered_packs: null, forecast_low: null, forecast_mid: null, forecast_high: null, closed_at: null, walked_in: 0 };
      store.addEvent(e); track('event_created', c.id, e.id); return { id: e.id };
    },
    event(a, key) { return view(own(key, a.id)[0]); },
    updateFood(a, key) { const [e] = own(key, a.id); stop(e.ordered_at, 409, 'The order is already locked.'); store.updateEvent(e.id, food({ ...e, ...a })); return view(store.event(e.id)); },
    sendCheck(a, key) {
      const [e, c] = own(key, a.id); stop(e.ordered_at, 409, 'The order is already locked.'); stop(e.check_sent_at, 409, 'You already asked everyone.');
      stop(now() >= e.order_by, 409, 'The order deadline has passed.');
      const gs = store.guestsOf(e.id).filter(g => g.answer !== 'no'); stop(!gs.length, 409, 'Nobody has said yes or maybe yet.');
      store.updateEvent(e.id, { check_sent_at: now() }); gs.forEach(g => store.updateGuest(g.id, { version: versionOf(g.id) })); track('check_sent', c.id, e.id); return view(store.event(e.id));
    },
    lockOrder(a, key) {
      const [e, c] = own(key, a.id); stop(e.ordered_at, 409, 'The order is already locked.');
      const packs = Math.round(num(a.packs, 0, 1000, 'Order size')), f = forecast(e, store.guestsOf(e.id));
      store.updateEvent(e.id, { ordered_at: now(), ordered_packs: packs, forecast_low: f.low, forecast_mid: f.mid, forecast_high: f.high });
      track(packs === f.best.packs ? 'order_locked_as_suggested' : 'order_locked_changed', c.id, e.id); return view(store.event(e.id));
    },
    door(a, key) {
      const [e, c] = own(key, a.id); stop(e.closed_at, 409, 'This event is closed.');
      if (a.guest) { const g = store.guest(a.guest); stop(!g || g.event_id !== e.id, 404, 'Guest not found.'); store.updateGuest(g.id, { came: a.in ? 1 : 0 }); if (a.in) track('checked_in', c.id, e.id, g.id); }
      else store.updateEvent(e.id, { walked_in: Math.max(0, e.walked_in + (a.in ? 1 : -1)) });
      return view(store.event(e.id));
    },
    close(a, key) { const [e, c] = own(key, a.id); stop(e.closed_at, 409, 'This event is already closed.'); stop(!e.ordered_at, 409, 'Lock an order first, so there is something to score.');
      store.updateEvent(e.id, { closed_at: now() }); track('event_closed', c.id, e.id); return view(store.event(e.id)); },
    forget(a, key) { const [e] = own(key, a.id); stop(!e.closed_at, 409, 'Close the event first.'); store.guestsOf(e.id).forEach((g, i) => store.updateGuest(g.id, { name: `Guest ${i + 1}`, token_hash: `gone-${g.id}` })); return view(e); },
    results(a, key) {
      const c = club(key), done = store.eventsOf(c.id).filter(e => e.closed_at).sort((x, y) => x.starts_at - y.starts_at).map(e => ({ id: e.id, name: e.name, starts_at: e.starts_at, low: e.forecast_low, mid: e.forecast_mid, high: e.forecast_high, ...result(e, store.guestsOf(e.id)) }));
      return { sample: !!c.sample, done, funnel: funnel([c.id]), experiment: experiment([c.id]) };
    },
    siteResults() { const ids = store.clubs().filter(c => !c.sample).map(c => c.id); // sample clubs never count
      const done = ids.flatMap(id => store.eventsOf(id)).filter(e => e.closed_at).map(e => result(e, store.guestsOf(e.id)));
      return { clubs: ids.length, events: ids.flatMap(id => store.eventsOf(id)).length, closed: done.length, good: done.filter(r => r.good).length, inRange: done.filter(r => r.inRange).length,
        repeat: ids.filter(id => store.eventsOf(id).filter(e => e.closed_at).length >= 2).length, funnel: funnel(ids), experiment: experiment(ids) }; },
    invite(a) { const e = store.event(a.id); stop(!e, 404, 'Event not found.'); track('invite_viewed', e.club_id, e.id); return publicEvent(e); },
    rsvp(a) {
      const e = store.event(a.id); stop(!e, 404, 'Event not found.'); stop(!publicEvent(e).open, 409, 'RSVPs are closed. The food has been ordered.');
      stop(!['going', 'maybe', 'no'].includes(a.answer), 400, 'Pick yes, maybe or no.'); stop(!MEALS.includes(a.meal), 400, 'Pick a meal option.'); stop(store.guestsOf(e.id).length >= 500, 409, 'This event is full.');
      const token = newId(24), g = { id: newId(10), event_id: e.id, token_hash: hash(token), name: text(a.name, 60, 'your name'), answer: a.answer, meal: a.meal, created_at: now(), version: null, check_answer: null, check_at: null, came: 0 };
      if (e.check_sent_at && a.answer === 'going') { g.check_answer = 'yes'; g.check_at = now(); } // answered after the check went out: fresh, but not in the test
      store.addGuest(g); track('rsvp_' + a.answer, e.club_id, e.id, g.id); return { token };
    },
    guest(a) { const g = a.token && store.guestByToken(hash(a.token)); stop(!g, 404, 'This link is not valid.'); return guestView(g); },
    changeAnswer(a) {
      const g = a.token && store.guestByToken(hash(a.token)); stop(!g, 404, 'This link is not valid.'); const e = store.event(g.event_id), v = guestView(g);
      stop(!v.event.open, 409, 'The food has been ordered, so answers are locked.');
      if (a.check) { stop(!v.checking, 409, 'There is nothing to answer yet.'); stop(!['yes', 'no'].includes(a.check), 400, 'Pick one.'); store.updateGuest(g.id, { check_answer: a.check, check_at: now() }); track('check_' + a.check, e.club_id, e.id, g.id); }
      else { stop(!['going', 'maybe', 'no'].includes(a.answer), 400, 'Pick yes, maybe or no.'); store.updateGuest(g.id, { answer: a.answer, ...(e.check_sent_at && a.answer === 'going' ? { check_answer: 'yes', check_at: now() } : {}) }); track('rsvp_changed', e.club_id, e.id, g.id); }
      return guestView(store.guest(g.id));
    },
  };
  function funnel(clubIds) {
    const ev = clubIds.flatMap(id => store.eventsOf(id)), g = ev.map(e => [e, store.guestsOf(e.id)]);
    const steps = [['Event created', () => true], ['5 or more yeses', (e, x) => x.filter(y => y.answer === 'going').length >= 5], ['Check sent', e => !!e.check_sent_at], ['Order locked before the deadline', e => e.ordered_at && e.ordered_at <= e.order_by], ['Door list used and event closed', (e, x) => e.closed_at && x.some(y => y.came)]];
    let left = g; return steps.map(([name, ok]) => { left = left.filter(([e, x]) => ok(e, x)); return { name, n: left.length }; });
  }
  return { ops, call(op, args = {}, key) { stop(!Object.hasOwn(ops, op), 404, 'Unknown request.'); return ops[op](args ?? {}, key); } };
}
