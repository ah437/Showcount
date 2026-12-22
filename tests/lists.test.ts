import { test, expect } from 'vitest';
import { readGuestList, readAnswer } from '../shared/guestlist.ts';
import { count as howMany, splitOrder, orderText, reminderFile } from '../shared/order.ts';
const count = (r: ReturnType<typeof readGuestList>) => (['going', 'maybe', 'no'] as const).map(a => r.rows.filter(x => x.answer === a).length);

test('an export with statuses and check-ins', () => {
  const r = readGuestList('name,email,approval_status,checked_in_at,Dietary needs\n"Lee, Ana",a@x.ca,approved,2026-11-02T18:04:00Z,Vegan\nBo,b@x.ca,approved,,none\nCy,c@x.ca,declined,,\nDi,d@x.ca,pending_approval,,\n');
  expect(count(r)).toEqual([2, 0, 1]); expect(r.skipped).toBe(1); expect(r.hasDoor).toBe(true); expect(r.rows[0]).toEqual({ name: 'Lee, Ana', answer: 'going', meal: 'Vegan', came: true }); expect(r.rows[1].came).toBe(false);
});
test('a form export with its own question', () => {
  const r = readGuestList('Timestamp\tYour name\tAre you coming?\tMeal\n1\tSam\tYes!\tHalal\n2\tNoor\tMaybe\tVegetarian\n3\tJo\tCan’t make it\t\n'); expect(count(r)).toEqual([1, 1, 1]); expect(r.rows[0].meal).toBe('Halal');
});
test('names pasted from a chat', () => { const r = readGuestList('1. Sam\n2) Noor - maybe\n• Jo: no\nMary-Jane\n\nLi – yes, vegan'); expect(r.rows.map(x => [x.name, x.answer])).toEqual([['Sam', 'going'], ['Noor', 'maybe'], ['Jo', 'no'], ['Mary-Jane', 'going'], ['Li', 'going']]); });
test('people who haven’t answered aren’t counted as a yes', () => { for (const s of ['Invited', 'waitlist', 'pending_approval', '']) expect(readAnswer(s)).toBeNull(); expect(readAnswer('Not Going')).toBe('no'); });
test('an empty list is just empty', () => expect(readGuestList('  \n ').rows).toEqual([]));
test('diets get whole packs and the total never changes', () => {
  for (const packs of [1, 2, 5, 10, 30]) for (const m of [{ Vegan: 1, 'No preference': 40 }, { Halal: 20, Vegetarian: 15, Vegan: 7 }, { 'No preference': 9 }] as Record<string, number>[]) { const s = splitOrder(packs, m); expect(s.reduce((a, x) => a + x.packs, 0)).toBe(packs); expect(s.every(x => x.packs > 0)).toBe(true); }
  expect(splitOrder(10, { 'No preference': 40, Vegan: 1 })).toEqual([{ meal: 'Regular', packs: 9 }, { meal: 'Vegan', packs: 1 }]);
});
test('the message and reminder read properly', () => {
  expect(orderText({ name: 'x', food: 'Large pizza', place: 'Room 3', starts_at: 1.8e12 }, [{ meal: 'Regular', packs: 8 }, { meal: 'Vegan', packs: 2 }])).toMatch(/^Hi! Could I order 10 large pizzas: 8 regular, 2 vegan\? It's for .* at Room 3\./);
  expect(reminderFile({ id: 'a', name: 'Pizza; night, 2', order_by: 1.8e12 })).toContain('SUMMARY:Order food for Pizza\\; night\\, 2');
});
test('food reads naturally', () => expect([howMany(1, 'Large pizza'), howMany(3, 'Tray of pasta'), howMany(2, 'Lunch box'), howMany(4, 'Samosas')]).toEqual(['1 large pizza', '3 trays of pasta', '2 lunch boxes', '4 samosas']));
