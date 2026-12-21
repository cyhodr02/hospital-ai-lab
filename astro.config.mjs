// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { lastModifiedForPath } from './src/utils/git-lastmod.mjs';
import { localeSitemaps } from './src/utils/locale-sitemaps.mjs';
import { NOINDEX_EDITIONS, isNoindexEdition } from './src/utils/noindex-editions.mjs';
import { copyFile } from 'node:fs/promises';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// ─────────────────────────────────────────────────────────────────────────────
// 배포 주소(site / base) 설정
//
// 1) GitHub Pages 임시 주소(https://아이디.github.io/저장소명)로 운영하는 동안:
//    아무것도 수정할 필요가 없습니다. GitHub Actions가 저장소 이름을 읽어
//    site와 base를 자동으로 계산합니다. (로컬에서는 base가 '/'로 동작)
//
// 2) 나중에 커스텀 도메인을 연결하면:
//    아래 CUSTOM_DOMAIN 한 줄만 도메인으로 바꿔주세요. base는 자동으로 '/'가
//    되어 경로·CSS가 깨지지 않습니다.
//    예: const CUSTOM_DOMAIN = 'https://hospital-ai-lab.example.com';
// ─────────────────────────────────────────────────────────────────────────────
const CUSTOM_DOMAIN = 'https://hospital-ai-lab.com';

function resolveSiteAndBase() {
  if (CUSTOM_DOMAIN) {
    return { site: CUSTOM_DOMAIN, base: '/' };
  }

  // GitHub Actions 빌드 환경에서는 GITHUB_REPOSITORY가 "아이디/저장소명" 형태로 주어진다.
  const repoEnv = process.env.GITHUB_REPOSITORY;
  if (repoEnv) {
    const [owner, repo] = repoEnv.split('/');
    // Pages 호스트명은 소문자. base 경로는 저장소 이름 대소문자를 그대로 따른다.
    const host = `https://${owner.toLowerCase()}.github.io`;
    // "아이디.github.io" 저장소(사용자 페이지)는 하위 경로 없이 서비스된다.
    if (repo.toLowerCase() === `${owner.toLowerCase()}.github.io`) {
      return { site: host, base: '/' };
    }
    return { site: host, base: `/${repo}` };
  }

  // 로컬 개발·미리보기
  return { site: 'http://localhost:4321', base: '/' };
}

const { site, base } = resolveSiteAndBase();

// 사이트맵에서 뺄 페이지. 루트 사이트맵과 언어판별 사이트맵이 **같은 규칙**을
// 써야 둘이 서로 다른 말을 하지 않는다.
// 관리자·가입·로그인 페이지는 검색엔진 사이트맵에서 제외.
// ai-apps는 비공개 처리(2026-07-21 오너 지시) — 메뉴·홈에서 내리고
// 검색엔진에도 노출하지 않는다(페이지 자체는 직접 링크로 접근 가능).
const sitemapFilter = (page) =>
  !page.includes('/admin') &&
  !page.includes('/signup') &&
  !page.includes('/login') &&
  !page.includes('/unsubscribe') &&
  !page.includes('/ai-apps') &&
  // noindex 쪽은 사이트맵에서도 뺀다(2026-11-26): 회원 전용 강의노트, 자료 수집 전인 비급여 비교.
  !page.endsWith('/notes/') &&
  !page.endsWith('/portal/npay/') &&
  // 색인에서 뺀 언어판은 사이트맵에도 넣지 않는다(2026-12-02, src/utils/noindex-editions.mjs). noindex 페이지를 사이트맵에 두면 구글에 엇갈린 신호가 된다.
  !isNoindexEdition(page.startsWith('http') ? new URL(page).pathname : page);


