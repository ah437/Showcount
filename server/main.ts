import { createApp } from './app.ts';
import { connect } from './db.ts';
import { startAnalytics } from './analytics.ts';
import { readRollout } from '../shared/flags.ts';
const { DATABASE_URL, SITE_KEY, TRUST_PROXY, ROLLOUT, AMPLITUDE_KEY, AMPLITUDE_URL, PORT = '8080' } = process.env, db = await connect(DATABASE_URL, 'data');
const app = await createApp({ db, siteKey: SITE_KEY, rollout: readRollout(ROLLOUT), trustProxy: TRUST_PROXY === '1', log: true });
const stopAnalytics = AMPLITUDE_KEY ? startAnalytics({ db, key: AMPLITUDE_KEY, url: AMPLITUDE_URL, warn: m => app.log.warn(m) }) : () => {};
await app.listen({ port: Number(PORT), host: '0.0.0.0' });
for (const s of ['SIGINT', 'SIGTERM'] as const) process.once(s, async () => { stopAnalytics(); await app.close(); await db.end(); process.exit(0); });
