// Checks that og/_certs.php makes the same certificate codes as the browser, for every course.
// Needs Node and PHP (with mbstring or iconv):
//     node tools/test_cert_codes.mjs            (or PHP=C:\path\to\php.exe node tools/test_cert_codes.mjs)
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { cyrb53 } from '../js/hash.js';
import * as agentic from '../courses/agentic-ai/js/certs.js';
import * as engineer from '../courses/ai-engineer/js/certs.js';

const root = fileURLToPath(new URL('..', import.meta.url));
// js/certs.js pulls in Three.js, so its certCode is taken from the source
const ciSource = readFileSync(new URL('../js/certs.js', import.meta.url), 'utf8').match(/export const certCode = (\(name, id, date\) => \{[\s\S]*?\n\});/)[1];
const ciCode = new Function('cyrb53', `return ${ciSource}`)(cyrb53);

const names = [
  'Priya Sharma', 'Yumnam Momojit Singh', 'A', 'Ngô Bảo Châu', 'Zoë O’Brien-Łukasz', 'Ἀριστοτέλης',
  'Пётр Ильич', 'प्रिया शर्मा', 'ꯌꯨꯝꯅꯥꯝ', '李小龙', 'Ana 🎓 Lee', '🎓🦄', 'x'.repeat(60), "D'Arcy \"Q\" <b>",
  ...Array.from({ length: 300 }, (_, i) => Array.from({ length: 1 + (i % 40) }, (_, j) => String.fromCodePoint(32 + ((i * 7919 + j * 104729) % 0x2fff))).join('').trim() || 'n'),
];
const cases = [];
const dates = ['2026-01-05', '2026-10-22', '1999-12-31'];
names.forEach((name, i) => {
  const date = dates[i % dates.length];
  cases.push({ course: 'Cloud Island', name, id: ['explorer', 'grand', 'cyber'][i % 3], date, proof: '', js: ciCode(name, ['explorer', 'grand', 'cyber'][i % 3], date) });
  cases.push({ course: 'AI Engineer Saga', name, id: 'aie-python', date, proof: '', js: engineer.certCode(name, 'aie-python', date) });
  cases.push({ course: 'Agentic AI Saga', name, id: 'aai-tools', date, proof: '', js: agentic.certCode(name, 'aai-tools', date) });
  const proof = `octo-cat/agent-${i}@${'0123456789abcdef'.repeat(3).slice(i % 8, 40 + (i % 8))}#${1000 + i}`;
  cases.push({ course: 'Agentic AI Saga', name, id: 'aai-final', date, proof, js: agentic.certCode(name, 'aai-final', date, proof) });
});

const php = `require 'og/_certs.php';
foreach (json_decode(stream_get_contents(STDIN), true) as $c) echo cert_code($c['course'], $c['name'], $c['id'], $c['date'], $c['proof']), "\\n";`;
const out = execFileSync(process.env.PHP || 'php', ['-r', php], { cwd: root, input: JSON.stringify(cases), encoding: 'utf8' }).trim().split('\n');

let bad = 0;
cases.forEach((c, i) => {
  if (out[i] !== c.js) {
    bad++;
    if (bad <= 10) console.log(`MISMATCH ${c.course} ${JSON.stringify(c.name)}: js ${c.js}, php ${out[i]}`);
  }
});
console.log(bad ? `${bad} of ${cases.length} codes differ` : `all ${cases.length} codes match (e.g. ${cases[0].js}, ${cases[1].js}, ${cases[3].js})`);
process.exit(bad ? 1 : 0);
