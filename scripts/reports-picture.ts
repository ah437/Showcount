// Takes the picture of the Metabase dashboard. The check in GitHub Actions uses it, so the picture in the docs is a real one.
import { chromium } from '@playwright/test';
const { METABASE_URL: U = 'http://localhost:3000', METABASE_EMAIL: username, METABASE_PASSWORD: password } = process.env;
const post = async (path: string, body: object) => (await fetch(U + path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })).json();
const { id } = await post('/api/session', { username, password }), all = await (await fetch(U + '/api/dashboard', { headers: { 'X-Metabase-Session': id } })).json(), dash = all.findLast((d: any) => d.name.startsWith('Showcount'));
const b = await chromium.launch({ executablePath: process.env.CHROME || undefined }), c = await b.newContext({ viewport: { width: 1360, height: 1150 } }); await c.addCookies([{ name: 'metabase.SESSION', value: id, url: U }]);
const p = await c.newPage(); await p.goto(`${U}/dashboard/${dash.id}`); await p.waitForSelector('text=Did it again', { timeout: 60_000 }); await p.waitForTimeout(3000); await p.screenshot({ path: 'dashboard.png' }); await b.close();
