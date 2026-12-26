// 검색 시험용: 자료가 바뀌는 날을 흉내 낸다 (2026-12-26)
//   node scripts/search-lab/drift.mjs            모아 온 목록(뉴스·행사·지원사업·영상·논문)의 35%를 무작위로 빼고 7번 잰다
//   node scripts/search-lab/drift.mjs --show     조정용 문제 가운데 결과가 뒤집힌 것을 본다
//   --times <번>  --part <뺄 비율>
// 뉴스와 글은 매일 들고 난다. 오늘의 자료에서만 잘 맞는 검색이 아닌지 보려는 시험이다.
import path from 'node:path';
import { ROOT, loadDocs } from './load.mjs';
import { readQueries, resolveAll } from './labels.mjs';
import { makeEngine, score } from './measure.mjs';

const args = process.argv.slice(2);
const opt = (n, or) => (args.includes(n) ? Number(args[args.indexOf(n) + 1]) : or);
const times = opt('--times', 7);
const part = opt('--part', 0.35);
const COLLECTED = new Set(['news', 'event', 'gov', 'video', 'paper']);

// 다시 돌려도 같은 결과가 나오도록 정해진 순서의 무작위 수를 쓴다.
let seed = 7;
const random = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;

const sets = ['tune', 'tune2', 'tune3', 'tune-none', 'confirm', 'confirm2'];
const all = await loadDocs();
const first = new Map();
const flips = new Map();
console.log('1등 / 3등 안 / 없는 주제에 없다고 답함 (%)\n' + ['', '글 수', ...sets].join('\t'));
for (let k = 0; k <= times; k++) {
  const docs = k ? all.filter((d) => !COLLECTED.has(d.type) || random() > part) : all;
  const { engine } = await makeEngine(path.join(ROOT, 'src/search'), docs);
  const row = [k ? `빼 봄 ${k}` : '지금', docs.length];
  for (const set of sets) {
    const { rows, all: sum } = score(engine, resolveAll(readQueries(set), docs).queries);
    row.push([sum.일등, sum.삼등안, sum.없다고답함].map((x) => x ?? '-').join('/'));
    if (!set.startsWith('tune')) continue; // 확인용 문제는 점수만 본다
    for (const x of rows) {
      const now = x.ids.size ? (x.rank ? `${x.rank}위` : '못 찾음') + (x.good ? '' : ' 약함') : x.good ? '있다고 함' : '없다고 함';
      if (!k) first.set(set + x.q, now);
      else if (first.get(set + x.q) !== now) flips.set(x.q, [...(flips.get(x.q) ?? [first.get(set + x.q)]), now]);
    }
  }
  console.log(row.join('\t'));
}
if (args.includes('--show')) console.log('\n뒤집힌 문제(처음 → 바뀐 결과)\n' + [...flips].map(([q, v]) => `${q}: ${v.join(' → ')}`).join('\n'));
