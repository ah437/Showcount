// How well do plain rules read messy guest lists? This is the score any smarter reader would have to beat.
import { readFileSync } from 'node:fs'; import { readGuestList } from '../shared/guestlist.ts';
const files = { 'the lines the rules were written with': 'list-cases', 'fresh lines they had never seen': 'list-cases-fresh' };
for (const [what, file] of Object.entries(files)) {
const cases: [string, string, string][] = JSON.parse(readFileSync(new URL(`../tests/${file}.json`, import.meta.url), 'utf8')); let ok = 0, bad = 0;
for (const [line, name, answer] of cases) { const r = readGuestList(line).rows[0], right = r?.answer === answer && r?.name === name; ok += +right; const flipped = !!r && r.answer === 'going' && answer !== 'going'; bad += +flipped; if (!right) console.log(`${flipped ? 'WRONG YES' : 'missed   '}  "${line}" -> ${r ? `${r.name}, ${r.answer}` : 'nothing'} (should be ${name}, ${answer})`); }
console.log(`${what}: ${ok} of ${cases.length} read correctly. ${bad} counted as coming when they weren't a yes.`);
}
