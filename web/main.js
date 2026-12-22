// The real app: talks to the server. Links: #o-<organizer key>  #e-<event>  #g-<guest>
import { start } from './app.js';
const get = k => { try { return localStorage.getItem(k); } catch { return null; } }, put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* private window: the link still works */ } };
let key = get('organizer');
async function api(op, args) {
  const r = await fetch('/api/' + op, { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + (key ?? '') }, body: JSON.stringify(args ?? {}) }).catch(() => { throw new Error('We couldn’t reach the server. Check your connection and try again.'); });
  const body = await r.json(); if (!r.ok) throw Object.assign(new Error(body.error), { status: r.status }); return body;
}
const app = start(api, { now: Date.now, signedIn: () => !!key, signIn: k => { key = k; put('organizer', k); }, signOut: () => { key = null; put('organizer', null); }, organizerLink: () => `${location.origin}/#o-${key}`, remember: (id, t) => put('guest-' + id, t) });
async function route() {
  const [, kind, id] = location.hash.match(/^#([oeg])-(\w+)$/) ?? [];
  if (kind === 'o') { key = id; put('organizer', id); history.replaceState(null, '', '/'); return app.go('club'); }
  if (kind) try {
    const token = kind === 'g' ? id : get('guest-' + id);
    if (token) try { return app.go('guest', { token, guest: await api('guest', { token }) }); } catch (e) { if (e.status !== 404 || kind === 'g') throw e; }
    return app.go('guest', { guest: { ...(await api('invite', { id })), fresh: true } });
  } catch (e) { return app.go('guest', { guest: { name: 'We couldn’t open that link', fresh: true, open: false, starts_at: Date.now(), place: '' }, error: e.message }); }
  return app.go(key ? 'club' : 'welcome');
}
addEventListener('hashchange', route); route();
