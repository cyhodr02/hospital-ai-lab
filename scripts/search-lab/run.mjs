// 검색 시험용: 시험 문제를 돌려 점수를 낸다 (2026-12-25)
//   node scripts/search-lab/run.mjs tune --show        틀린 문제를 하나씩 본다(조정용에만 쓴다)
//   node scripts/search-lab/run.mjs confirm            점수만 본다
//   묶음: tune tune2 tune3 tune-none auto-tune | confirm confirm2 auto-confirm | final final2 auto-final
//   (이름만: 손으로 만든 문제, 2·3: 에둘러 묻는 어려운 문제, none: 사이트에 없는 주제, auto: 제목에서 자동으로 만든 변형)
//   --engine <폴더>   다른 버전의 엔진으로 잰다(그 폴더에 engine.ts, ko.ts 등이 있어야 한다)
//   --log <메모>      점수를 scores.jsonl에 한 줄 남긴다
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT, loadDocs } from './load.mjs';
import { readQueries, resolveAll } from './labels.mjs';
import { autoQueries } from './auto.mjs';
import { makeEngine, score, table } from './measure.mjs';

const args = process.argv.slice(2);
const opt = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : undefined);
const sets = args.filter((a) => /^(auto-)?(tune|confirm|final)$|^(tune|confirm|final)2$|^tune3$|^tune-none$/.test(a));
const dir = path.resolve(opt('--engine') ?? path.join(ROOT, 'src/search'));
if (args.includes('--show') && sets.some((s) => !s.includes('tune'))) throw new Error('확인용 문제는 하나씩 보지 않습니다. 점수만 봅니다.');

const docs = await loadDocs(dir);
const { engine, build, sizes } = await makeEngine(dir, docs);
for (const set of sets.length ? sets : ['tune']) {
  const { queries, missing } = set.startsWith('auto-') ? { queries: autoQueries(docs, set.slice(5)), missing: [] } : resolveAll(readQueries(set), docs);
  if (missing.length) console.log('정답을 못 찾은 표기:', missing.length);
  const r = score(engine, queries);
  console.log(`\n== ${set} (${queries.length}문제) · 엔진 ${path.relative(ROOT, dir) || dir}`);
  console.log(table(r));
  if (args.includes('--by')) console.log(table(r, 'shape') + '\n' + table(r, 'who'));
  if (args.includes('--show')) {
    const only = opt('--shape');
    const bad = r.rows.filter((x) => (x.ids.size ? x.rank !== 1 || !x.good : x.good || (args.includes('--weak') && x.n)) && (!only || x.shape === only));
    for (const x of bad.slice(0, Number(opt('--max') ?? 200))) {
      console.log(`\n${x.ids.size ? (x.rank ? `${x.rank}위` : '없음') : '없는주제'}${x.good ? '' : ' (약함)'} | ${x.who}/${x.shape} | ${x.q}${x.note ? `  → ${x.note}` : ''}  [${set.startsWith('auto-') ? `${x.ids.size}건: ${docs.find((d) => d.id === x.accept[0]).title.slice(0, 50)}` : x.accept.join(' ; ')}]`);
      x.top.slice(0, set.startsWith('auto-') ? 2 : x.ids.size ? 5 : 3).forEach((h, i) => console.log(`   ${i + 1}. ${h.score.toFixed(2)} ${h.cover.toFixed(2)} ${x.ids.has(h.doc.id) ? '◎' : ' '} [${h.doc.type}] ${h.doc.title.slice(0, 64)}`));
    }
  }
  if (opt('--log')) {
    const { rows, ...sum } = r;
    fs.appendFileSync(path.join(ROOT, 'scripts/search-lab/scores.jsonl'), JSON.stringify({ when: new Date().toISOString().slice(0, 16), note: opt('--log'), set, ...sum.all, build, sizes }) + '\n');
  }
}
console.log(`\n색인 만들기 ${build}ms · 파일 크기(압축) ${Object.entries(sizes).map(([k, v]) => `${k} ${(v / 1024).toFixed(0)}KB`).join(', ')}`);
