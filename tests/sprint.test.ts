import { test, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { bucket, isOn, readRollout, sliderHint } from '../shared/flags.ts';
import { readGuestList } from '../shared/guestlist.ts';
import { pack, unpack } from '../web/share.ts';
import { connect, insights, site } from '../server/db.ts';
import { makeService } from '../shared/service.ts';

test('raising a rollout only ever adds groups', () => {
  const ids = [...Array(2000)].map((_, i) => 'group' + i), on = (n: number) => new Set(ids.filter(id => isOn('slider_hint', { id, early: false }, { slider_hint: n })));
  const ten = on(10), half = on(50); for (const id of ten) expect(half.has(id)).toBe(true); expect(ten.size / 2000).toBeCloseTo(.1, 1); expect(half.size / 2000).toBeCloseTo(.5, 1); expect(on(0).size).toBe(0); expect(on(100).size).toBe(2000);
  expect(isOn('slider_hint', { id: 'x', early: true }, {})).toBe(true); expect(bucket('slider_hint', 'x')).toBe(bucket('slider_hint', 'x'));
});
test('a rollout setting with a typo stops the server instead of being ignored', () => { expect(readRollout('slider_hint=25')).toEqual({ slider_hint: 25 }); expect(readRollout('')).toEqual({}); for (const bad of ['slider_hnt=5', 'slider_hint=200', 'slider_hint']) expect(() => readRollout(bad)).toThrow(/ROLLOUT/); });
test('the slider hint needs two orders in a row that agree', () => {
  expect(sliderHint(['too much'], 3)).toBeNull(); expect(sliderHint(['too much', 'too little'], 3)).toBeNull(); expect(sliderHint(['about right', 'about right'], 3)).toBeNull();
  expect(sliderHint(['too little', 'too much', null, 'too much'], 5)).toEqual({ to: 3, why: 'too much' }); expect(sliderHint(['too little', 'too little'], 3)).toEqual({ to: 5, why: 'too little' }); expect(sliderHint(['too much', 'too much'], 1)).toBeNull(); expect(sliderHint(['too much', 'too much'], 2, 3)).toBeNull(); expect(sliderHint(['too little', 'too little'], 5, 3)).toBeNull(); expect(sliderHint(['too much', 'too much'], 5, 3)).toEqual({ to: 3, why: 'too much' }); expect(sliderHint(['too little', 'too little'], 20)).toBeNull();
});
test('messy lists: never turn a no or a maybe into a yes', () => {
  for (const [file, atLeast] of [['list-cases', 40], ['list-cases-fresh', 17]] as const) { const cases: [string, string, string][] = JSON.parse(readFileSync(new URL(`./${file}.json`, import.meta.url), 'utf8')); let ok = 0;
    for (const [line, name, answer] of cases) { const r = readGuestList(line).rows[0]; if (r.answer === 'going') expect([line, answer]).toEqual([line, 'going']); ok += +(r.name === name && r.answer === answer); } expect(ok).toBeGreaterThanOrEqual(atLeast); }
});
test('a shared count survives the trip, and a broken link doesn’t', () => {
  const q = { yes: 42, maybe: 9, walk_ins: 2, regret: 3, feeds: 3, price: 18.5, food: 'Crêpes & café', past: [{ yes: 38, maybe: 0, came: 22 }] }, link = pack(q); expect(link).toMatch(/^[a-z0-9-]+$/); expect(unpack(link.slice(2))).toEqual(q);
  for (const bad of ['', '42-9', link.slice(2, -3) + '-x', '42-9-0-99-3-1800-61', '9999-0-0-3-3-1800-61', '1-1-0-3-3-1800-zz']) expect(unpack(bad)).toBeNull();
});
test('backup and restore bring everything back, once', async () => {
  const db = await connect(); let n = 0; const { ops } = makeService({ db, insights, now: () => 1.8e12, newId: () => 'id' + ++n, hash: s => s }), H = 36e5;
  const a = await ops.createClub({ name: 'A' }), { id } = await ops.createEvent({ name: 'Quiz', place: 'Hall', starts_at: 1.8e12 + 72 * H, order_by: 1.8e12 + 48 * H, food: 'Pizza', feeds: 3, price_cents: 1800, regret: 3, walk_ins: 1 }, a.key);
  await ops.rsvp({ id, name: 'Ana', answer: 'going', meal: 'Vegan' }); await ops.addPast({ yes: 38, came: 22 }, a.key); await ops.addPast({ yes: 38, came: 22 }, a.key); await ops.lockOrder({ id, packs: 1 }, a.key); const v = await ops.event({ id }, a.key); await ops.updateGuest({ id, guest: v.guests[0].id, came: true }, a.key); await expect(ops.rate({ id, felt: 'too much' }, a.key)).rejects.toThrow(/Finish/); await ops.close({ id }, a.key); await ops.rate({ id, felt: 'too much' }, a.key);
  const file = JSON.parse(JSON.stringify(await ops.backup({}, a.key))); expect(JSON.stringify(file)).not.toMatch(/token|key/); const b = await ops.createClub({ name: 'B' });
  expect(await ops.restore(file, b.key)).toEqual({ events: 1, past: 2, skipped: 0 }); expect(await ops.restore(file, b.key)).toEqual({ events: 0, past: 0, skipped: 3 }); const again = JSON.parse(JSON.stringify(await ops.backup({}, b.key))); expect({ ...again, name: 'A' }).toEqual(file);
  expect((await ops.insights({}, b.key)).orders[0]).toMatchObject({ came: 1, plates: 3, felt: 'too much' }); for (const bad of [{}, [], { showcount: 2 }, { ...file, events: [{ name: 'x' }] }]) await expect(ops.restore(bad, b.key)).rejects.toThrow('Showcount backup'); await db.end();
});
test('product health adds up', async () => {
  const db = await connect(); for (const q of readFileSync(new URL('../db/simulated-groups.sql', import.meta.url), 'utf8').replace(/^--.*$/gm, '').split(';').map(s => s.trim()).filter(Boolean)) await db.query(q);
  const { rows } = await makeService({ db, insights, site, newId: () => 'x', hash: s => s }).ops.site(), a = Object.values(rows.activation[0]) as number[]; expect(a[0]).toBe(80); expect([...a].sort((x, y) => y - x)).toEqual(a);
  const first = rows.cohorts.filter(c => c.months_later === 0).reduce((s, c) => s + c.groups, 0); expect(first).toBe(a[4]); for (const c of rows.cohorts) expect(c.groups).toBeLessThanOrEqual(rows.cohorts.find(z => +z.cohort === +c.cohort && z.months_later === 0)!.groups);
  const o = rows.overview[0]; expect(o.beat_usual).toBeLessThanOrEqual(o.orders); await db.end();
});
