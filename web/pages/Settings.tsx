import { useRef, useState } from 'react';
import type { Api } from '../../shared/service.ts';
import { hasGroup, LOCAL, local, saved } from '../api.ts';
import { Loader, many, Problem, Save, useAct, useLoad } from '../ui.tsx';
export function Settings({ api, x }: { api: Api; x: boolean }) { const [, again] = useState(0); return x || hasGroup() ? <Page api={api} x={x} /> : <First api={api} done={() => again(1)} />; }
const readFile = async (f: File) => { try { return JSON.parse(await f.text()); } catch { throw new Error('That file isn’t a Showcount backup.'); } };

function Restore({ api, done }: { api: Api; done: () => void }) {
  const file = useRef<HTMLInputElement>(null), { busy, error, act } = useAct(), [said, say] = useState('');
  return <><input ref={file} id="restore" type="file" accept=".json,application/json" aria-label="Backup file" hidden onChange={e => { const f = e.target.files?.[0]; e.target.value = ''; if (f) act(async () => { const data = await readFile(f); if (LOCAL && !hasGroup()) { if (data?.showcount !== 1) throw new Error('That file isn’t a Showcount backup.'); await (await local()).startGroup(String(data.name).slice(0, 60)); saved.put('has-group', '1'); }
    const r = await api('restore', data); say(`Brought back ${many(r.events, 'event')} and ${many(r.past, 'past event')} from memory.${r.skipped ? ` ${r.skipped} were already here.` : ''}`); done(); }); }} />
    <button className="plain" disabled={busy} onClick={() => file.current?.click()}>{busy ? 'Reading…' : 'Bring back a backup'}</button>{said && <p className="good" role="status">{said}</p>}<Problem text={error} /></>;
}
const First = ({ api, done }: { api: Api; done: () => void }) => <div className="wrap empty"><h1>Nothing saved yet</h1><p>{LOCAL ? 'Got a backup from another device? You can pick up where you left off.' : 'Make an event first, then you can back it up here.'}</p>{LOCAL && <Restore api={api} done={done} />}</div>;
function Page({ api, x }: { api: Api; x: boolean }) {
  const { data: c, error, load } = useLoad(() => api('club')), { busy, error: failed, act } = useAct(), [file, setFile] = useState<string | null>(null);
  if (error) return <div className="wrap"><Problem text={error} retry={load} /></div>; if (!c) return <Loader />;
  return <div className="wrap stack narrow"><h1>Settings</h1>
    <section className="panel"><h2>Keep a copy</h2><p>{LOCAL && !x ? 'Your events only live in this browser. If you clear it or lose the laptop, they’re gone, so save a copy now and then.' : 'Save your events and history to a file.'} Everything’s in there except guests’ private links.</p>
      <div className="row">{file ? <Save name={`showcount-${new Date().toISOString().slice(0, 10)}.json`} text={file} type="application/json">Save the file</Save> : <button disabled={busy} onClick={() => act(async () => setFile(JSON.stringify(await api('backup'), null, 1)))}>Make a backup</button>}{!x && <Restore api={api} done={load} />}</div>{file && <p className="good" role="status">Ready. {many(c.events.length, 'event')} and {many(c.past.length, 'past event')} from memory.</p>}</section>
    <section className="panel"><h2>Try things early</h2><label className="switch"><input type="checkbox" role="switch" checked={c.early} disabled={busy || x} onChange={e => act(async () => { await api('updateClub', { early: e.target.checked }); load(); })} /><span>Show me new features before everyone gets them</span></label><p className="soft">Right now that’s one thing: if two orders in a row feel too big or too small, Showcount suggests moving your slider.</p></section><Problem text={failed} /></div>;
}
