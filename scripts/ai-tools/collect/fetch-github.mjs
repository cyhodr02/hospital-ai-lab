// GitHub API로 저장소 메타데이터(별, 생성일, 최근 업데이트, 라이선스 등)를 수집합니다.
// 사용법: node scripts/fetch-github.mjs   (선택: GITHUB_TOKEN 환경변수로 한도 상향)
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const repos = readFileSync(join(here, 'repos.txt'), 'utf8').split(/\r?\n/).map(s => s.trim()).filter(Boolean);
const headers = { 'Accept': 'application/vnd.github+json', 'User-Agent': 'ai-repo-portal' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
const sleep = ms => new Promise(r => setTimeout(r, ms));

const pick = r => ({
  full_name: r.full_name, description: r.description, stars: r.stargazers_count, forks: r.forks_count,
  created_at: r.created_at, pushed_at: r.pushed_at, license: r.license?.spdx_id ?? null,
  language: r.language, topics: r.topics ?? [], homepage: r.homepage || null, archived: r.archived,
  open_issues: r.open_issues_count, avatar: r.owner?.avatar_url,
});

const out = {};
const BATCH = 6;
for (let i = 0; i < repos.length; i += BATCH) {
  const batch = repos.slice(i, i + BATCH);
  const q = batch.map(r => `repo:${r}`).join(' ');
  const res = await fetch(`https://api.github.com/search/repositories?per_page=100&q=${encodeURIComponent(q)}`, { headers });
  if (res.status === 403 || res.status === 429) { console.log('rate limited, waiting 60s'); await sleep(61000); i -= BATCH; continue; }
  const json = await res.json();
  for (const r of json.items ?? []) {
    const key = batch.find(b => b.toLowerCase() === r.full_name.toLowerCase());
    if (key) out[key] = pick(r);
  }
  console.log(`${Math.min(i + BATCH, repos.length)}/${repos.length}`);
  await sleep(process.env.GITHUB_TOKEN ? 2200 : 6500);
}
// 검색에서 빠진 저장소(이름 변경 등)는 개별 조회 — /repos 는 리다이렉트를 따라갑니다.
for (const r of repos.filter(r => !out[r])) {
  const res = await fetch(`https://api.github.com/repos/${r}`, { headers });
  if (res.ok) { out[r] = pick(await res.json()); console.log(`direct: ${r} -> ${out[r].full_name}`); }
  else console.log(`MISSING: ${r} (${res.status})`);
}
writeFileSync(join(here, 'github-raw.json'), JSON.stringify({ fetched_at: new Date().toISOString(), repos: out }, null, 1));
console.log('saved', Object.keys(out).length);
