// Two ways to reach the same rules: over the network, or on Postgres running in this tab.
import { ROUTES, type Op } from '../shared/routes.ts';
import type { Api } from '../shared/service.ts';
export const LOCAL = import.meta.env.MODE === 'site'; // the static site: no server, everything stays in this browser
const get = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } };
const put = (k: string, v: string | null) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* private window: the link still works */ } };
export const saved = { get, put, json: <T,>(k: string, fallback: T): T => { try { return { ...fallback, ...JSON.parse(get(k) ?? '{}') }; } catch { return fallback; } } };
export class ApiError extends Error { status: number; constructor(status: number, m: string) { super(m); this.status = status; } }

export const http = (key: () => string | null): Api => async (op, args) => {
  const [method, path] = ROUTES[op as Op], rest: Record<string, unknown> = { ...(args as object) }, url = path.replace(/:(\w+)/g, (_, k) => { const v = String(rest[k]); delete rest[k]; return encodeURIComponent(v); });
  let r: Response; try { r = await fetch('/api' + url, { method, headers: { Authorization: 'Bearer ' + (key() ?? ''), ...(method === 'GET' ? {} : { 'Content-Type': 'application/json' }) }, body: method === 'GET' ? undefined : JSON.stringify(rest) }); } catch { throw new ApiError(0, 'We couldn’t reach Showcount. Check your connection and try again.'); }
  const body = await r.json().catch(() => ({ error: 'Something broke on our side. Try again in a minute.' })); if (!r.ok) throw new ApiError(r.status, body.error); return body;
};
let tab: Promise<typeof import('./local.ts')> | null = null;
export const local = () => (tab ??= import('./local.ts').catch(e => { tab = null; throw e; })); // about 6 MB to download, so it only loads when it's needed
const inTab = (space: 'mine' | 'example'): Api => async (op, args) => (await local()).call(space, op, args) as any;

export const organizer = { key: () => get('organizer'), set: (k: string | null) => put('organizer', k) };
export const example = inTab('example');
export const mine: Api = LOCAL ? inTab('mine') : http(organizer.key);
export const asGuest = (token: string): Api => http(() => token);
export const hasGroup = () => (LOCAL ? get('has-group') === '1' : !!organizer.key());
