import { createApp } from './app.ts';
import { connect } from './db.ts';
import { readRollout } from '../shared/flags.ts';
const { DATABASE_URL, SITE_KEY, TRUST_PROXY, ROLLOUT, PORT = '8080' } = process.env, db = await connect(DATABASE_URL, 'data');
const app = await createApp({ db, siteKey: SITE_KEY, rollout: readRollout(ROLLOUT), trustProxy: TRUST_PROXY === '1', log: true });
await app.listen({ port: Number(PORT), host: '0.0.0.0' });
for (const s of ['SIGINT', 'SIGTERM'] as const) process.once(s, async () => { await app.close(); await db.end(); process.exit(0); });
