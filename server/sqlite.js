import { DatabaseSync } from 'node:sqlite';
export function sqliteStore(file) {
  const db = new DatabaseSync(file);
  db.exec(`PRAGMA journal_mode=WAL; PRAGMA foreign_keys=ON;
  CREATE TABLE IF NOT EXISTS club(id TEXT PRIMARY KEY,name TEXT NOT NULL,key_hash TEXT UNIQUE NOT NULL,created_at INTEGER NOT NULL,sample INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS event(id TEXT PRIMARY KEY,club_id TEXT NOT NULL REFERENCES club(id),name TEXT NOT NULL,place TEXT NOT NULL,starts_at INTEGER NOT NULL,order_by INTEGER NOT NULL,
    food TEXT NOT NULL,feeds INTEGER NOT NULL,price REAL NOT NULL,regret REAL NOT NULL,walk_ins REAL NOT NULL,created_at INTEGER NOT NULL,check_sent_at INTEGER,ordered_at INTEGER,ordered_packs INTEGER,
    forecast_low INTEGER,forecast_mid INTEGER,forecast_high INTEGER,closed_at INTEGER,walked_in INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS guest(id TEXT PRIMARY KEY,event_id TEXT NOT NULL REFERENCES event(id),token_hash TEXT UNIQUE NOT NULL,name TEXT NOT NULL,answer TEXT NOT NULL CHECK(answer IN('going','maybe','no')),
    meal TEXT NOT NULL,created_at INTEGER NOT NULL,version TEXT,check_answer TEXT,check_at INTEGER,came INTEGER NOT NULL DEFAULT 0);
  CREATE TABLE IF NOT EXISTS activity(at INTEGER NOT NULL,name TEXT NOT NULL,club_id TEXT,event_id TEXT,guest_id TEXT);
  CREATE INDEX IF NOT EXISTS event_club ON event(club_id); CREATE INDEX IF NOT EXISTS guest_event ON guest(event_id);`);
  const cache = new Map(), q = s => { if (!cache.has(s)) cache.set(s, db.prepare(s)); return cache.get(s); };
  const add = t => o => { const k = Object.keys(o); q(`INSERT INTO ${t}(${k}) VALUES(${k.map(() => '?')})`).run(...Object.values(o)); };
  const upd = t => (id, o) => { const k = Object.keys(o); q(`UPDATE ${t} SET ${k.map(x => x + '=?')} WHERE id=?`).run(...Object.values(o), id); }; // column names come from service.js, never from a request
  const one = s => (...a) => { const r = q(s).get(...a); return r && { ...r }; }, all = s => (...a) => q(s).all(...a).map(r => ({ ...r }));
  return { db, clubs: all('SELECT * FROM club'), addClub: add('club'), clubByKey: one('SELECT * FROM club WHERE key_hash=?'), addEvent: add('event'), event: one('SELECT * FROM event WHERE id=?'), eventsOf: all('SELECT * FROM event WHERE club_id=?'), updateEvent: upd('event'),
    addGuest: add('guest'), guest: one('SELECT * FROM guest WHERE id=?'), guestByToken: one('SELECT * FROM guest WHERE token_hash=?'), guestsOf: all('SELECT * FROM guest WHERE event_id=? ORDER BY created_at,id'), updateGuest: upd('guest'), addActivity: add('activity') };
}
