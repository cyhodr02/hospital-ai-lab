// 검색 시험용: 정답 표기가 실제 글을 가리키는지, '없는 주제'가 정말 없는지 확인한다.
//   node scripts/search-lab/check-labels.mjs [tune confirm final]
import { loadDocs } from './load.mjs';
import { readQueries, resolveAll } from './labels.mjs';
const sets = process.argv.slice(2).length ? process.argv.slice(2) : ['tune', 'confirm', 'final'];
const docs = await loadDocs();
const all = docs.map((d) => [d, [d.title, d.desc, d.kw, d.sum, ...(d.heads ?? []), ...(d.body ?? [])].filter(Boolean).join('\n').toLowerCase()]);
for (const set of sets) {
  const qs = readQueries(set);
  const { queries, missing, wide } = resolveAll(qs, docs);
  console.log(`== ${set}: ${queries.length}문제, 정답 없음 표기 ${queries.filter((q) => !q.accept.length).length}`);
  for (const m of missing) console.log('  정답을 못 찾음:', m);
  for (const m of wide) console.log('  여러 글에 걸림:', m);
  for (const q of queries.filter((q) => !q.accept.length)) {
    const hits = q.q.toLowerCase().split(/\s+/).map((w) => {
      const h = all.filter(([, t]) => t.includes(w));
      return `${w}=${h.length}${h.length && h.length <= 3 ? `(${h.map(([d]) => d.title.slice(0, 24)).join(' / ')})` : ''}`;
    });
    if (hits.some((h) => !/=0$/.test(h))) console.log(`  없는주제 "${q.q}": ${hits.join(', ')}`);
  }
}
