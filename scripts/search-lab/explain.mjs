// 검색 시험용: 검색어 하나가 왜 그런 순서로 나왔는지 풀어 보여 준다 (조정할 때만)
//   node scripts/search-lab/explain.mjs "검색어" "검색어 => 정답 표기;정답 표기" …
import path from 'node:path';
import { ROOT, loadDocs } from './load.mjs';
import { resolveLabel } from './labels.mjs';
import { makeEngine } from './measure.mjs';

const docs = await loadDocs();
const { engine } = await makeEngine(path.join(ROOT, 'src/search'), docs);
for (const arg of process.argv.slice(2)) {
  const [q, labels = ''] = arg.split('=>').map((s) => s.trim());
  const r = engine.search(q, Date.parse('2026-12-25T00:00:00Z'));
  const a = engine.pack.analyze(q, engine.vocab);
  const ev = a.concepts.map((c) => engine.evaluate(c));
  console.log(`\n■ ${q}  ${r.good ? '맞음' : '약함'} ${r.retyped ? '자판→' + r.retyped.to : ''} ${r.fixed.map((f) => `${f.from}→${f.to}`).join(' ')}`);
  for (const e of ev) {
    const senses = e.c.senses.map((s) => `${s.label}${s.w < 1 ? `·${s.w.toFixed(2)}` : ''}(${engine.express(s).df})`);
    console.log(`   · ${e.c.label} 무게${e.c.w.toFixed(2)} 드묾${e.idf.toFixed(1)}${e.c.types ? ' [' + e.c.types + ']' : ''}${e.c.fixed ? ' 오타' : ''} ${senses.join(' ')}`);
  }
  const want = new Set(labels.split(';').filter(Boolean).flatMap((l) => resolveLabel(l.trim(), docs)));
  const each = (i) => ev.map((e) => `${e.c.label}:${e.best[i].toFixed(2)}/${e.gain[i].toFixed(2)}`).join(' ');
  const list = r.hits.map((h, i) => [i + 1, h]);
  for (const [rank, h] of [...list.slice(0, 4), ...list.slice(4).filter(([, h]) => want.has(h.doc.id)).slice(0, 2)]) {
    console.log(`   ${rank}. ${h.score.toFixed(2)} c${h.cover.toFixed(2)} ${want.has(h.doc.id) ? '◎' : ' '}[${h.doc.type}] ${h.doc.title.slice(0, 48)}  | ${each(engine.at.get(h.doc.id))}`);
  }
  for (const id of want) if (!r.hits.some((h) => h.doc.id === id)) console.log(`   없음 ◎ ${docs.find((d) => d.id === id).title.slice(0, 48)}  | ${each(engine.at.get(id))}`);
}
