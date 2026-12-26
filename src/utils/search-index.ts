// 메인 화면 검색의 색인을 빌드할 때 만든다 (2026-12-25)
//
// 화면이 쓰는 데이터를 그대로 모아 src/search/collect.ts에 넘긴다. 글·뉴스가 올라와 사이트가 다시
// 빌드되면 색인도 함께 새로 만들어지므로, 사람이 따로 할 일은 없다.
// 시험 도구(scripts/search-lab/load.mjs)도 같은 collectDocs()를 쓴다. 여기에 자료를 더하면 그쪽도 함께 고친다.
import { createHash } from 'node:crypto';
import { getCollection } from 'astro:content';
import { collectDocs } from '../search/collect';
import { toShards, type Shard, type ShardName } from '../search/shards';
import { getResolvedSeries } from './series';
import { tips } from '../data/tips';
import { faqItems } from '../data/faq';
import { homeFaq } from '../data/home-faq';
import { PORTAL_PAGES } from '../data/portal-faq';
import { glossaryTerms } from '../data/glossary';
import { guideHero, guideSteps } from '../data/guide';
import { checklistIntro, checklistSections } from '../data/checklist';
import { practicalChecklists } from '../data/checklists';
import { forms } from './forms';
import { siteNavFlat } from '../data/site-nav';
import { proposals } from '../data/proposal-list';
import news from '../data/news.json';
import events from '../data/events.json';
import gov from '../data/gov-programs.json';
import press from '../data/press.json';
import videos from '../data/recommended-videos.json';
import research from '../data/research/ko.json';
import benefit from '../data/portal/benefit.json';

async function make(): Promise<{ v: string; shards: Record<ShardName, Shard> }> {
  const posts = (await getCollection('blog', ({ data }) => !data.draft)).sort((a, b) => (a.id < b.id ? -1 : 1));
  const docs = collectDocs({
    posts: posts.map((p) => ({
      id: p.id,
      title: p.data.title,
      description: p.data.description,
      date: p.data.pubDate.toISOString().slice(0, 10),
      category: p.data.category,
      body: p.body ?? '',
    })),
    tips,
    faq: faqItems,
    homeFaq,
    portalFaq: Object.values(PORTAL_PAGES),
    glossary: glossaryTerms,
    guide: { hero: guideHero, steps: guideSteps },
    checklist: { intro: checklistIntro, sections: checklistSections },
    practicalChecklists,
    forms,
    series: await getResolvedSeries('ko'),
    nav: siteNavFlat,
    proposals,
    news: news.items,
    events: events.items,
    gov: gov.items,
    press: press.items,
    videos,
    research: research.sections,
    benefit: benefit.items,
  });
  // 내용이 바뀌면 달라지는 짧은 값. 주소 뒤에 붙여, 예전에 받아 둔 색인을 다시 쓰지 않게 한다.
  const v = createHash('sha256').update(JSON.stringify(docs)).digest('hex').slice(0, 10);
  return { v, shards: toShards(docs, v) };
}

let made: ReturnType<typeof make> | undefined;
/** 한 번 빌드하는 동안 한 번만 만든다. 개발 화면에서는 고친 글이 바로 보이도록 매번 만든다. */
export const searchIndex = () => (import.meta.env.DEV ? make() : (made ??= make()));
