// 페이지별 "실제 마지막 수정일"을 git에서 구한다. (2026-08-12 신설)
//
// 쓰는 곳이 둘이라 공용 모듈로 뒀다.
//   1) astro.config.mjs — 사이트맵의 lastmod
//   2) JaLayout.astro   — 일본어판 화면의 「更新日」 표시와 WebPage.dateModified
//
// 왜 필요한가: 예전에는 두 곳 모두 빌드 시각(`new Date()`)을 썼다. 이 사이트는
// 뉴스 자동 수집으로 하루에도 수십 번 배포되므로, 몇 달째 그대로인 페이지까지
// 매번 "오늘 수정됨"이 됐다. 화면에 보이는 날짜가 사실과 다르고(사실 검증 원칙
// 위반), 검색엔진은 lastmod가 실제와 어긋나는 사이트의 값을 아예 무시한다.
//
// ⚠️ .mjs인 이유: astro.config.mjs에서 import해야 하는데 그쪽은 TypeScript를
//    거치지 않는다. .ts로 바꾸지 말 것.
import { execSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path/posix';

// 동적 라우트(`[no].astro` 등)는 URL에서 파일명을 유추할 수 없다. 또 목록
// 페이지는 자기 .astro가 아니라 **나열하는 대상**이 바뀔 때 내용이 달라진다
// (글이 한 편 늘면 /blog/ 화면도 바뀐다). git log는 폴더 경로에도 동작한다.
const DYNAMIC_ROUTE_SOURCES = [
  { pattern: /^\/tips\/\d+$/, file: 'src/data/tips.ts' },
  { pattern: /^\/forms(\/[^/]+)?$/, file: 'src/data/forms.json' },
  { pattern: /^\/blog$/, file: 'src/content/blog' },
  { pattern: /^\/blog\/category(\/[^/]+)?$/, file: 'src/content/blog' },
];

// 언어판 접두어. ⚠️ 새 언어판을 만들면 여기에 반드시 더한다 — 빠지면 그 판의 글이 사이트맵에서
// lastmod 없이 나가고, 화면의 '업데이트' 날짜가 빌드 시각(거짓)이 된다(2026-11-26: sg·ph·ae·ie·fr 누락 발견).
const LOCALES = 'ja|ru|id|tw|en|in|sg|ph|ae|ie|fr';

const cache = new Map();

/** 파일·폴더의 마지막 커밋 시각(Date). 추적되지 않거나 git이 없으면 undefined. */
export function gitLastModified(file) {
  if (cache.has(file)) return cache.get(file);
  let result;
  try {
    const out = execSync(`git log -1 --format=%cI -- "${file}"`, {
      stdio: ['ignore', 'pipe', 'ignore'],
    })
      .toString()
      .trim();
    result = out ? new Date(out) : undefined;
  } catch {
    // git이 없는 빌드 환경이거나 아직 커밋되지 않은 파일.
    // 거짓 날짜를 채우느니 undefined를 돌려주고 호출부가 판단하게 한다.
    result = undefined;
  }
  cache.set(file, result);
  return result;
}

/** 사이트 내부 경로를 저장소 안의 원본 파일로 되짚는다. 못 찾으면 undefined. */
export function sourceFileForPath(pathname, base = '/') {
  let path = pathname;
  if (base && base !== '/' && path.startsWith(base)) path = path.slice(base.length);
  path = `/${path.replace(/^\/+|\/+$/g, '')}`;

  const blogMatch = path.match(/^\/blog\/([^/]+)$/);
  if (blogMatch) {
    const md = `src/content/blog/${blogMatch[1]}.md`;
    if (existsSync(md)) return md;
  }

  // 언어판 글: /ja/blog/<slug> → src/content/blog-ja/<slug>.md (ko는 위에서 처리).
  const locBlog = path.match(new RegExp(`^/(${LOCALES})/blog/([^/]+)$`));
  if (locBlog && locBlog[2] !== 'category') {
    const md = `src/content/blog-${locBlog[1]}/${locBlog[2]}.md`;
    if (existsSync(md)) return md;
  }
  const locBlogList = path.match(new RegExp(`^/(${LOCALES})/blog(/category(/[^/]+)?)?$`));
  if (locBlogList) return `src/content/blog-${locBlogList[1]}`;

  // 연재 시리즈(목록·상세)는 시리즈 정의가 바뀔 때, 실무 점검표 상세는 점검표 데이터가 바뀔 때 달라진다.
  if (/^\/series(\/[^/]+)?$/.test(path)) return 'src/data/series.ts';
  if (new RegExp(`^/(${LOCALES})/series(/[^/]+)?$`).test(path)) return 'src/data/series-locales.ts';
  if (/^\/checklist\/[^/]+$/.test(path)) return 'src/data/checklists.ts';

  // 생성되는 AI 심사실 페이지(public/**/ai-judge/index.html)
  const judge = path.match(new RegExp(`^(/(${LOCALES}))?/ai-judge$`));
  if (judge) return `public${judge[1] || ''}/ai-judge/index.html`;

  // public/에 둔 정적 페이지
  if (path === '/ai-tools') return 'public/ai-tools';
  if (path === '/burnout-recovery-proposal.html') return 'public/burnout-recovery-proposal.html';
  const proposalLang = path.match(new RegExp(`^/(${LOCALES})/burnout-recovery-proposal\\.html$`));
  if (proposalLang) return `src/data/proposals/i18n/${proposalLang[1] === 'in' || proposalLang[1] === 'sg' || proposalLang[1] === 'ae' || proposalLang[1] === 'ie' ? 'en' : proposalLang[1]}.ts`;

  const dynamic = DYNAMIC_ROUTE_SOURCES.find((r) => r.pattern.test(path));
  if (dynamic) return dynamic.file;

  if (path === '/') return 'src/pages/index.astro';

  return [`src/pages${path}.astro`, `src/pages${path}/index.astro`].find((c) =>
    existsSync(c)
  );
}

// 목록·홈·자동 수집 페이지는 .astro가 그대로여도 **그 페이지가 읽는 자료**가 바뀌면 내용이 달라진다.
// 페이지 소스에서 data/ 가져오기와 getCollection('blog…')를 읽어 원본 목록에 더한다.
function dependencies(file) {
  if (!file.endsWith('.astro')) return [file];
  let src = '';
  try {
    src = readFileSync(file, 'utf8');
  } catch {
    return [file];
  }
  const out = [file];
  for (const m of src.matchAll(/from\s+['"]((?:\.\.\/)+data\/[^'"]+)['"]/g)) {
    const target = join(dirname(file), m[1]);
    const found = [target, `${target}.ts`, `${target}.json`, `${target}/index.ts`].find(
      (c) => /\.(ts|json)$/.test(c) && existsSync(c)
    );
    // 메뉴·시리즈 정의처럼 본문이 아닌 공통 자료는 날짜 판단에서 뺀다.
    if (found && !/site-nav|series/.test(found)) out.push(found);
  }
  for (const m of src.matchAll(/getCollection\(\s*['"]blog([A-Za-z]*)['"]/g)) {
    out.push(m[1] ? `src/content/blog-${m[1].toLowerCase()}` : 'src/content/blog');
  }
  // 의료 기술·논문 페이지는 공용 컴포넌트가 언어판별 JSON을 읽는다.
  const research = file.match(new RegExp(`^src/pages/(?:(${LOCALES})/)?research[.]astro$`));
  if (research) out.push(`src/data/research/${research[1] || 'ko'}.json`);
  return out;
}

/** 경로에 대응하는 실제 수정일(Date). 알 수 없으면 undefined. */
export function lastModifiedForPath(pathname, base = '/') {
  const file = sourceFileForPath(pathname, base);
  if (!file) return undefined;
  const dates = dependencies(file)
    .map((f) => gitLastModified(f))
    .filter(Boolean);
  return dates.length ? new Date(Math.max(...dates.map(Number))) : undefined;
}
