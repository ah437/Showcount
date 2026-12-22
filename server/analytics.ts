// Sends what happened (never who) to Amplitude. Off unless AMPLITUDE_KEY is set, and the browser version doesn't have it at all.
// Events wait in the activity table until Amplitude says it has them, so an outage on their side loses nothing and slows nobody down.
import { createHash } from 'node:crypto';
import type { Db } from '../shared/service.ts';
type Options = { db: Db; key: string; url?: string; warn?: (m: string) => void; now?: () => number };
const BATCH = 10; // the most Amplitude's free plan takes in one request

export async function sendWaiting({ db, key, url = 'https://api2.amplitude.com/2/httpapi', now = Date.now }: Options) {
  const { rows } = await db.query(`SELECT a.n, a.at, a.name, a.club_id, a.event_id FROM activity a JOIN club c ON c.id = a.club_id
    WHERE a.sent_at IS NULL AND NOT c.sample ORDER BY a.n LIMIT ${BATCH}`); if (!rows.length) return 0;
  const hide = (id: string) => createHash('sha256').update('showcount' + id).digest('hex').slice(0, 24);
  const events = rows.map((r: any) => ({ user_id: hide(r.club_id), event_type: r.name, time: +new Date(r.at), insert_id: `${hide(r.club_id)}-${r.n}`, ip: '', ...(r.event_id && { event_properties: { event: hide(r.event_id) } }) }));
  const reply = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ api_key: key, events }), signal: AbortSignal.timeout(10_000) });
  if (!reply.ok) throw new Error(`Amplitude answered ${reply.status}`);
  await db.query('UPDATE activity SET sent_at = $1 WHERE n = ANY($2::bigint[])', [new Date(now()).toISOString(), rows.map((r: any) => r.n)]); return rows.length;
}

export function startAnalytics(o: Options) {
  let timer: NodeJS.Timeout, stopped = false, pause = 15_000;
  const turn = async () => {
    try { const n = await sendWaiting(o); pause = n === BATCH ? 1_000 : 15_000; }
    catch (e) { pause = Math.min(pause * 2, 15 * 60_000); o.warn?.(`Analytics will try again in ${Math.round(pause / 1000)}s. ${(e as Error).message}`); }
    if (!stopped) timer = setTimeout(turn, pause).unref();
  };
  timer = setTimeout(turn, pause).unref(); return () => { stopped = true; clearTimeout(timer); };
}
