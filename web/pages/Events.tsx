import { useState } from 'react';
import type { Api } from '../../shared/service.ts';
import { count as howMany } from '../../shared/order.ts';
import { hasGroup, LOCAL, local, mine, organizer, saved } from '../api.ts';
import { Copy, Loader, many, Problem, useAct, useLoad, when } from '../ui.tsx';
import { START } from './Count.tsx';
import { go } from '../App.tsx';

const Empty = () => <div className="wrap empty"><h1>No events yet</h1><p>An event gives you a guest list, meal counts, a door list, and a score afterwards.</p><div className="row"><a className="btn" href="#new">Make your first event</a><a className="btn plain" href="#x-event">See an example first</a></div></div>;
export function Events({ api, x }: { api: Api; x: boolean }) { return x || hasGroup() ? <List api={api} x={x} /> : <Empty />; }
function List({ api, x }: { api: Api; x: boolean }) {
  const { data: c, error, load } = useLoad(() => api('club')), { act, error: failed } = useAct(), p = x ? 'x-' : '';
  if (error) return <div className="wrap"><Problem text={error} retry={load} /></div>; if (!c) return <Loader />;
  const next = c.events.filter(e => !e.closed_at), link = LOCAL || x ? null : `${location.origin}/#o-${organizer.key()}`;
  return <div className="wrap stack"><div className="row between"><h1>{c.name}</h1>{!x && <a className="btn" href="#new">New event</a>}</div>
    {link && <details className="panel"><summary>Your organizer link</summary><p>Anyone with this link can run your events, so treat it like a key. Save it: it’s the only way back in from another device.</p><p className="copy">{link}</p><Copy text={link} /></details>}
    <h2>Coming up</h2>{next.length ? next.map(e => <a key={e.id} className="panel card" href={`#${p}event-${e.id}`}><span><h3>{e.name}</h3><span className="soft">{when(e.starts_at)}, {e.place}</span></span><span>{e.ordered_packs !== null ? `${howMany(e.ordered_packs, e.food)} ordered` : e.yes ? `${many(e.yes, 'yes', 'yeses')} so far` : 'No guests yet'}</span></a>) : <p className="soft">Nothing planned.</p>}
    <h2>Past events</h2>{c.scores.length + c.past.length ? <div className="scroll" tabIndex={0} role="region" aria-label="Past events"><table><thead><tr><th>Event</th><th className="num">Said yes</th><th className="num">Food for</th><th className="num">Came</th><th /></tr></thead><tbody>
      {c.scores.map(s => <tr key={s.event_id}><td><a href={`#${p}event-${s.event_id}`}>{s.name}</a></td><td className="num">{s.yes}</td><td className="num">{s.plates}</td><td className="num">{s.came}</td><td /></tr>)}
      {c.past.map(e => <tr key={e.id}><td>{e.name} <span className="soft">(from memory)</span></td><td className="num">{e.yes}</td><td className="num">–</td><td className="num">{e.came}</td><td>{!x && <button className="plain x" onClick={() => act(async () => { await api('removePast', { id: e.id }); load(); })} aria-label={`Remove ${e.name}, ${e.yes} said yes`}>Remove</button>}</td></tr>)}</tbody></table></div> : <p className="soft">Close an event and it shows up here. Each one makes the next forecast sharper.</p>}<Problem text={failed} /></div>;
}

export function NewEvent() {
  const q = saved.json('count', START), { busy, error, act } = useAct(), [group, setGroup] = useState('');
  const pad = (t: number) => new Date(t - new Date(t).getTimezoneOffset() * 6e4).toISOString().slice(0, 16), d = new Date(Date.now() + 7 * 864e5); d.setHours(18, 0, 0, 0);
  const [f, setF] = useState({ name: '', place: '', starts_at: pad(+d), order_by: pad(+d - 864e5), food: q.food, feeds: String(q.feeds), price: String(q.price), walk_ins: String(q.walk_ins) });
  const field = (k: keyof typeof f, label: string, more: object = {}, hint?: string) => <label>{label}<input id={'f-' + k} value={f[k]} required onChange={e => setF({ ...f, [k]: e.target.value })} {...more} />{hint && <small>{hint}</small>}</label>;
  const submit = () => act(async () => {
    if (!hasGroup()) { const name = group.trim(); if (!name) throw new Error('Add a name for your group.'); if (LOCAL) { await (await local()).startGroup(name); saved.put('has-group', '1'); } else organizer.set((await mine('createClub', { name })).key); }
    const { id } = await mine('createEvent', { name: f.name, place: f.place, starts_at: +new Date(f.starts_at), order_by: +new Date(f.order_by), food: f.food, feeds: +f.feeds, price_cents: Math.round(+f.price * 100), regret: q.regret, walk_ins: +f.walk_ins });
    const past = q.past.map(p => ({ ...p })); for (const p of past) if (!p.sent) { await mine('addPast', { yes: p.yes, maybe: p.maybe, came: p.came }); p.sent = true; saved.put('count', JSON.stringify({ ...q, past, touched: true })); }
    go('event-' + id);
  });
  return <div className="wrap stack narrow"><h1>New event</h1><form className="stack" onSubmit={e => { e.preventDefault(); submit(); }}>
    {!hasGroup() && <label>Your group’s name<input id="f-group" value={group} maxLength={60} required onChange={e => setGroup(e.target.value)} /><small>{LOCAL ? 'Saved in this browser only.' : 'No account. You’ll get a private link to come back with.'}</small></label>}
    <div className="form">{field('name', 'Event name', { maxLength: 80 })}{field('place', 'Place', { maxLength: 80 })}{field('starts_at', 'Starts', { type: 'datetime-local' })}{field('order_by', 'Order deadline', { type: 'datetime-local' }, 'When the restaurant needs your number.')}{field('food', 'What you’re ordering', { maxLength: 40 })}{field('feeds', 'People each one feeds', { inputMode: 'numeric' })}{field('price', 'Price of each one ($)', { inputMode: 'decimal' })}{field('walk_ins', 'Walk-ins you expect', { inputMode: 'numeric' })}</div>
    <Problem text={error} /><div className="row"><button disabled={busy}>{busy ? 'Making it…' : 'Make event'}</button><a className="btn plain" href="#count">Cancel</a></div></form></div>;
}
