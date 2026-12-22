// Reads a guest list from wherever it already lives: a Luma, Partiful or Google Forms export, a spreadsheet, or names pasted from a chat.
import { MEALS, type Meal } from './order.ts';
export type Row = { name: string; answer: 'going' | 'maybe' | 'no'; meal: Meal; came: boolean };
export type GuestList = { rows: Row[]; skipped: number; hasDoor: boolean; matched: string[] };

function cells(text: string): string[][] {
  const first = text.slice(0, text.indexOf('\n') + 1 || undefined), sep = first.includes('\t') ? '\t' : ',';
  const out: string[][] = [[]]; let cur = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) { if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') quoted = false; else cur += c; }
    else if (c === '"' && !cur) quoted = true;
    else if (c === sep) { out.at(-1)!.push(cur); cur = ''; }
    else if (c === '\n') { out.at(-1)!.push(cur); cur = ''; out.push([]); }
    else if (c !== '\r') cur += c;
  }
  out.at(-1)!.push(cur);
  return out.map(r => r.map(c => c.trim())).filter(r => r.some(Boolean));
}
export function readAnswer(v: string): Row['answer'] | null {
  const s = v.toLowerCase().replace(/[’']/g, "'").trim();
  if (/^(no\b|not |can'?t|cannot|declin|cancel|regret)/.test(s)) return 'no';
  if (/^(maybe|might|tentative|interested|unsure|possibly)/.test(s)) return 'maybe';
  if (/^(yes|yep|yeah|going|approved|attending|confirmed|registered|accept|coming|i'?m (in|coming)|i'?ll|y$|\+1)/.test(s)) return 'going';
  return null; // invited, pending, waitlist: they haven't said anything yet
}
const meal = (v = ''): Meal => (/vegan/i.test(v) ? 'Vegan' : /halal/i.test(v) ? 'Halal' : /veg/i.test(v) ? 'Vegetarian' : MEALS[0]);
const cameIn = (v = '') => !!v && !/^(no|false|0|not\b.*|n\/a|-)$/i.test(v);

export function readGuestList(text: string): GuestList {
  const rows = cells(text.replace(/^\uFEFF/, '')); if (!rows.length) return { rows: [], skipped: 0, hasDoor: false, matched: [] };
  const head = rows[0].map(h => h.toLowerCase()), find = (...tests: RegExp[]) => { for (const t of tests) { const i = head.findIndex(h => t.test(h)); if (i >= 0) return i; } return -1; };
  const name = find(/^(guest |full |your |attendee )?name$/, /^first.?name$/, /name/), door = find(/check.?ed.?.?in|check.?in|attended|showed/), diet = find(/meal|diet|allerg/);
  const status = find(/^(approval.?)?status$/, /rsvp|response/, /coming|going|attend(?!ed)/);
  if (name >= 0 && rows[0].length > 1) {
    let skipped = 0; const out: Row[] = [];
    for (const r of rows.slice(1)) {
      const answer = status >= 0 ? readAnswer(r[status] ?? '') : 'going', n = r[name];
      if (!n || !answer) { skipped++; continue; }
      out.push({ name: n.slice(0, 60), answer, meal: meal(r[diet]), came: door >= 0 && door !== status && cameIn(r[door]) });
    }
    return { rows: out, skipped, hasDoor: out.some(r => r.came), matched: [name, status, diet, door].filter(i => i >= 0).map(i => rows[0][i]) };
  }
  // No header row: one person per line, with an answer after a dash, colon or comma if there is one
  let skipped = 0; const out: Row[] = [];
  for (const line of text.split('\n').map(l => l.replace(/^[\s\d.)•*-]+/, '').trim()).filter(Boolean)) {
    const m = line.match(/^(.+?)\s*[-–:,\t]\s*(.+)$/), a = m && readAnswer(m[2]);
    if (m && a) out.push({ name: m[1].slice(0, 60), answer: a, meal: meal(m[2]), came: false });
    else if (/[\p{L}]/u.test(line)) out.push({ name: line.slice(0, 60), answer: 'going', meal: MEALS[0], came: false }); else skipped++;
  }
  return { rows: out, skipped, hasDoor: false, matched: [] };
}
