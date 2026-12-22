import { useEffect, useMemo, useRef, useState } from 'react';
import { bestOrder, chanceOfEnough, quickForecast } from '../../shared/model.ts';
import { count as howMany } from '../../shared/order.ts';
import { saved } from '../api.ts';
import { Copy, money, Odds, pct, Plates, Regret } from '../ui.tsx';
import { go } from '../App.tsx';
import { pack, unpack } from '../share.ts';

export type PastRow = { yes: number; maybe: number; came: number; sent?: boolean };
export const START = { yes: 42, maybe: 9, food: 'Large pizza', feeds: 3, price: 18, walk_ins: 0, regret: 3, past: [] as PastRow[], touched: false };
export const FOODS: Record<string, [number, number]> = { 'Large pizza': [3, 18], 'Sandwich platter': [10, 65], 'Boxed meal': [1, 13], 'Tray of pasta': [12, 70] };
const n = (v: string, max = 500) => Math.min(max, Math.max(0, Math.floor(+v) || 0));

export function Count({ shared }: { shared?: string }) {
  const got = useMemo(() => (shared ? unpack(shared) : null), [shared]), [q, setQ] = useState(() => (got ? { ...START, ...got } : saved.json('count', START))), set = (p: Partial<typeof START>) => setQ(x => ({ ...x, ...p, touched: true })), [past, setPast] = useState({ yes: '', came: '' }), [came, setCame] = useState(''), top = useRef<HTMLDivElement>(null), [away, setAway] = useState(false);
  useEffect(() => { const o = new IntersectionObserver(([e]) => setAway(!e.isIntersecting)); o.observe(top.current!); return () => o.disconnect(); }, []); // keeps the answer in sight while you change things further down
  useEffect(() => { if (q.touched) saved.put('count', JSON.stringify(q)); }, [q]);
  const f = useMemo(() => quickForecast(q.yes, q.maybe, q.walk_ins, q.past), [q.yes, q.maybe, q.walk_ins, q.past]), feeds = Math.max(1, q.feeds), best = bestOrder(f.pmf, { feeds, regret: q.regret }), usual = Math.ceil(q.yes / feeds), less = usual - best.packs, some = q.yes + q.maybe > 0;
  const width = f.high - f.low, fresh = useMemo(() => quickForecast(q.yes, q.maybe, q.walk_ins, []), [q.yes, q.maybe, q.walk_ins]), tighter = fresh.high - fresh.low - width;
  const add = () => { const yes = n(past.yes), c = n(past.came, 1000); if (yes && past.came !== '') { set({ past: [...q.past, { yes, maybe: 0, came: c }] }); setPast({ yes: '', came: '' }); document.getElementById('p-yes')?.focus(); } };
  return <>
    <div className="table"><div className="wrap hero">
      <div><h1>People say yes.<br />Then they don’t come.</h1>
        <p className="fill"><label><input id="yes" inputMode="numeric" size={3} value={q.yes || ''} placeholder="0" onChange={e => set({ yes: n(e.target.value) })} aria-label="How many said yes" /> said yes</label> and <label><input id="maybe" inputMode="numeric" size={3} value={q.maybe || ''} placeholder="0" onChange={e => set({ maybe: n(e.target.value) })} aria-label="How many said maybe" /> said maybe</label>. I’m ordering <select id="food" aria-label="What you’re ordering" value={q.food in FOODS ? q.food : 'other'} onChange={e => { const v = e.target.value; set(v === 'other' ? { food: 'Tray', feeds: 8, price: 40 } : { food: v, feeds: FOODS[v][0], price: FOODS[v][1] }); }}>{Object.keys(FOODS).map(k => <option key={k} value={k}>{howMany(2, k).slice(2)}</option>)}<option value="other">something else</option></select>.</p>
        {got && !q.touched ? <p className="note">Someone shared this count with you. Change anything you like, it won’t change theirs.</p> : shared && !got ? <p className="note">That link got cut off, so here’s a fresh start.</p> : !q.touched && <p className="note">These are sample numbers. Put yours in.</p>}
        <div className="answer" aria-live="polite" ref={top}>{some ? <><strong>Order {howMany(best.packs, q.food)}.</strong><span>{f.low === f.high ? `About ${f.low}` : `Somewhere from ${f.low} to ${f.high}`} people will probably come. {less > 0 ? `That’s ${money(less * q.price * 100)} less than feeding every yes.` : ''}</span></> : <><strong>How many said yes?</strong><span>Type a number above and you’ll get an order.</span></>}</div>{some && <div className="row share"><Copy text={`${location.origin}${location.pathname}#${pack(q)}`}>Copy a link to this</Copy></div>}</div>
      <Plates order={some ? best.plates : 0} yes={q.yes} food={q.food} />
    </div></div>
    <div className="wrap two">
      <section><h2>Had one of these before?</h2><p>Past events matter more than anything else here. Add a couple, even from memory, and watch the range shrink.</p>
        {q.past.length > 0 && <ul className="past">{q.past.map((p, i) => <li key={i}><span><b>{p.yes}</b> said yes, <b>{p.came}</b> came</span><button className="plain x" aria-label={`Remove the event where ${p.yes} said yes`} onClick={() => set({ past: q.past.filter((_, j) => j !== i) })}>Remove</button></li>)}</ul>}
        <form className="line" onSubmit={e => { e.preventDefault(); add(); }}><label><input id="p-yes" inputMode="numeric" size={3} value={past.yes} onChange={e => setPast({ ...past, yes: e.target.value })} aria-label="How many said yes last time" /> said yes,</label><label><input id="p-came" inputMode="numeric" size={3} value={past.came} onChange={e => setPast({ ...past, came: e.target.value })} aria-label="How many came last time" /> came</label><button disabled={!n(past.yes) || past.came === ''}>Add</button></form>
        {q.past.length > 0 && tighter > 0 && <p className="good" role="status">Your range is {tighter} {tighter === 1 ? 'person' : 'people'} narrower because of that.</p>}</section>
      <section className="panel"><Regret value={q.regret} set={regret => set({ regret })} />{some && <p className="soft">At this order there’s a <b>{pct(1 - chanceOfEnough(f.pmf, best.plates))}</b> chance someone goes without.</p>}</section>
      <section><h2>How sure is it?</h2>{some ? <Odds f={f} plates={best.plates} yes={q.yes} /> : <p className="soft">Add your numbers and the odds show up here.</p>}</section>
      <section className="stack"><details><summary>Change the food, price or walk-ins</summary><div className="form"><label>What you’re ordering<input id="q-food" value={q.food} maxLength={40} onChange={e => set({ food: e.target.value })} /></label><label>People each one feeds<input id="q-feeds" inputMode="numeric" value={q.feeds || ''} onChange={e => set({ feeds: n(e.target.value, 100) })} /></label><label>Price of each one ($)<input id="q-price" inputMode="decimal" value={q.price || ''} onChange={e => set({ price: Math.max(0, +e.target.value.replace(/[^\d.]/g, '') || 0) })} /></label><label>Walk-ins you expect<input id="q-walk" inputMode="numeric" value={q.walk_ins || ''} placeholder="0" onChange={e => set({ walk_ins: n(e.target.value, 200) })} /></label></div></details>
        <div className="panel"><h3>After the event</h3><p>Come back and say how many showed up. That’s how the next number gets better.</p><form className="line" onSubmit={e => { e.preventDefault(); set({ past: [...q.past, { yes: q.yes, maybe: q.maybe, came: n(came, 1000) }] }); setCame(''); }}><label><input id="came" inputMode="numeric" size={3} value={came} onChange={e => setCame(e.target.value)} aria-label="How many people came" /> came</label><button className="plain" disabled={came === '' || !q.yes}>Remember it</button></form></div>
        <div className="panel"><h3>Want a door list and meal counts?</h3><p>Bring your guest list from Luma, Partiful, a form or a group chat.</p><button onClick={() => go('new')}>Make it an event</button></div></section>
    </div>{away && some && <div className="now" aria-hidden><b>Order {howMany(best.packs, q.food)}</b> {f.low} to {f.high} people</div>}</>;
}
