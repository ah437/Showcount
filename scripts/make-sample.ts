// Makes the example group by running invented people through the real rules. Times are saved as minutes from "tonight at 6".
import { writeFileSync } from 'node:fs';
import { connect, insights } from '../server/db.ts';
import { makeService } from '../shared/service.ts';
import { sigmoid, logit } from '../shared/model.ts';
const H = 36e5, base = Date.UTC(2027, 0, 14, 23), NAMES = 'Aaliyah Amir Ana Ben Bianca Caleb Chloe Daniel Deepa Diego Elena Emeka Farah Femi Grace Hana Harjit Hugo Imani Ines Isaac Jaspreet Jin Jonah Kavya Kofi Lara Leo Lin Maya Mei Mateo Nadia Nikhil Noor Olivia Omar Priya Quinn Rana Ravi Rosa Sam Sana Sofia Tariq Tess Theo Uma Viktor Wendy Yara Yusuf Zoe Anika Bashir Carmen Dev Esme Finn Gita Hassan Isla Jamal Keiko Luca'.split(' ');
let seed = 20261222, clock = base, key = ''; const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const newId = (n: number) => Array.from({ length: n }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(rnd() * 31)]).join('');
const db = await connect(), { ops } = makeService({ db, insights, now: () => clock, newId, hash: s => s });
key = (await ops.createClub({ name: 'Commuter Club' })).key; await db.query(`UPDATE club SET sample = true, early = true, id = 'example', key_hash = 'example'`); key = 'example';
const food = { food: 'Large pizza', feeds: 3, price_cents: 1800, regret: 3, walk_ins: 2, place: 'Student centre, room 115' };
async function people(id: string, yes: number, maybe: number, no: number) { const names = [...NAMES].sort(() => rnd() - .5); for (const [answer, n] of [['going', yes], ['maybe', maybe], ['no', no]] as const) for (let i = 0; i < n; i++) { const m = rnd(); await ops.rsvp({ id, name: names.pop() ?? 'Guest', answer, meal: m < .66 ? 'No preference' : m < .8 ? 'Vegetarian' : m < .93 ? 'Halal' : 'Vegan' }); } }
for (const [name, ago, yes, maybe, no, mood, felt] of [['Welcome mixer', 63, 48, 6, 4, 1.5, 'too little'], ['Open mic', 49, 31, 7, 5, -.45, 'too much'], ['Board games', 35, 38, 8, 3, .1, 'about right'], ['Pumpkin carving', 21, 44, 5, 6, .55, 'too much'], ['Exam snacks', 7, 36, 9, 4, -.2, 'too much']] as const) {
  const starts_at = base - ago * 24 * H; clock = starts_at - 6 * 24 * H; const { id } = await ops.createEvent({ ...food, name, starts_at, order_by: starts_at - 24 * H }, key); await people(id, yes, maybe, no);
  clock = starts_at - 48 * H; await ops.sendCheck({ id }, key); clock = starts_at - 24.4 * H; // invented behaviour from here
  for (const g of (await ops.event({ id }, key)).guests) if (g.version && rnd() < (g.version === 'B' ? .64 : .55)) await db.query('UPDATE guest SET check_answer = $2, check_at = $3 WHERE id = $1', [g.id, rnd() < (g.answer === 'maybe' ? .4 : .78) ? 'yes' : 'no', new Date(clock)]);
  await ops.lockOrder({ id, packs: (await ops.event({ id }, key)).forecast.best.packs }, key); clock = starts_at + H;
  for (const g of (await ops.event({ id }, key)).guests) if (g.answer !== 'no' && rnd() < (g.check_answer === 'no' ? .02 : sigmoid(logit(g.check_answer === 'yes' ? .84 : g.answer === 'maybe' ? .25 : .4) + mood))) await ops.updateGuest({ id, guest: g.id, came: true }, key);
  for (let i = 0; i < Math.floor(rnd() * 4); i++) await ops.walkIn({ id, by: 1 }, key); clock = starts_at + 4 * H; await ops.close({ id }, key); await ops.rate({ id, felt }, key);
}
clock = base - 4 * 24 * H; const starts_at = base + 3 * 24 * H, { id } = await ops.createEvent({ ...food, name: 'Trivia night', starts_at, order_by: starts_at - 24 * H }, key); await people(id, 42, 9, 6); await db.query(`UPDATE guest SET event_id = event_id`);
const out: Record<string, any[]> = {}; for (const t of ['club', 'event', 'guest']) out[t] = (await db.query(`SELECT * FROM ${t} ORDER BY created_at, id`)).rows.map(r => Object.fromEntries(Object.entries(r).filter(([, v]) => v !== null).map(([k, v]) => [k, v instanceof Date ? { min: Math.round((+v - base) / 6e4) } : v])));
writeFileSync(new URL('../web/sample.json', import.meta.url), JSON.stringify({ live: id, ...out })); console.log(out.guest.length, 'people'); for (const s of (await ops.insights({}, key)).orders) console.log(s.name, s.yes, 'yes,', s.plates, 'plates,', s.came, 'came', s.beat_usual, s.in_range); await db.end();