export default defineConfig({
  site,
  base,
  // ── 다국어 (2026-07-31 일본어판, 2026-08-12 러시아어판 추가) ──
  // ⚠️ prefixDefaultLocale: false 가 핵심이다. 이게 true면 기존 한국어 URL이
  //    전부 /ko/ 아래로 밀려나 지금까지 쌓은 검색 자산이 통째로 날아간다.
  //    한국어는 루트(/about/)에 그대로 두고, 일본어는 /ja/, 러시아어는 /ru/,
  //    인도네시아어는 /id/, 대만어(정체자)는 /tw/, 영어(미국)는 /en/, 영어(인도)는 /in/, 영어(싱가포르)는 /sg/, 필리핀어는 /ph/, 영어(UAE)는 /ae/, 영어(아일랜드)는 /ie/, 프랑스어는 /fr/ 하위에 새로 만든다.
  i18n: {
    defaultLocale: 'ko',
    locales: ['ko', 'ja', 'ru', 'id', 'tw', 'en', 'in', 'sg', 'ph', 'ae', 'ie', 'fr'],
    routing: {
      prefixDefaultLocale: false,
      redirectToDefaultLocale: false,
    },
  },
  integrations: [
    sitemap({
      // public/ 에 든 정적 페이지(AI 심사실 6개 언어판)는 Astro 라우트가 아니라 사이트맵에 자동으로 안 들어간다(2026-11-06 발견).
      // 같은 주소를 언어판별 사이트맵에도 넣는다(src/utils/locale-sitemaps.mjs의 STATIC_PAGES).
      customPages: [
        `${site}/ai-judge/`,
        `${site}/ward-equipment-matching-proposal.html`,
        `${site}/ja/ward-equipment-matching-proposal.html`,
        `${site}/ru/ward-equipment-matching-proposal.html`,
        `${site}/id/ward-equipment-matching-proposal.html`,
        `${site}/tw/ward-equipment-matching-proposal.html`,
        `${site}/en/ward-equipment-matching-proposal.html`,
        `${site}/in/ward-equipment-matching-proposal.html`,
        `${site}/sg/ward-equipment-matching-proposal.html`,
        `${site}/ph/ward-equipment-matching-proposal.html`,
        `${site}/ae/ward-equipment-matching-proposal.html`,
        `${site}/ie/ward-equipment-matching-proposal.html`,
        `${site}/fr/ward-equipment-matching-proposal.html`,
        `${site}/burnout-recovery-proposal.html`,
        `${site}/ja/burnout-recovery-proposal.html`,
        `${site}/ru/burnout-recovery-proposal.html`,
        `${site}/id/burnout-recovery-proposal.html`,
        `${site}/tw/burnout-recovery-proposal.html`,
        `${site}/en/burnout-recovery-proposal.html`,
        `${site}/in/burnout-recovery-proposal.html`,
        `${site}/sg/burnout-recovery-proposal.html`,
        `${site}/ph/burnout-recovery-proposal.html`,
        `${site}/ae/burnout-recovery-proposal.html`,
        `${site}/ie/burnout-recovery-proposal.html`,
        `${site}/fr/burnout-recovery-proposal.html`,
        `${site}/ja/ai-judge/`,
        `${site}/ru/ai-judge/`,
        `${site}/id/ai-judge/`,
        `${site}/tw/ai-judge/`,
        `${site}/en/ai-judge/`,
        `${site}/in/ai-judge/`,
        `${site}/sg/ai-judge/`,
        `${site}/ph/ai-judge/`,
        `${site}/ae/ai-judge/`,
        `${site}/ie/ai-judge/`,
        `${site}/fr/ai-judge/`,
      ],
      // 페이지별 실제 수정일을 넣는다(src/utils/git-lastmod.mjs 참고).
      // 빌드 시각을 쓰면 뉴스 수집 배포마다 전 페이지가 "방금 수정됨"이 되어
      // 검색엔진이 lastmod 자체를 무시하게 된다.
      // 되짚을 원본 파일을 못 찾은 URL은 lastmod 없이 내보낸다 — 거짓 날짜보다 낫다.
      serialize(item) {
        let lastmod;
        try {
          lastmod = lastModifiedForPath(new URL(item.url).pathname, base);
        } catch {
          lastmod = undefined;
        }
        if (lastmod) item.lastmod = lastmod.toISOString();
        else delete item.lastmod;
        return item;
      },
      // ⚠️ i18n 옵션을 일부러 쓰지 않는다 (2026-09-06 제거).
      //
      // 이 옵션은 **경로가 대응되면 무조건 번역본으로 간주해** 사이트맵에
      // hreflang을 넣는다. 그런데 이 사이트에는 경로만 같고 내용은 전혀 다른
      // 페이지가 있다 — /events/(한국: 메디칼타임즈·병원신문)와
      // /tw/events/(대만: 中央社·衛生福利部)는 같은 글의 번역본이 아니라
      // 각 나라에서 따로 수집한 다른 목록이다. 뉴스·정부자원도 마찬가지다.
      // 그래서 레이아웃에 standalone prop을 두어 그런 페이지는 HTML에서
      // hreflang을 안 내보내게 했는데, 사이트맵은 그것을 모르고 계속
      // "서로의 번역본"이라고 선언하고 있었다(빌드 산출물 대조로 60건 확인).
      //
      // 사이트맵과 HTML이 서로 다른 말을 하면 구글은 둘 다 신뢰하지 않는다.
      // hreflang은 셋 중 하나(HTML link·사이트맵·HTTP 헤더)만 있으면 되고,
      // 이 사이트는 각 레이아웃이 페이지 사정을 알고 정확하게 내보내므로
      // **HTML 쪽만 남긴다.** 사이트맵에서 hreflang을 되살리려면 standalone
      // 페이지를 제외할 방법부터 만들어야 한다.
      // 관리자·가입·로그인 페이지는 검색엔진 사이트맵에서 제외.
      // ai-apps는 비공개 처리(2026-07-21 오너 지시) — 메뉴·홈에서 내리고
      // 검색엔진에도 노출하지 않는다(페이지 자체는 직접 링크로 접근 가능).
      filter: sitemapFilter,
    }),
    // 언어판별 사이트맵(/ja/sitemap-index.xml 등)을 함께 낸다.
    // 서치 콘솔에 URL 접두어 속성이 판별로 등록돼 있어서 필요하다 —
    // 자세한 사유는 src/utils/locale-sitemaps.mjs 머리말 참고.
    // ⚠️ 루트 사이트맵과 **같은** filter·lastmod 계산을 넘긴다.
    //    서로 다른 규칙을 쓰면 두 사이트맵이 다른 말을 하게 된다.
    localeSitemaps({
      site,
      base,
      filter: sitemapFilter,
      lastmodFor: lastModifiedForPath,
    }),
    // 색인에서 뺀 언어판의 모든 HTML에 noindex를 넣고 광고 코드를 걷어 낸다(2026-12-02, 애드센스 '가치가 별로 없는 콘텐츠' 대응; 목록은 src/utils/noindex-editions.mjs).
    // 레이아웃 9개와 따로 만든 정적 페이지(AI 심사실 등)를 한곳에서 빠짐없이 처리하려고 빌드가 끝난 HTML을 고친다. 멱등이다.
    {
      name: 'noindex-editions',
      hooks: {
        'astro:build:done': async ({ dir, logger }) => {
          const root = fileURLToPath(dir);
          const walk = (d) =>
            fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : e.name.endsWith('.html') ? [path.join(d, e.name)] : []));
          let n = 0;
          for (const loc of NOINDEX_EDITIONS) {
            const d = path.join(root, loc);
            if (!fs.existsSync(d)) continue;
            for (const f of walk(d)) {
              let h = fs.readFileSync(f, 'utf8');
              const o = h;
              const robots = /<meta[^>]*name=["']robots["'][^>]*>/i;
              if (robots.test(h)) h = h.replace(robots, '<meta name="robots" content="noindex, follow">');
              else h = h.replace(/<head\b([^>]*)>/i, '<head$1><meta name="robots" content="noindex, follow">');
              h = h.replace(/<script\b[^>]*pagead2\.googlesyndication\.com[^>]*><\/script>/gi, '');
              if (h !== o) {
                fs.writeFileSync(f, h);
                n++;
              }
            }
          }
          logger.info('noindex 주입: ' + n + '쪽 (' + NOINDEX_EDITIONS.join(', ') + ')');
        },
      },
    },
    // /sitemap.xml 별칭(2026-11-11): 사이트맵 본체는 /sitemap-index.xml이다(robots.txt·서치 콘솔 제출 주소).
    // /sitemap.xml 주소만 확인하는 점검 도구가 '없음'으로 판정하길래, 같은 내용을 한 벌 더 둔다.
    // ⚠️ 위 두 사이트맵 통합보다 **뒤에** 둔다(그래야 복사할 때 sitemap-index.xml이 이미 만들어져 있다).
    {
      name: 'sitemap-xml-alias',
      hooks: {
        'astro:build:done': async ({ dir, logger }) => {
          const from = fileURLToPath(new URL('sitemap-index.xml', dir));
          const to = fileURLToPath(new URL('sitemap.xml', dir));
          await copyFile(from, to);
          logger.info('sitemap.xml ← sitemap-index.xml 복사');
        },
      },
    },
  ],
});
