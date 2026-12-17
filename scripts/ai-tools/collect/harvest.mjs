// AI 관련 토픽별로 GitHub 저장소를 대량 수집합니다 → scripts/harvest-raw.json
// 사용법: node scripts/harvest.mjs   (GITHUB_TOKEN 설정 시 3배 빠름)
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const MIN_STARS = +process.env.MIN_STARS || 300;
// [검색식, 최대 페이지(100개씩)]
const QUERIES = [
  ['topic:ai-agent', 5], ['topic:ai-agents', 3], ['topic:agents', 2], ['topic:autonomous-agents', 2], ['topic:agentic-ai', 2],
  ['topic:multi-agent', 1], ['topic:llm', 6], ['topic:large-language-models', 3], ['topic:llms', 2],
  ['topic:mcp', 3], ['topic:mcp-server', 3], ['topic:model-context-protocol', 3],
  ['topic:claude-code', 3], ['topic:claude', 2], ['topic:anthropic', 1], ['topic:claude-skills', 2], ['topic:agent-skills', 2],
  ['topic:codex', 1], ['topic:coding-agent', 2], ['topic:ai-coding', 1], ['topic:vibe-coding', 1], ['topic:copilot', 1], ['topic:cursor', 1],
  ['topic:rag', 3], ['topic:retrieval-augmented-generation', 1], ['topic:vector-database', 1], ['topic:langchain', 2], ['topic:llmops', 1],
  ['topic:generative-ai', 3], ['topic:chatgpt', 3], ['topic:openai', 3], ['topic:gemini', 1], ['topic:deepseek', 1], ['topic:chatbot', 2],
  ['topic:ollama', 2], ['topic:local-llm', 1], ['topic:llm-inference', 1], ['topic:llama', 2], ['topic:fine-tuning', 1],
  ['topic:stable-diffusion', 2], ['topic:diffusion-models', 1], ['topic:text-to-image', 1], ['topic:video-generation', 1],
  ['topic:text-to-speech', 1], ['topic:tts', 1], ['topic:speech-recognition', 1], ['topic:whisper', 1], ['topic:voice-cloning', 1],
  ['topic:computer-use', 1], ['topic:browser-automation', 1], ['topic:prompt-engineering', 1], ['topic:ai-tools', 1],
  ['topic:workflow-automation', 1], ['topic:ocr', 1], ['topic:web-scraping', 1],
];
const headers = { Accept: 'application/vnd.github+json', 'User-Agent': 'ai-repo-portal' };
if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
const gap = process.env.GITHUB_TOKEN ? 2100 : 6200;
const sleep = ms => new Promise(r => setTimeout(r, ms));

const repos = {};
let req = 0;
for (const [q, pages] of QUERIES) {
  for (let page = 1; page <= pages; page++) {
    const url = `https://api.github.com/search/repositories?q=${encodeURIComponent(`${q} stars:>=${MIN_STARS} archived:false`)}&sort=stars&order=desc&per_page=100&page=${page}`;
    const res = await fetch(url, { headers });
    req++;
    if (res.status === 403 || res.status === 429) {
      const reset = +res.headers.get('x-ratelimit-reset');
      const wait = Math.max(5, (reset ? reset * 1000 - Date.now() : 60000) / 1000 + 2);
      console.log(`한도 도달, ${Math.round(wait)}초 대기`); await sleep(wait * 1000); page--; continue;
    }
    if (!res.ok) { console.log('오류', res.status, q); break; }
    const json = await res.json();
    for (const r of json.items) {
      repos[r.full_name] ??= {
        full_name: r.full_name, description: r.description, stars: r.stargazers_count, forks: r.forks_count,
        created_at: r.created_at, pushed_at: r.pushed_at, license: r.license?.spdx_id ?? null, language: r.language,
        topics: (r.topics || []).slice(0, 14), homepage: r.homepage || null, archived: r.archived, open_issues: r.open_issues_count,
      };
    }
    console.log(`${q} p${page}: ${json.items.length}개 (누적 ${Object.keys(repos).length})`);
    if (json.items.length < 100) { await sleep(gap); break; }
    await sleep(gap);
  }
}
writeFileSync(join(here, 'harvest-raw.json'), JSON.stringify({ fetched_at: new Date().toISOString(), min_stars: MIN_STARS, repos }));
console.log(`완료: 요청 ${req}회, 저장소 ${Object.keys(repos).length}개`);
