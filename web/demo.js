// The demo: the same app and the same rules, with storage in this tab, invented people and a clock you can skip.
import { start } from './app.js';
import { makeService } from '../core/service.js';
import { memoryStore } from '../core/memory.js';
import { sigmoid, logit } from '../core/model.js';
const H = 3600e3, NAMES = 'Aaliyah Amir Ana Ben Bianca Caleb Chloe Daniel Deepa Diego Elena Emeka Farah Femi Grace Hana Harjit Hugo Imani Ines Isaac Jaspreet Jin Jonah Kavya Kofi Lara Leo Lin Maya Mei Mateo Nadia Nikhil Noor Olivia Omar Priya Quinn Rana Ravi Rosa Sam Sana Sofia Tariq Tess Theo Uma Viktor Wendy Yara Yusuf Zoe'.split(' ');
let svc, key, clock, seed, live;
const rnd = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const id = n => Array.from({ length: n }, () => 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(rnd() * 31)]).join('');
const say = (op, a) => svc.call(op, a, key);
// Invented behaviour: this group is a little flakier than average
const comes = (g, night) => rnd() < (g.check_answer === 'no' ? .02 : sigmoid(logit(g.check_answer === 'yes' ? .86 : g.answer === 'maybe' ? .28 : g.version ? .38 : .6) + night));
function rsvps(e, yes, maybe, no) { const names = [...NAMES].sort(() => rnd() - .5); ['going', 'maybe', 'no'].forEach((answer, k) => { for (let i = 0; i < [yes, maybe, no][k]; i++) { const m = rnd(), n = names.pop() ?? 'Guest'; say('rsvp', { id: e, name: n, answer, meal: m < .62 ? 'No preference' : m < .78 ? 'Vegetarian' : m < .92 ? 'Halal' : 'Vegan' }); } }); }
function answers(e) { const { event, guests } = say('event', { id: e }); clock = Math.max(clock, event.order_by - 20 * 6e4); guests.filter(g => g.version && !g.check_answer).forEach(g => { if (rnd() < (g.version === 'B' ? .66 : .56)) svc.store.updateGuest(g.id, { check_answer: rnd() < (g.answer === 'maybe' ? .4 : .78) ? 'yes' : 'no', check_at: clock }); }); }
function night(e, mood) { const v = say('event', { id: e }); clock = v.event.starts_at + H; v.guests.filter(g => g.answer !== 'no' && comes(g, mood)).forEach(g => say('door', { id: e, guest: g.id, in: true })); for (let i = 0; i < Math.floor(rnd() * 4); i++) say('door', { id: e, in: true }); }
function reset() {
  seed = 20261222; const store = memoryStore(), today = new Date(); today.setHours(18, 0, 0, 0); const base = +today; clock = base - 40 * 24 * H;
  svc = makeService({ store, now: () => clock, newId: id }); svc.store = store; key = say('createClub', { name: 'Commuter Club' }).key; store.data.clubs[0].sample = 1;
  const food = { food: 'Large pizza', feeds: 3, price: 18, regret: 3, walk_ins: 2, place: 'Student centre, room 115' };
  for (const [name, ago, yes, maybe, no, mood] of [['Welcome mixer', 35, 46, 6, 4, .1], ['Résumé night', 21, 31, 7, 5, -.35], ['Games night', 9, 38, 8, 3, .05]]) {
    const starts = base - ago * 24 * H; clock = starts - 6 * 24 * H; const e = say('createEvent', { ...food, name, starts_at: starts, order_by: starts - 24 * H }).id;
    rsvps(e, yes, maybe, no); clock = starts - 48 * H; say('sendCheck', { id: e }); answers(e); say('lockOrder', { id: e, packs: say('event', { id: e }).forecast.best.packs }); night(e, mood); clock += 3 * H; say('close', { id: e });
  }
  clock = base; const starts = base + 3 * 24 * H; live = say('createEvent', { ...food, name: 'Winter trivia', starts_at: starts, order_by: starts - 24 * H }).id; rsvps(live, 42, 9, 6);
}
reset();
const app = start(async (op, a) => structuredClone(say(op, a)), {
  demo: true, now: () => clock, signedIn: () => true, signIn() {},
  bar(S) {
    const v = say('event', { id: live }), e = v.event, [text, label] = e.closed_at ? ['That is the whole loop.', 'Start over'] : e.ordered_at ? ['The order is in.', 'Skip to the night'] : v.guests.some(g => g.check_answer && g.version) ? ['The deadline is 20 minutes away. Change the slider, then lock the order.', ''] : e.check_sent_at ? ['The question is out. Look at what guests see, or skip ahead.', 'Skip to the deadline'] : ['Try the slider, then start the check.', ''];
    return `<div class="demo"><div class="wrap"><span><b>Demo with made-up people.</b> ${text}</span><span class="row">${S.view === 'guest' ? '<button data-do="open" data-id="' + live + '">Back to organizer</button>' : e.check_sent_at && !e.ordered_at ? '<button data-do="peek" data-v="A">Guest view A</button><button data-do="peek" data-v="B">Guest view B</button>' : ''}${label && S.view !== 'guest' ? `<button data-do="skip">${label}</button>` : ''}</span></div></div>`;
  },
  actions: {
    skip() { const e = say('event', { id: live }).event; if (e.closed_at) { reset(); app.go('event', { id: live }); } else if (e.ordered_at) { night(live, -.1); app.go('door', { id: live }); } else { answers(live); app.go('event', { id: live }); } },
    peek(d) { // open one real guest of this version, with a link made for the demo
      const g = svc.store.guestsOf(live).find(x => x.version === d.v && !x.check_answer) ?? svc.store.guestsOf(live).find(x => x.version === d.v); app.go('guest', { token: g.token_hash, guest: say('guest', { token: g.token_hash }) }); },
  },
});
app.go('event', { id: live });
