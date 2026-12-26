// 검색 시험용: 전체 빌드 없이 원본 파일에서 색인에 들어갈 글 목록을 만든다 (2026-12-25)
// 실제 빌드(src/pages/search/[shard].json.ts)와 같은 collectDocs()를 쓴다. 다른 점은 글을
// astro:content 대신 마크다운 파일에서 바로 읽는다는 것뿐이다.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const mod = (p) => import(pathToFileURL(path.join(ROOT, p)).href);
const json = (p) => JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8'));

/** 글 파일 앞머리에서 필요한 값만 읽는다. */
function readPosts(dir) {
  const out = [];
  for (const f of fs.readdirSync(path.join(ROOT, dir)).filter((f) => /\.mdx?$/.test(f)).sort()) {
    const raw = fs.readFileSync(path.join(ROOT, dir, f), 'utf8').replace(/\r\n/g, '\n');
    const m = raw.match(/^---\n([\s\S]*?)\n---\n?/);
    if (!m) continue;
    const get = (k) => {
      const v = m[1].match(new RegExp(`^${k}:\\s*(.*)$`, 'm'))?.[1]?.trim() ?? '';
      if (/^".*"$/.test(v)) return JSON.parse(v);
      if (/^'.*'$/.test(v)) return v.slice(1, -1).replace(/''/g, "'");
      return v;
    };
    out.push({
      id: f.replace(/\.mdx?$/, ''),
      title: get('title'),
      description: get('description'),
      date: get('pubDate').slice(0, 10),
      category: get('category'),
      draft: get('draft') === 'true',
      body: raw.slice(m[0].length),
    });
  }
  return out;
}

export async function loadInput() {
  const [tips, faq, homeFaq, portal, glossary, guide, checklist, checklists, series, nav, proposals] = await Promise.all(
    ['tips', 'faq', 'home-faq', 'portal-faq', 'glossary', 'guide', 'checklist', 'checklists', 'series', 'site-nav', 'proposal-list'].map((n) =>
      mod(`src/data/${n}.ts`)
    )
  );
  const all = readPosts('src/content/blog');
  return {
    drafts: all.filter((p) => p.draft),
    input: {
      posts: all.filter((p) => !p.draft),
      tips: tips.tips,
      faq: faq.faqItems,
      homeFaq: homeFaq.homeFaq,
      portalFaq: Object.values(portal.PORTAL_PAGES),
      glossary: glossary.glossaryTerms,
      guide: { hero: guide.guideHero, steps: guide.guideSteps },
      checklist: { intro: checklist.checklistIntro, sections: checklist.checklistSections },
      practicalChecklists: checklists.practicalChecklists,
      forms: json('src/data/forms.json').forms,
      series: series.series,
      nav: nav.siteNavFlat,
      proposals: proposals.proposals,
      news: json('src/data/news.json').items,
      events: json('src/data/events.json').items,
      gov: json('src/data/gov-programs.json').items,
      press: json('src/data/press.json').items,
      videos: json('src/data/recommended-videos.json'),
      research: json('src/data/research/ko.json').sections,
      benefit: json('src/data/portal/benefit.json').items,
    },
  };
}

/** dir: 다른 버전의 엔진 폴더. 그 폴더에 collect.ts가 있으면 글을 모으는 방법도 그 버전의 것을 쓴다. */
export async function loadDocs(dir = path.join(ROOT, 'src/search')) {
  const own = path.join(dir, 'collect.ts');
  const { collectDocs } = fs.existsSync(own) ? await import(pathToFileURL(own).href) : await mod('src/search/collect.ts');
  const { input } = await loadInput();
  return collectDocs(input);
}
