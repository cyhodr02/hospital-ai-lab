// 각 저장소 README의 앞부분(소개·기능)을 모아 readme.js를 만듭니다. 설명(description)이 짧은 저장소도 검색되게 하는 용도.
// 사용법: node scripts/fetch-readmes.mjs   (이미 받은 것은 scripts/readme-cache.json 에서 재사용, REFRESH=1 이면 전부 다시)
// raw.githubusercontent.com 을 쓰므로 GitHub API 한도(시간당 60회)에 걸리지 않습니다.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const CACHE = join(here, 'readme-cache.json');
const MAX = 1200; // 저장소당 남길 글자 수
const CONC = 8;

const src = readFileSync(join(root, 'data.js'), 'utf8');
const data = JSON.parse(src.slice(src.indexOf('{'), src.lastIndexOf('}') + 1));
const ids = [...data.items.map(i => i.id), ...data.auto.map(a => a[0])];
const cache = existsSync(CACHE) && !process.env.REFRESH ? JSON.parse(readFileSync(CACHE, 'utf8')) : {};

const NAMES = ['README.md', 'readme.md', 'Readme.md', 'README.MD', 'README.markdown', 'README.rst', 'README.txt', 'README'];
const EN_NAMES = ['README_EN.md', 'README.en.md', 'README-en.md', 'README_en.md', 'README.EN.md', 'docs/README_EN.md'];
const sleep = ms => new Promise(r => setTimeout(r, ms));

async function get(id, name) {
  for (let tryNo = 0; tryNo < 4; tryNo++) {
    try {
      const r = await fetch(`https://raw.githubusercontent.com/${id}/HEAD/${name}`);
      if (r.status === 404) return null;
      if (r.status === 429 || r.status >= 500) { await sleep(15000 * (tryNo + 1)); continue; }
      if (!r.ok) return null;
      return await r.text();
    } catch { await sleep(3000 * (tryNo + 1)); }
  }
  return null;
}

// 설치·라이선스 같은 절은 검색에 도움이 안 되고 엉뚱한 낱말만 늘려서 뺌
const SKIP_HEAD = /install|setup|set up|getting started|quick ?start|usage|requirement|prerequisite|build|develop|deploy|configur|license|contribut|citation|cite|acknowledg|thank|star history|contact|community|sponsor|support us|changelog|release|news|update|faq|roadmap|todo|benchmark|table of contents|目录|安装|快速|部署|配置|使用|许可|贡献|致谢|更新|日志|引用|交流|설치|사용법|라이선스|기여|감사/i;
const LANGS = /english|简体中文|繁體中文|繁体中文|中文|한국어|日本語|deutsch|español|français|русский|português|italiano|tiếng việt|العربية|türkçe/gi;
// 링크만 있는 줄(링크 글자 말고는 구분 기호뿐): 메뉴·목차라 'slides', 'slack' 같은 낱말이 주제와 상관없이 섞임
function linkOnly(line) {
  const l = line.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/<img[^>]*>/gi, ' ');
  const texts = [...l.matchAll(/\[([^\]]*)\]\([^)]*\)/g)].map(m => m[1]).concat([...l.matchAll(/<a\s[^>]*>([\s\S]*?)<\/a>/gi)].map(m => m[1]));
  if (!texts.length) return false;
  const other = l.replace(/\[[^\]]*\]\([^)]*\)/g, '').replace(/<a\s[^>]*>[\s\S]*?<\/a>/gi, '').replace(/<[^>]+>/g, '').replace(/[\s|·•,/:\-–—*_>#[\]()]+/g, '');
  if (other.length >= 15) return false;
  return texts.length >= 2 || texts[0].trim().split(/\s+/).length <= 3;
}
// 참조식 링크·배지: [![x][x-shield]][x-link] · ![x][ref] → 지움, [글자][ref] → 글자만 (캐시에 남은 옛 결과에도 적용)
const refLinks = t => t
  .replace(/\[!\[[^\]]*\]\[[^\]]*\]\]\[[^\]]*\]/g, ' ')
  .replace(/!\[[^\]]*\]\[[^\]]*\]/g, ' ')
  .replace(/\[([^\]]+)\]\[[^\]]*\]/g, '$1')
  .replace(/\s+/g, ' ').trim();
