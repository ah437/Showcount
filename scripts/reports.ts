// Builds the Metabase dashboard from db/reports. Run it after: docker compose --profile reports up --build
// Needs METABASE_EMAIL and METABASE_PASSWORD, which become the admin login the first time.
import { readdirSync, readFileSync } from 'node:fs';
const { METABASE_URL = 'http://localhost:3000', METABASE_EMAIL: email, METABASE_PASSWORD: password, REPORTS_PASSWORD = 'reports', REPORTS_TITLE = 'Showcount' } = process.env;
if (!email || !password) { console.error('Set METABASE_EMAIL and METABASE_PASSWORD first.'); process.exit(1); }
let session = ''; const call = async (method: string, path: string, body?: unknown): Promise<any> => {
  const r = await fetch(METABASE_URL + '/api' + path, { method, headers: { 'Content-Type': 'application/json', ...(session && { 'X-Metabase-Session': session }) }, ...(body !== undefined && { body: JSON.stringify(body) }) }), t = await r.text();
  if (!r.ok) throw new Error(`${method} ${path}: ${r.status} ${t.slice(0, 400)}`); return t ? JSON.parse(t) : null;
};
const info = await call('GET', '/session/properties');
session = (info['has-user-setup'] ? await call('POST', '/session', { username: email, password }) : await call('POST', '/setup', { token: info['setup-token'], user: { first_name: 'Showcount', last_name: 'Admin', email, password }, prefs: { site_name: 'Showcount' } })).id;
const list = await call('GET', '/database'), db = (list.data ?? list).find((d: any) => d.name === 'Showcount') ?? await call('POST', '/database', { engine: 'postgres', name: 'Showcount', details: { host: 'db', port: 5432, dbname: 'showcount', user: 'reports', password: REPORTS_PASSWORD, ssl: false } });
const folder = new URL('../db/reports/', import.meta.url), order = ['main-number', 'ran-short', 'in-range', 'by-month', 'getting-started', 'felt'], left = readdirSync(folder).filter(f => !order.includes(f.replace('.sql', ''))); if (left.length) throw new Error('No place on the dashboard for ' + left);
const dash = await call('POST', '/dashboard', { name: REPORTS_TITLE }), dashcards: unknown[] = []; let failed = 0;
for (const [i, name] of order.entries()) {
  const query = readFileSync(new URL(name + '.sql', folder), 'utf8'), [, kind, title] = query.match(/^-- (\w+) \| (.+)/)!, big = i > 2, axes: Record<string, unknown> = { line: { 'graph.dimensions': ['month'], 'graph.metrics': ['Beat feeding every yes, %', 'Ran short, %'] }, bar: name === 'felt' ? { 'graph.dimensions': ['slider'], 'graph.metrics': ['Too little', 'About right', 'Too much'] } : { 'graph.dimensions': ['step'], 'graph.metrics': ['groups'] } };
  const card = await call('POST', '/card', { name: title, display: kind === 'number' ? 'scalar' : kind, visualization_settings: kind === 'number' ? { column_settings: { '["name","percent"]': { suffix: '%' } } } : axes[kind], dataset_query: { type: 'native', database: db.id, native: { query } } });
  const result = await call('POST', `/card/${card.id}/query`), ok = result.status === 'completed'; if (!ok) failed++; console.log(ok ? 'ok    ' : 'FAILED', title, JSON.stringify(result.data?.rows ?? result.error).slice(0, 160));
  dashcards.push({ id: -1 - i, card_id: card.id, row: big ? (i === 3 ? 3 : 10) : 0, col: big ? (i === 5 ? 12 : 0) : i * 8, size_x: big ? (i === 3 ? 24 : 12) : 8, size_y: big ? 7 : 3 });
}
await call('PUT', `/dashboard/${dash.id}`, { dashcards }); console.log(`${METABASE_URL}/dashboard/${dash.id}`); if (failed) process.exit(1);
