import { useRef, useState } from 'react';
import type { Api } from '../../shared/service.ts';
import { Loader, Problem, useAct, useLoad } from '../ui.tsx';
import { go } from '../App.tsx';
export function Door({ api, id, x }: { api: Api; id: string; x: boolean }) {
  const { data: v, set, error, load } = useLoad(() => api('event', { id })), { busy, error: failed, act } = useAct(), [find, setFind] = useState(''), [slip, setSlip] = useState<string | null>(null), line = useRef<Promise<unknown>>(Promise.resolve()), waiting = useRef(0);
  // Shows every tap right away and saves them in order, so a rush at the door doesn't lose anyone
  const tap = (who: string, came: boolean) => {
    set(o => o && { ...o, guests: o.guests.map(g => (g.id === who ? { ...g, came } : g)) }); waiting.current++; setSlip(null);
    line.current = line.current.then(() => api('updateGuest', { id, guest: who, came })).then(n => { if (!--waiting.current) set(n); }, e => { waiting.current--; setSlip(`${(e as Error).message} The last tap wasn’t saved.`); load(); });
  };
  if (error) return <div className="wrap"><Problem text={error} retry={load} /></div>; if (!v) return <Loader />;
  const { event: e } = v, list = v.guests.filter(g => g.answer !== 'no').sort((a, b) => a.name.localeCompare(b.name)), here = list.filter(g => g.came).length + e.walked_in, food = (e.ordered_packs ?? 0) * e.feeds, shown = list.filter(g => g.name.toLowerCase().includes(find.trim().toLowerCase())), back = `${x ? 'x-' : ''}event-${e.id}`;
  return <><div className="table"><div className="wrap row between"><div aria-live="polite"><h1>{here} here</h1><p className="big">{here > food ? `${here - food} more than you ordered for` : `Food for ${food - here} more`}</p></div><div className="row walk"><span>Walk-ins</span><button aria-label="Remove a walk-in" disabled={busy || !e.walked_in} onClick={() => act(async () => set(await api('walkIn', { id, by: -1 })))}>−</button><b>{e.walked_in}</b><button aria-label="Add a walk-in" disabled={busy} onClick={() => act(async () => set(await api('walkIn', { id, by: 1 })))}>+</button></div></div></div>
    <div className="wrap stack"><div className="row between"><h2>Tap people as they arrive</h2><input id="find" type="search" placeholder="Find a name" aria-label="Find a name" value={find} onChange={ev => setFind(ev.target.value)} /></div>
      <div className="door">{shown.map(g => <button key={g.id} aria-pressed={g.came} disabled={!!e.closed_at} onClick={() => tap(g.id, !g.came)}><span>{g.name}</span><span aria-hidden>{g.came ? 'Here' : ''}</span></button>)}</div>{!shown.length && <p>Nobody called “{find}”. Add them as a walk-in.</p>}
      <Problem text={failed ?? slip} /><div className="row"><button disabled={busy} onClick={() => act(async () => { await line.current; await api('close', { id }); go(back); })}>That’s everyone</button><a className="btn plain" href={'#' + back}>Back</a></div></div></>;
}
