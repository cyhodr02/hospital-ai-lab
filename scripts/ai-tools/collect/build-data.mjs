// catalog.mjs(큐레이션 한국어 설명) + github-raw.json + harvest-raw.json(자동 수집) → data.js
// 사용법: npm run update-data
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CATALOG, CATEGORIES, GOALS } from './catalog.mjs';
import { classify } from './classify.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const raw = JSON.parse(readFileSync(join(here, 'github-raw.json'), 'utf8'));
const items = [];
for (const e of CATALOG) {
  const g = raw.repos[e.r];
  if (!g) { console.warn('GitHub 데이터 없음, 건너뜀:', e.r); continue; }
  items.push({
    id: g.full_name, name: e.n, cat: e.c, summary: e.s, features: e.f, tags: e.t ?? [], platforms: e.p ?? [],
    install: e.i ?? null, difficulty: e.d ?? 2, requires: e.req ?? [], goals: e.g ?? [], audience: e.w ?? [],
    description: g.description ?? '', stars: g.stars, forks: g.forks, created: g.created_at, pushed: g.pushed_at,
    license: g.license, language: g.language, topics: g.topics, homepage: g.homepage, archived: g.archived,
    issues: g.open_issues,
  });
}

// 자동 수집분: 큐레이션과 겹치지 않는 저장소만, 짧은 배열 형식으로 저장
const seen = new Set(items.map(it => it.id.toLowerCase()));
const auto = [];
let harvestedAt = null;
const hp = join(here, 'harvest-raw.json');
if (existsSync(hp)) {
  const h = JSON.parse(readFileSync(hp, 'utf8'));
  harvestedAt = h.fetched_at;
  const catCount = {};
  for (const r of Object.values(h.repos)) {
    if (seen.has(r.full_name.toLowerCase())) continue;
    const c = classify(r);
    catCount[c.cat] = (catCount[c.cat] || 0) + 1;
    // [id, 분류, 설명, 별, 포크, 생성일, 업데이트, 라이선스, 언어, 토픽, 홈페이지, 이슈, 목적, 호환]
    auto.push([r.full_name, c.cat, r.description || '', r.stars, r.forks, r.created_at.slice(0, 10), r.pushed_at.slice(0, 10),
      r.license, r.language, r.topics, r.homepage, r.open_issues, c.goals, c.platforms]);
  }
  auto.sort((a, b) => b[3] - a[3]);
  console.log('자동 분류:', catCount);
}
const out = { generated: raw.fetched_at, harvested: harvestedAt, categories: CATEGORIES, goals: GOALS, items, auto };
writeFileSync(join(here, '..', 'data.js'), '// 자동 생성 파일 — npm run update-data 로 다시 만드세요.\nwindow.PORTAL_DATA = ' + JSON.stringify(out) + ';\n');
console.log(`data.js 생성: 큐레이션 ${items.length}개 + 자동 수집 ${auto.length}개`);
