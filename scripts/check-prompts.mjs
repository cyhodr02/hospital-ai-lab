// 프롬프트 모음 검사 (2026-12-29). 매일 예약 작업이 프롬프트를 더한 뒤 반드시 돌린다.
//
//   node scripts/check-prompts.mjs
//
// 형식·중복·하루 1개·언어 문자·과장 표현·개인정보 모양을 본다. 내용이 맞는지는 사람이(작업이) 읽어야 한다.
import { readFile } from 'node:fs/promises';

const LOCALES = ['ko', 'ja', 'ru', 'id', 'tw', 'en', 'in', 'sg', 'ph', 'ae', 'ie', 'fr'];
const FIELDS = ['title', 'when', 'prompt', 'result', 'check', 'added'];
const HANGUL = /[가-힣]/;
const KANA = /[ぁ-ゖァ-ヺ]/;
const HAN = /[一-鿿]/;
const CYRILLIC = /[а-яё]/i;
const SCRIPT = {
  ko: (s) => HANGUL.test(s) && !KANA.test(s),
  ja: (s) => KANA.test(s) && !HANGUL.test(s),
  tw: (s) => HAN.test(s) && !KANA.test(s) && !HANGUL.test(s),
  ru: (s) => CYRILLIC.test(s) && !HANGUL.test(s) && !HAN.test(s),
};
const latin = (s) => !HANGUL.test(s) && !KANA.test(s) && !HAN.test(s) && !CYRILLIC.test(s);
const BANNED = /완치|100\s?%|부작용 없|무조건|충격|guaranteed|miracle|no side effects|гарантированно|必ず治|保證有效/i;
const PERSONAL = /[\w.+-]+@[\w-]+\.\w{2,}|\b\d{6}-\d{7}\b|\b01\d-\d{3,4}-\d{4}\b|https?:\/\//;

const errors = [];
for (const loc of LOCALES) {
  const list = JSON.parse(await readFile(new URL(`../src/data/prompts/${loc}.json`, import.meta.url), 'utf8'));
  const titles = new Set();
  const texts = new Set();
  const days = new Set();
  for (const [i, p] of list.entries()) {
    const at = `${loc}[${i}] ${p.title ?? ''}`;
    for (const f of FIELDS) if (!String(p[f] ?? '').trim()) errors.push(`${at}: ${f} 없음`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(p.added ?? '')) errors.push(`${at}: added ${p.added}`);
    if (titles.has(p.title)) errors.push(`${at}: 제목 중복`);
    if (texts.has(p.prompt)) errors.push(`${at}: 프롬프트 중복`);
    if (days.has(p.added)) errors.push(`${at}: 같은 날 두 개`);
    titles.add(p.title); texts.add(p.prompt); days.add(p.added);
    const all = [p.title, p.when, p.prompt, p.result, p.check].join('\n');
    const right = (SCRIPT[loc] ?? latin)(`${p.title}\n${p.prompt}`);
    if (!right) errors.push(`${at}: 그 판의 문자가 아님`);
    if (BANNED.test(all)) errors.push(`${at}: 과장·보장 표현 "${all.match(BANNED)[0]}"`);
    if (PERSONAL.test(all)) errors.push(`${at}: 이메일·번호·주소 모양 "${all.match(PERSONAL)[0]}"`);
  }
  console.log(`${loc}: ${list.length}개`);
}
if (errors.length) {
  console.error(`\n문제 ${errors.length}건\n` + errors.join('\n'));
  process.exit(1);
}
console.log('문제 없음');
