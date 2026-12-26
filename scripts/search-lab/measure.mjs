// 검색 시험용: 엔진 만들기와 점수 계산 (2026-12-25)
import path from 'node:path';
import zlib from 'node:zlib';
import { pathToFileURL } from 'node:url';

const mod = (dir, f) => import(pathToFileURL(path.join(dir, f)).href);

/** 실제 화면과 같은 순서(제목·요약 → 모아 온 목록 → 본문)로 색인을 만든다. */
export async function makeEngine(dir, docs, params) {
  const { SearchEngine, DEFAULTS } = await mod(dir, 'engine.ts');
  const { ko } = await mod(dir, 'ko.ts');
  const { toShards, fromRows } = await mod(dir, 'shards.ts');
  const shards = JSON.parse(JSON.stringify(toShards(docs, 'lab')));
  const sizes = Object.fromEntries(Object.entries(shards).map(([k, s]) => [k, zlib.gzipSync(JSON.stringify(s), { level: 9 }).length]));
  const make = () => {
    const engine = new SearchEngine(ko, { ...DEFAULTS, ...params });
    engine.add(fromRows(shards.core.rows));
    engine.add(fromRows(shards.feeds.rows));
    for (const [id, body] of shards.body.rows) engine.addBody(id, body);
    engine.vocab.find('검색'); // 찾기용 글자줄까지 만들어 둔다
    return engine;
  };
  make();
  const t = performance.now();
  const engine = make();
  return { engine, build: Math.round(performance.now() - t), sizes, shards };
}

const NOW = Date.parse('2026-12-25T00:00:00Z');

export function score(engine, queries, cold = true) {
  const rows = [];
  for (const q of queries) {
    if (q.accept?.length && !q.ids.size) continue; // 모아 온 목록에서 사라진 정답
    if (cold) engine.vocab.forget();
    const t = performance.now();
    const r = engine.search(q.q, NOW);
    const ms = performance.now() - t;
    const at = r.hits.findIndex((h) => q.ids.has(h.doc.id));
    const note = [r.retyped && `자판 ${r.retyped.to}`, ...(r.fixed ?? []).map((f) => `오타 ${f.from}→${f.to}`)].filter(Boolean).join(', ');
    rows.push({ ...q, rank: at < 0 ? 0 : at + 1, n: r.hits.length, good: r.good, ms, note, top: r.hits.slice(0, 5) });
  }
  const sum = (list) => {
    const a = list.filter((x) => x.ids.size);
    const b = list.filter((x) => !x.ids.size);
    const pct = (n, d) => (d ? Math.round((1000 * n) / d) / 10 : null);
    const ms = list.map((x) => x.ms).sort((x, y) => x - y);
    return {
      문제: a.length,
      일등: pct(a.filter((x) => x.rank === 1).length, a.length),
      삼등안: pct(a.filter((x) => x.rank && x.rank <= 3).length, a.length),
      평균점: a.length ? Math.round((1000 * a.reduce((s, x) => s + (x.rank && x.rank <= 10 ? 1 / x.rank : 0), 0)) / a.length) / 1000 : null,
      결과없음: pct(a.filter((x) => !x.n).length, a.length),
      약하다고함: pct(a.filter((x) => !x.good).length, a.length),
      없는주제: b.length,
      없다고답함: pct(b.filter((x) => !x.good).length, b.length),
      보통ms: Math.round(10 * (ms[Math.floor(ms.length / 2)] ?? 0)) / 10,
      느린ms: Math.round(10 * (ms[Math.floor(ms.length * 0.95)] ?? 0)) / 10,
    };
  };
  const group = (key) => {
    const out = {};
    for (const x of rows) (out[x[key]] ??= []).push(x);
    return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, sum(v)]));
  };
  return { rows, all: sum(rows), shape: group('shape'), who: group('who') };
}

export function table(r, key) {
  const src = key ? r[key] : { 전체: r.all };
  const cols = ['문제', '일등', '삼등안', '평균점', '결과없음', '약하다고함', '없는주제', '없다고답함', '보통ms', '느린ms'];
  const out = [['', ...cols].join('\t')];
  for (const [k, v] of Object.entries(src)) out.push([k, ...cols.map((c) => v[c] ?? '-')].join('\t'));
  return out.join('\n');
}
