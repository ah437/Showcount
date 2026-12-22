import { useEffect, useRef, useState, type ReactNode } from 'react';
import { asGuest, example, http, LOCAL, local, mine, organizer, saved, ApiError } from './api.ts';
import { Loader, Problem } from './ui.tsx';
import { Count } from './pages/Count.tsx';
import { Events, NewEvent } from './pages/Events.tsx';
import { EventPage } from './pages/Event.tsx';
import { Door } from './pages/Door.tsx';
import { Results } from './pages/Results.tsx';
import { GuestPage, type GuestCard } from './pages/Guest.tsx';
import { Settings } from './pages/Settings.tsx';
import { Health } from './pages/Health.tsx';
import { How } from './pages/How.tsx';

// #count  #events  #new  #event-ID  #door-ID  #results  #how, with x- in front for the example group.  #o-KEY  #e-EVENT  #g-TOKEN come from shared links.
export const go = (to: string) => { if (location.hash === '#' + to) dispatchEvent(new HashChangeEvent('hashchange')); else location.hash = to; };
function useHash() { const [h, set] = useState(location.hash.slice(1)); useEffect(() => { const f = () => set(location.hash.slice(1)); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []); return h; }

export function App() {
  const hash = useHash(), main = useRef<HTMLElement>(null), first = useRef(true);
  const x = hash.startsWith('x-'), [page, id = ''] = (x ? hash.slice(2) : hash).split(/-(.*)/s), api = x ? example : mine;
  useEffect(() => { if (first.current) { first.current = false; return; } scrollTo(0, 0); main.current?.focus({ preventScroll: true }); }, [hash]);
  useEffect(() => { if (page === 'o' && id && !LOCAL) { organizer.set(id); history.replaceState(null, '', location.pathname); go('events'); } }, [page, id]);
  if (page === 'e' || page === 'g') return <Guest kind={page} id={id} x={x} />;
  const tab = x ? 'x' : ['events', 'new', 'event', 'door', 'results', 'settings'].includes(page) ? 'events' : page === 'how' ? 'how' : page === 'health' ? '' : 'count';
  const links: [string, string, string][] = [['count', 'count', 'Quick count'], ['events', 'events', 'My events'], ['x', 'x-event', 'Example'], ['how', 'how', 'How']];
  return <>
    <a className="skip" href="#main" onClick={e => { e.preventDefault(); main.current?.focus(); }}>Skip to the page</a>
    <header><div className="wrap"><a className="logo" href="#count">Showcount</a><nav aria-label="Main">{links.map(([t, to, name]) => <a key={t} href={'#' + to} onPointerEnter={t === 'x' ? () => { local().then(l => l.open('example')).catch(() => {}); } : undefined} aria-current={tab === t ? 'page' : undefined}>{name}{t === 'how' && <span className="more"> it works</span>}</a>)}</nav></div></header>
    <main ref={main} tabIndex={-1} id="main">
      {page === 'events' || page === 'results' || page === 'settings' ? <Space key={hash} x={x} page={page}>{page === 'events' ? <Events api={api} x={x} /> : page === 'results' ? <Results api={api} x={x} /> : <Settings api={api} x={x} />}</Space> : page === 'health' ? <Health />
        : page === 'new' ? <NewEvent /> : page === 'event' ? <EventPage key={hash} api={api} id={id} x={x} /> : page === 'door' ? <Door key={hash} api={api} id={id} x={x} /> : page === 'how' ? <How /> : <Count key={page === 'c' ? id : ''} shared={page === 'c' ? id : undefined} />}
    </main>
    <footer><div className="wrap"><span>Showcount &nbsp;·&nbsp; <a href="#health">Product health</a></span><span>{LOCAL ? 'What you type stays in this browser.' : 'No accounts, no email addresses.'}</span></div></footer>
  </>;
}
const Space = ({ x, page, children }: { x: boolean; page: string; children: ReactNode }) => <><div className="wrap tabs"><nav aria-label="Group">{[['events', 'Events'], ['results', 'Results'], ['settings', 'Settings']].map(([p, n]) => <a key={p} href={`#${x ? 'x-' : ''}${p}`} aria-current={p === page ? 'page' : undefined}>{n}</a>)}</nav>{x && <span className="tag">Made-up people</span>}</div>{children}</>;

function Guest({ kind, id, x }: { kind: 'e' | 'g'; id: string; x: boolean }) {
  const [state, set] = useState<{ card?: GuestCard; token?: string; error?: string }>({});
  useEffect(() => { let on = true; (async () => {
    try {
      const token = kind === 'g' ? id : saved.get('guest-' + id);
      if (token) try { const card = await (x ? (await local()).story.asGuest(token) : asGuest(token))('me'); return on && set({ card, token }); } catch (e) { if (kind === 'g' || (e as ApiError).status !== 404) throw e; }
      const event = await http(() => null)('invite', { id }); if (on) set({ card: { event } });
    } catch (e) { if (on) set({ error: (e as Error).message }); }
  })(); return () => { on = false; }; }, [kind, id, x]);
  if (state.error) return <main className="wrap guest"><h1>We couldn’t open that link</h1><Problem text={state.error} /></main>;
  if (!state.card) return <main><Loader /></main>;
  return <main>{x && <div className="story"><div className="wrap"><span>This is what a guest sees on their phone.</span><a className="btn" href="#x-event">Back to the organizer</a></div></div>}<GuestPage {...state} card={state.card} x={x} update={(card, token) => set(s => ({ card, token: token ?? s.token }))} /></main>;
}