function clean(md) {
  md = md.replace(/<!--[\s\S]*?-->/g, ' ').replace(/```[\s\S]*?```/g, ' ').replace(/~~~[\s\S]*?~~~/g, ' ');
  const out = [];
  let skip = false;
  for (let line of md.split(/\r?\n/)) {
    const h = line.match(/^\s{0,3}#{1,6}\s+(.*)$/) || line.match(/^\s*<h[1-6][^>]*>(.*?)<\/h[1-6]>/i);
    if (h) { skip = SKIP_HEAD.test(h[1]); if (!skip) out.push(h[1] + '.'); continue; }
    if (skip) continue;
    if (/^\s*(\|?\s*:?-{3,}|={3,}|-{3,})/.test(line)) continue; // 표 구분선·밑줄
    if ((line.match(LANGS) || []).length >= 3) continue; // 'English | 简体中文 | 한국어' 같은 언어 전환 줄
    if (linkOnly(line)) continue; // 'Paper | Slides | Docs | Blog' 같은 링크 메뉴·목차 줄
    if (/^\s*\[[^\]]+\]:\s*\S+/.test(line)) continue; // [npm]: https://… 같은 링크 정의
    if (/^\s*([$>]|npm |pip |git |docker |curl |cd )/.test(line) && !/^\s*>\s*[^\s$]/.test(line)) continue; // 명령어
    out.push(line);
  }
  return refLinks(out.join('\n'))
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')            // 이미지·배지
    .replace(/\[!\[[^\]]*\]\([^)]*\)\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')           // 링크 → 글자만
    .replace(/\[!(note|tip|important|warning|caution)\]/gi, ' ').replace(/\[!?\[?[^\]]*\]\]?\(\s*\)/g, ' ')
    .replace(/<img[^>]*>/gi, ' ').replace(/<[^>]+>/g, ' ')
    .replace(/https?:\/\/\S+/g, ' ')
    .replace(/&[a-z]+;|&#\d+;/gi, ' ')
    .replace(/[*_`#>|]+/g, ' ')
    .replace(/:[a-z0-9_+-]+:/g, ' ')                   // :rocket: 같은 이모지 코드
    .replace(/\[!?\[[^\]]*\]\]\S*/g, ' ')                // [![npm]][npm] 같은 배지 찌꺼기
    .replace(/\s+/g, ' ')
    .trim();
}
// 언어 이름이 가까이 3개 이상 몰려 있으면 언어 전환 메뉴 → 통째로 뺌
function dropLangRuns(t) {
  const ms = [...t.matchAll(LANGS)].map(m => [m.index, m.index + m[0].length]);
  const cut = [];
  for (let i = 0; i < ms.length;) {
    let j = i;
    while (j + 1 < ms.length && ms[j + 1][0] - ms[j][1] <= 30) j++;
    if (j - i >= 2) cut.push([ms[i][0], ms[j][1]]);
    i = j + 1;
  }
  for (const [a, b] of cut.reverse()) t = t.slice(0, a) + ' ' + t.slice(b);
  return t.replace(/\s+/g, ' ');
}
const cjkShare = s => (s.match(/[一-鿿]/g) || []).length / Math.max(1, s.length);

async function one(id) {
  let text = '';
  for (const n of NAMES) { const t = await get(id, n); if (t) { text = clean(t); break; } }
  if (cjkShare(text) > 0.2) { // 중국어 README면 영어판도 붙여서 영어 키워드로 찾히게
    for (const n of EN_NAMES) { const t = await get(id, n); if (t) { text = `${clean(t).slice(0, MAX)} ${text}`; break; } }
  }
  return dropLangRuns(text.toLowerCase()).slice(0, MAX).trim();
}

const todo = ids.filter(id => !(id in cache)).slice(0, +process.env.LIMIT || Infinity);
console.log(`README 수집: 전체 ${ids.length}개 중 새로 받을 것 ${todo.length}개`);
let done = 0, i = 0;
const save = () => writeFileSync(CACHE, JSON.stringify(cache));
await Promise.all(Array.from({ length: CONC }, async () => {
  while (i < todo.length) {
    const id = todo[i++];
    cache[id] = await one(id);
    if (++done % 200 === 0) { save(); console.log(`  ${done}/${todo.length}`); }
  }
}));
save();

const out = {};
for (const id of ids) if (cache[id] && (cache[id] = refLinks(cache[id]))) out[id] = cache[id];
save();
writeFileSync(join(root, 'readme.js'), '// 자동 생성 파일 — node scripts/fetch-readmes.mjs 로 다시 만드세요. 검색 전용(화면에 표시하지 않음).\nwindow.PORTAL_README = ' + JSON.stringify(out) + ';\n');
console.log(`readme.js 생성: ${Object.keys(out).length}개 (README 없음 ${ids.length - Object.keys(out).length}개)`);
