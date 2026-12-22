// Reads a guest list from wherever it already lives: a Luma, Partiful or Google Forms export, a spreadsheet, or names pasted from a chat.
import { MEALS, type Meal } from './order.ts';
export type Row = { name: string; answer: 'going' | 'maybe' | 'no'; meal: Meal; came: boolean; unsure?: string };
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
// Order matters: "not sure" is a maybe, "can not" is a no, and "for sure" is a yes.
const SAYS: [Row['answer'], RegExp][] = [
  ['maybe', /^(not (100%? )?sure|unsure|maybe|perhaps|might|may\b|tentative|interested|possibly|peut|prob(ably)?(?! not| can'?t)|50.?50|tbd|idk|dunno|(i'?ll |will |gonna )?try|if\b|depends|hope|hoping|🤔|❓|\?)/],
  ['no', /^(no\b|nope|nah|non\b|not\b|never|can ?not|can'?t|won'?t|unable|declin|cancel|regret|sorry|out\b|pass\b|sick|busy|away|prob(ably)? (not|can'?t)|def(initely|s)? not|❌|👎|✖|🚫)/],
  ['going', /^(yes|yep|yea|yup|ya\b|y$|oui|si\b|going|approved|attending|confirmed|registered|accept|coming|in\b|i'?m (in|down|coming|going|there)|i'?ll be|i will be|count me in|down\b|def(initely|s)?\b|for sure|sure|of course|absolutely|can (come|make)|will (come|be)|see you|ok\b|okay|\+1|✅|👍|✔|🙌|🎉|💯)/u],
];
export function readAnswer(v: string): Row['answer'] | null {
  const s = v.toLowerCase().replace(/[’‘]/g, "'").replace(/^[\s\-–—:=,.(]+/, '').trim();
  return s ? SAYS.find(([, r]) => r.test(s))?.[0] ?? null : null; // invited, pending, waitlist: they haven't said anything yet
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
  // No header row: one person per line, with their answer after the name if there is one
  let skipped = 0; const out: Row[] = [];
  for (const line of text.split('\n').map(l => l.replace(/^[\s\d.)•*@-]+/, '').trim()).filter(Boolean)) {
    if (!/\p{L}/u.test(line)) { skipped++; continue; }
    const m = line.match(/^(.+?)(?:\s*[–—:,=\t?(]\s*|\s+-+\s*|\s+(?=[^\p{L}\p{N}\s'’-]))(.+)$/u), name = (m ? m[1] : line).trim(), said = m?.[2].replace(/\)$/, '') ?? '', diet = meal(said);
    const last = !m && line.match(/^(.+)\s+(\S+)$/), tail = last && /^(yes|yep|yeah|yup|no|nope|maybe|going|coming)[!.]*$/i.test(last[2]) ? last : null; // "Sam yes"
    const answer = tail ? readAnswer(tail[2])! : readAnswer(said) ?? (said && diet === MEALS[0] ? 'maybe' : 'going');
    // They wrote something we can't read. Calling it a yes would order food for them, so it's a maybe until someone looks.
    const unsure = !tail && !!said && diet === MEALS[0] && !readAnswer(said);
    out.push({ name: (tail ? tail[1] : name).slice(0, 60), answer, meal: diet, came: false, ...(unsure && { unsure: said.slice(0, 40) }) });
  }
  return { rows: out, skipped, hasDoor: false, matched: [] };
}
