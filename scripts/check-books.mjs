// 문해력 추천도서 검사 (2026-12-27). 주간 예약 작업이 책을 더한 뒤 반드시 돌린다.
//
//   node scripts/check-books.mjs           형식·ISBN 검산·중복
//   node scripts/check-books.mjs --online  위에 더해, 적어 둔 확인처(verify)를 실제로 열어
//                                          ISBN·제목·출간연도가 거기 있는지 대조
//
// 확인처는 국립도서관 목록이나 출판사 페이지만 쓴다. 대조가 안 되는 책은 싣지 않는다.
import { readFile } from 'node:fs/promises';

const LOCALES = ['ko', 'ja', 'ru', 'id', 'tw', 'en', 'in', 'sg', 'ph', 'ae', 'ie', 'fr'];
const TOPICS = ['read', 'write', 'ask', 'instruct'];
const FIELDS = ['isbn', 'title', 'author', 'publisher', 'year', 'topic', 'why', 'source', 'verify', 'added'];
// 새 출처를 더할 때는 국립도서관·출판사인지 확인하고 여기에 넣는다.
const HOSTS = [
  'www.nl.go.kr', 'lccn.loc.gov', 'lx2.loc.gov', 'catalogue.bnf.fr', 'ndlsearch.ndl.go.jp', 'www.hanmoto.com',
  'alpinabook.ru', 'azbooka.ru', 'eksmo.ru', 'ast.ru', 'gpu.id', 'cptw.com.tw', 'bookzone.cwgv.com.tw',
];

const online = process.argv.includes('--online');
const errors = [];

const isbnOk = (s) =>
  /^97[89]\d{10}$/.test(s) && [...s].reduce((n, d, i) => n + Number(d) * (i % 2 ? 3 : 1), 0) % 10 === 0;
const norm = (s) =>
  s.normalize('NFKC').toLowerCase()
    .replace(/&amp;/g, '&').replace(/&#x27;|&#39;|&apos;|’/g, "'").replace(/&quot;/g, '"')
    .replace(/[\s\p{P}\p{S}]/gu, '');
// 부제·판 표시를 뺀 본제목
// 도서관 목록은 앞의 관사(The·A)를 따로 적으므로 뗀다
const mainTitle = (t) => t.split(/[:：(（]|──/)[0].replace(/^(the|a) /i, '').trim();

const cache = new Map();
// need 가 참이 될 때까지 다시 받는다. 도서관 검색 서버는 가끔 200으로 빈 결과를 돌려준다.
async function fetchText(url, need) {
  if (!cache.has(url)) {
    cache.set(url, (async () => {
      let last;
      for (let i = 0; i < 3; i++) {
        try {
          const res = await fetch(url, {
            headers: { 'user-agent': 'Mozilla/5.0 (book-check)' },
            signal: AbortSignal.timeout(60000),
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          const text = await res.text();
          if (i < 2 && !need(text)) throw new Error('기록이 비어 있음');
          return text;
        } catch (e) {
          last = e;
          await new Promise((r) => setTimeout(r, 3000));
        }
      }
      throw last;
    })());
  }
  return cache.get(url);
}

for (const loc of LOCALES) {
  const books = JSON.parse(await readFile(new URL(`../src/data/books/${loc}.json`, import.meta.url), 'utf8'));
  const seen = new Set();
  for (const [i, b] of books.entries()) {
    const at = `${loc}[${i}] ${b.title ?? ''}`;
    for (const f of FIELDS) if (!String(b[f] ?? '').trim()) errors.push(`${at}: ${f} 없음`);
    if (!isbnOk(b.isbn ?? '')) errors.push(`${at}: ISBN 검산 실패 ${b.isbn}`);
    if (!TOPICS.includes(b.topic)) errors.push(`${at}: topic ${b.topic}`);
    if (!/^\d{4}$/.test(b.year ?? '')) errors.push(`${at}: year ${b.year}`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(b.added ?? '')) errors.push(`${at}: added ${b.added}`);
    for (const k of [b.isbn, norm(mainTitle(b.title ?? ''))]) {
      if (seen.has(k)) errors.push(`${at}: 같은 판에 중복 (${k})`);
      seen.add(k);
    }
    for (const u of [b.source, b.verify]) {
      try {
        if (!HOSTS.includes(new URL(u).hostname)) errors.push(`${at}: 허용 목록에 없는 출처 ${u}`);
      } catch {
        errors.push(`${at}: 주소 형식 오류 ${u}`);
      }
    }
    if (!online) continue;
    try {
      const has = (t) => t.replace(/[-‐]/g, '').includes(b.isbn);
      const page = await fetchText(b.verify, has);
      if (!has(page)) errors.push(`${at}: 확인처에 ISBN이 없음`);
      if (!norm(page).includes(norm(mainTitle(b.title)))) errors.push(`${at}: 확인처에 제목이 없음`);
      if (!page.includes(b.year)) errors.push(`${at}: 확인처에 연도 ${b.year}이 없음`);
    } catch (e) {
      errors.push(`${at}: 확인처를 못 열었음 (${e.message})`);
    }
  }
  console.log(`${loc}: ${books.length}권`);
}

if (errors.length) {
  console.error(`\n문제 ${errors.length}건\n` + errors.join('\n'));
  process.exit(1);
}
console.log('문제 없음');
