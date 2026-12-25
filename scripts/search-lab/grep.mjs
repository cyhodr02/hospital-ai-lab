// 검색 시험용: 정답을 정할 때 쓰는 단순 글자 찾기. 검색 엔진은 쓰지 않는다.
//   node scripts/search-lab/grep.mjs "정규식" [종류,종류] [--body]
import { loadDocs } from './load.mjs';
const [re, types, flag] = [process.argv[2], process.argv[3], process.argv.includes('--body')];
const docs = await loadDocs();
const rx = new RegExp(re, 'i');
const want = types && !types.startsWith('--') && types !== '*' ? new Set(types.split(',')) : null;
let n = 0;
for (const d of docs) {
  if (want && !want.has(d.type)) continue;
  const head = [d.title, d.desc, d.kw, d.sum, (d.heads ?? []).join(' | ')].filter(Boolean).join(' / ');
  const inHead = rx.test(head);
  const inBody = flag && (d.body ?? []).some((b) => rx.test(b));
  if (!inHead && !inBody) continue;
  n++;
  console.log(`${d.id.slice(0, 90)} | ${d.title}${inHead ? '' : ' (본문)'}`);
}
console.log(`${n}건`);
