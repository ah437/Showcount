// Reads the server's own log and says whether it's keeping its promises (docs/running-it.md). Usage: npm run speed < server.log
import { createInterface } from 'node:readline';
const times: number[] = []; let broken = 0;
for await (const line of createInterface({ input: process.stdin })) { try { const e = JSON.parse(line); if (e.res?.statusCode && e.responseTime !== undefined) { times.push(e.responseTime); if (e.res.statusCode >= 500) broken++; } } catch { /* not a log line */ } }
if (!times.length) { console.log('No requests in that log.'); process.exit(1); }
times.sort((a, b) => a - b); const at = (q: number) => times[Math.min(times.length - 1, Math.floor(q * times.length))].toFixed(0), worked = 100 * (1 - broken / times.length), ok = worked >= 99.5 && +at(.95) < 300;
console.log(`${times.length} requests. ${worked.toFixed(2)}% worked (promise: 99.5%). Half were under ${at(.5)} ms, 95 in 100 under ${at(.95)} ms (promise: 300).`); process.exit(ok ? 0 : 1);
