// 검색 시험용: 문제 파일을 읽고 정답 표기를 실제 글 이름으로 바꾼다 (2026-12-25)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = path.dirname(fileURLToPath(import.meta.url));

export function readQueries(set) {
  const out = [];
  for (const line of fs.readFileSync(path.join(HERE, 'queries', `${set}.txt`), 'utf8').split(/\r?\n/)) {
    if (!line.trim() || line.startsWith('#')) continue;
    const p = line.split(' | ').map((s) => s.trim());
    if (p.length !== 4) throw new Error(`${set}: 칸 수가 맞지 않습니다 — ${line}`);
    out.push({ who: p[0], shape: p[1], q: p[2], accept: p[3] === '-' ? [] : p[3].split(/\s+;\s+/) });
  }
  return out;
}

/** 정답 표기 하나 → 글 이름 목록 */
export function resolveLabel(label, docs) {
  const m = label.match(/^([a-z]+)~(.+)$/);
  if (m) {
    const types = m[1] === 'news' ? ['news', 'event'] : [m[1]];
    const rx = new RegExp(m[2], 'i');
    return docs.filter((d) => types.includes(d.type) && rx.test(d.title)).map((d) => d.id);
  }
  const exact = docs.filter((d) => d.id === label);
  if (exact.length) return exact.map((d) => d.id);
  const [kind, ...rest] = label.split(':');
  const part = rest.join(':');
  return docs.filter((d) => d.id.startsWith(`${kind}:`) && d.id.includes(part)).map((d) => d.id);
}

export function resolveAll(queries, docs) {
  const missing = [];
  const wide = [];
  const out = queries.map((x) => {
    const ids = new Set();
    for (const l of x.accept) {
      const r = resolveLabel(l, docs);
      if (!r.length) missing.push(`${x.q} ← ${l}`);
      if (!l.includes('~') && r.length > 1) wide.push(`${x.q} ← ${l} = ${r.length}건`);
      r.forEach((id) => ids.add(id));
    }
    return { ...x, ids };
  });
  return { queries: out, missing, wide };
}
