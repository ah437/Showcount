// Turns "10 pizzas" into something you can read out to the restaurant.
export const MEALS = ['No preference', 'Vegetarian', 'Vegan', 'Halal'] as const;
export type Meal = (typeof MEALS)[number];

// Each diet gets whole packs, rounded up so nobody is left with half a pizza they can't eat. The rest is regular.
export function splitOrder(packs: number, meals: Record<string, number>) {
  const people = Object.values(meals).reduce((a, b) => a + b, 0);
  if (!packs || !people) return [{ meal: 'Regular', packs }];
  let left = packs;
  const out: { meal: string; packs: number }[] = [];
  for (const m of ['Vegan', 'Halal', 'Vegetarian']) {
    if (!meals[m] || !left) continue;
    const need = Math.min(left, Math.max(1, Math.ceil((meals[m] / people) * packs - 1e-9)));
    out.push({ meal: m, packs: need }); left -= need;
  }
  return left ? [{ meal: 'Regular', packs: left }, ...out] : out;
}
// "large pizza" -> "10 large pizzas", "tray of pasta" -> "3 trays of pasta"
export function count(n: number, food: string) {
  const f = food.trim().replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase()), [head, ...rest] = f.split(' of ');
  const many = /(s|x|ch|sh)$/.test(head) ? (/ss$|[^s]$/.test(head) ? head + 'es' : head) : head + 's';
  return `${n} ${n === 1 ? f : [many, ...rest].join(' of ')}`;
}
export function orderText(e: { name: string; food: string; place: string; starts_at: number }, split: { meal: string; packs: number }[]) {
  const n = split.reduce((a, s) => a + s.packs, 0), when = new Date(e.starts_at).toLocaleString('en-CA', { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  const parts = split.length > 1 ? `: ${split.map(s => `${s.packs} ${s.meal.toLowerCase()}`).join(', ')}` : '';
  return `Hi! Could I order ${count(n, e.food)}${parts}? It's for ${when} at ${e.place}. Thanks!`;
}
const stamp = (t: number) => new Date(t).toISOString().replace(/[-:]|\.\d+/g, '');
const clean = (s: string) => s.replace(/[\\;,]/g, '\\$&').replace(/\n/g, ' ');
export function reminderFile(e: { id: string; name: string; order_by: number }) { // a calendar file for the order deadline
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Showcount//EN', 'BEGIN:VEVENT', `UID:${e.id}@showcount`, `DTSTAMP:${stamp(Date.now())}`, `DTSTART:${stamp(e.order_by - 36e5)}`, `DTEND:${stamp(e.order_by)}`,
    `SUMMARY:${clean(`Order food for ${e.name}`)}`, 'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Order food', 'TRIGGER:-PT0M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
}
