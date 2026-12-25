// 사이트 검색 — 색인에 넣을 글 모으기 (2026-12-25)
//
// 빌드할 때만 돈다. 화면이 쓰는 것과 같은 데이터에서 만들기 때문에, 글·뉴스가 올라와 다시 빌드되면
// 색인도 저절로 새로 만들어진다. 여기에는 브라우저 코드도, Astro 전용 코드도 두지 않는다.
// 그래서 시험 도구(scripts/search-lab)가 전체 빌드 없이 똑같은 색인을 만들 수 있다.
//
// 넣지 않는 것: 초안(draft: true), 관리자·로그인·가입·수신거부 화면, 비공개·noindex 화면
// (강의노트, AI로 만든 앱, 자료 수집 전인 비급여 비교). astro.config.mjs의 사이트맵 규칙과 같다.
import type { DocType, SearchDoc } from './types.ts';

export interface PostInput {
  id: string;
  title: string;
  description: string;
  /** YYYY-MM-DD */
  date: string;
  category: string;
  /** 마크다운 원문 */
  body: string;
}

export interface CollectInput {
  /** 이미 초안을 뺀 글 목록 */
  posts: PostInput[];
  tips: any[];
  faq: { question: string; answer: string }[];
  homeFaq?: { q: string; a: string }[];
  portalFaq: { path: string; name: string; description: string; faq: { q: string; a: string }[] }[];
  glossary: any[];
  guide: { hero: any; steps: any[] };
  checklist: { intro: string; sections: { title: string; items: string[] }[] };
  practicalChecklists: any[];
  series: { slug: string; title: string; description: string }[];
  nav: { href: string; label: string; desc: string }[];
  proposals: { href: string; title: string; summary: string; date: string }[];
  news: any[];
  events: any[];
  gov: any[];
  press: any[];
  videos: any[];
  research: Record<string, any[]>;
  benefit: any[];
}

/** 메뉴 화면마다 사람들이 다르게 부르는 이름. 화면에는 보이지 않는다. */
const PAGE_WORDS: Record<string, string> = {
  '/about/': '연구소 소개 운영자 누가 만들었나 미션 원칙 저자 연구 분야',
  '/blog/': '글 목록 블로그 칼럼 논문리뷰 소식 AI도구 글 모음',
  '/series/': '연재 시리즈 이어 읽기 묶음 순서대로',
  '/tips/': '실무 팁 요령 활용법 꿀팁 프롬프트 팁 모음',
  '/research/': '의료 기술 논문 수술 술기 신약 질환 임상시험 연구',
  '/news/': '뉴스 기사 신문 최신 소식 오늘의 뉴스 메디칼타임즈 병원신문',
  '/events/': '교육 행사 세미나 학술대회 컨퍼런스 포럼 강의 일정',
  '/youtube/': '추천 영상 유튜브 동영상 강의 영상',
  '/guide/': '입문 가이드 초보 처음 시작 기초 학습법 공부 순서',
  '/glossary/': '용어 사전 용어집 용어 뜻 약어 풀이 단어장',
  '/faq/': '자주 묻는 질문 문답 Q&A FAQ 질문 답변',
  '/ai-tools/': 'AI 도구 검색 깃허브 GitHub 프로그램 찾기 오픈소스',
  '/checklist/': '체크리스트 점검표 도입 검토 제안서 확인 항목',
  '/ai-judge/': 'AI 프로그램 심사 심사실 점검 채점 등급 코드 검사',
  '/proposals/': '신사업 기획안 사업 아이디어 인포그래픽',
  '/portal/': '공공 포털 공공 자료 전국 현황',
  '/portal/beds/': '병상가동률 병상 현황 병상수 재원 입원실 빈 병상',
  '/portal/er/': '응급실 현황 응급실 병상 실시간 가용 병상 진료 불가 격리실',
  '/portal/hospitals/': '병원 비교 병상수 의사수 전문의 물리치료사 장비 규모 인력',
  '/portal/benefit/': '선별급여 한정급여 평가유예 신의료기술 본인부담률 한시적 비급여 조회',
  '/gov-support/': '정부 지원사업 보조금 공모 공고 지원금 보도자료 모집',
  '/contact/': '문의 연락처 이메일 메일 주소 협업 제안 제휴',
  '/privacy/': '개인정보 처리방침 개인정보처리방침 쿠키 광고',
};

/** 메뉴에는 없지만 공개된 화면 */
const EXTRA_PAGES = [
  { href: '/contact/', label: '문의', desc: '연구 주제에 대한 의견, 협업 제안, 콘텐츠 질문을 이메일로 받습니다' },
  { href: '/privacy/', label: '개인정보 처리방침', desc: '처리 목적, 수집 항목, 보유 기간, 이용자의 권리와 문의 방법' },
];

const PRESS_SRC = '보건복지부 보도자료';
const PAPER_KIND: Record<string, string> = {
  surgery: '수술 술기 논문',
  drug: '신약 치료제 논문',
  disease: '질환 연구 논문',
  trials: '임상시험',
};

const day = (v: unknown): string | undefined => {
  if (!v) return undefined;
  const d = new Date(String(v));
  if (Number.isNaN(d.valueOf())) return undefined;
  // 목록 화면과 같은 한국 날짜로 적는다.
  return new Date(d.valueOf() + 9 * 3600e3).toISOString().slice(0, 10);
};
const squeeze = (s: string) => s.replace(/\s+/g, ' ').trim();
const uniqKey = (s: string) => s.normalize('NFKC').toLowerCase().replace(/[^0-9a-z가-힣]/g, '');

/** 마크다운에서 글자만 남긴다. 화면에 보이지 않는 주소·기호는 뺀다. */
export function plain(md: string): string {
  return squeeze(
    md
      .replace(/<!--[\s\S]*?-->/g, ' ')
      .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
      .replace(/\[([^\]]+)\]\((?:[^()]|\([^)]*\))*\)/g, '$1')
      .replace(/<[^>]+>/g, ' ')
      .replace(/^#{1,6}\s+/gm, '')
      .replace(/^\s*(?:[-*+]|\d+\.)\s+/gm, '')
      .replace(/^\s*>\s?/gm, '')
      .replace(/\*\*|__|`/g, '')
      .replace(/(^|[\s(“‘"'])\*([^*\n]+)\*/g, '$1$2')
      .replace(/\\([~*_\\`|#-])/g, '$1')
      .replace(/^\s*-{3,}\s*$/gm, ' ')
  );
}

/** 글 끝의 요약 칸. '정리해 둘 세 가지' 같은 본문 소제목과 헷갈리지 않게 낱말이 딱 맞을 때만 본다. */
const SUMMARY_HEAD = /^(핵심 )?(요약|정리)\s*[:.]?$/;

/** 글을 소제목 단위로 나눈다. 모든 글에 똑같이 붙는 출처 줄과 면책 문구는 뺀다. */
export function splitPost(md: string): { heads: string[]; body: string[]; sum: string } {
  const cleaned = md
    .replace(/\r/g, '')
    .replace(/^\s*[*_]{0,2}(?:출처|참고 ?자료|참고)\s*[:：][\s\S]*$/m, '')
    .replace(/^\s*\*본 사이트의 콘텐츠는[^\n]*$/gm, '');
  const heads: string[] = [];
  const body: string[] = [];
  let sum = '';
  const parts = cleaned.split(/^##\s+/m);
  body.push(plain(parts[0] ?? ''));
  for (const part of parts.slice(1)) {
    const nl = part.indexOf('\n');
    const head = plain(nl < 0 ? part : part.slice(0, nl));
    const text = plain(nl < 0 ? '' : part.slice(nl + 1));
    if (SUMMARY_HEAD.test(head) && !sum) {
      sum = text;
      continue;
    }
    if (/^출처|^참고/.test(head)) continue;
    heads.push(head);
    body.push(text);
  }
  return { heads, body, sum };
}

function tipBody(t: any): { heads: string[]; body: string[] } {
  const heads: string[] = [];
  const body: string[] = [''];
  for (const s of t.story ?? []) {
    heads.push(squeeze(s.heading));
    body.push(squeeze([...(s.paragraphs ?? []), s.copy ?? ''].join(' ')));
  }
  for (const g of t.groups ?? []) {
    const text = (g.items ?? []).map((i: any) => `${i.name ?? ''} ${i.desc}`).join(' ');
    if (g.label) {
      heads.push(squeeze(g.label));
      body.push(squeeze(text));
    } else body[0] = squeeze(`${body[0]} ${text}`);
  }
  return { heads, body };
}

/** 긴 글의 첫 문장들만 골라 결과 화면의 설명으로 쓴다. */
function lead(text: string, max = 110): string {
  const t = squeeze(text);
  if (t.length <= max) return t;
  const cut = t.slice(0, max);
  const end = Math.max(cut.lastIndexOf('다. '), cut.lastIndexOf('요. '));
  if (end > 40) return cut.slice(0, end + 2);
  return cut.replace(/\s+\S*$/, '') + '…';
}

export function collectDocs(input: CollectInput): SearchDoc[] {
  const docs: SearchDoc[] = [];
  const add = (d: SearchDoc) => {
    for (const k of Object.keys(d) as (keyof SearchDoc)[]) {
      const v = d[k];
      if (v === undefined || v === '' || (Array.isArray(v) && v.length === 0)) delete d[k];
    }
    docs.push(d);
  };

  // ── 메뉴 화면 ──
  const pages = [...input.nav.filter((n) => n.href && n.href !== '/')];
  for (const e of EXTRA_PAGES) if (!pages.some((p) => p.href === e.href)) pages.push(e);
  for (const p of pages) {
    add({ id: `page:${p.href}`, type: 'page', title: p.label, url: p.href, desc: p.desc, kw: PAGE_WORDS[p.href] });
  }

  // ── 직접 쓴 글 ──
  for (const p of input.posts) {
    const { heads, body, sum } = splitPost(p.body);
    add({
      id: `blog:${p.id}`,
      type: 'blog',
      title: p.title,
      url: `/blog/${p.id}/`,
      desc: p.description,
      date: p.date,
      kw: p.category,
      sum,
      heads,
      body,
    });
  }
  for (const t of input.tips) {
    add({
      id: `tip:${t.no}`,
      type: 'tip',
      title: t.title,
      url: `/tips/${t.no}/`,
      desc: t.hook,
      date: t.checked,
      kw: t.fullTitle,
      ...tipBody(t),
    });
  }
  input.faq.forEach((f, i) =>
    add({ id: `faq:${i + 1}`, type: 'faq', title: f.question, url: `/faq/#q${i + 1}`, desc: lead(f.answer), body: [squeeze(f.answer)] })
  );
  (input.homeFaq ?? []).forEach((f, i) =>
    add({ id: `homefaq:${i + 1}`, type: 'faq', title: f.q, url: '/#site-faq', desc: lead(f.a), body: [squeeze(f.a)] })
  );
  for (const p of input.portalFaq) {
    p.faq.forEach((f, i) =>
      add({
        id: `pfaq:${p.path.replace(/^\/portal\/|\/$/g, '')}:${i + 1}`,
        type: 'faq',
        title: f.q,
        url: p.path,
        desc: lead(f.a),
        kw: p.name,
        body: [squeeze(f.a)],
      })
    );
  }
  for (const g of input.glossary) {
    add({
      id: `term:${g.id}`,
      type: 'term',
      title: g.term,
      url: `/glossary/#${g.id}`,
      desc: lead(g.definition),
      kw: `${g.reading ?? ''} ${g.category ?? ''}`,
      body: [squeeze(`${g.definition} ${g.whyMatters ?? ''}`)],
    });
  }
  input.guide.steps.forEach((s, i) =>
    add({ id: `guide:${i + 1}`, type: 'guide', title: s.title, url: `/guide/#step-${i + 1}`, desc: s.lead, kw: '입문 가이드 학습법', body: [squeeze(s.body)] })
  );
  input.checklist.sections.forEach((s, i) =>
    add({
      id: `check:main:${i + 1}`,
      type: 'check',
      title: `AI 도입 체크리스트: ${s.title}`,
      url: `/checklist/#s${i + 1}`,
      desc: lead(s.items[0] ?? ''),
      kw: '점검표 확인 항목 제안서 검토',
      body: [squeeze(s.items.join(' '))],
    })
  );
  for (const c of input.practicalChecklists) {
    add({
      id: `check:${c.slug}`,
      type: 'check',
      title: c.title,
      url: `/checklist/${c.slug}/`,
      desc: c.description,
      kw: '체크리스트',
      heads: c.sections.map((s: any) => s.title),
      body: [squeeze(c.intro), ...c.sections.map((s: any) => squeeze(s.items.join(' ')))],
    });
  }
  for (const s of input.series) {
    add({ id: `series:${s.slug}`, type: 'series', title: s.title, url: `/series/${s.slug}/`, desc: s.description, kw: '연재 시리즈 글 묶음' });
  }
  for (const p of input.proposals) {
    add({ id: `proposal:${p.href.replace(/^\/|\.html$/g, '')}`, type: 'proposal', title: p.title, url: p.href, desc: p.summary, date: p.date, kw: '신사업 기획안' });
  }

  // ── 모아 온 목록(제목과 링크만) ──
  const byLink = new Map<string, SearchDoc>();
  const feed = (type: DocType, prefix: string, it: any, extra: Partial<SearchDoc> = {}) => {
    const title = squeeze(it.title ?? '');
    const link = it.link ?? it.url;
    if (!title || !/^https?:\/\//.test(link ?? '')) return;
    const seen = byLink.get(link);
    if (seen) {
      if (seen.type !== type) seen.also = type;
      return;
    }
    const d: SearchDoc = { id: `${prefix}:${link}`, type, title, url: link, date: day(it.pubDate ?? it.date ?? it.addedAt), src: it.source, ...extra };
    byLink.set(link, d);
    add(d);
  };
  for (const it of input.events) feed('event', 'event', it);
  for (const it of input.news) feed('news', 'news', it);

  // 복지부는 같은 보도자료가 지원사업 목록과 보도자료 목록에 함께 있다. 제목이 같으면 한 번만 넣는다.
  const govSeen = new Set<string>();
  for (const it of input.gov) {
    govSeen.add(uniqKey(it.title));
    feed('gov', 'gov', it, { kw: '지원사업 공고' });
  }
  for (const it of input.press) {
    if (govSeen.has(uniqKey(it.title))) continue;
    feed('gov', 'gov', it, { src: PRESS_SRC, kw: it.dept });
  }
  for (const v of input.videos) {
    feed('video', 'video', { title: v.title, link: v.url, addedAt: v.addedAt }, v.source === 'own' ? { src: '연구소장이 직접 만든 영상' } : {});
  }
  for (const [kind, list] of Object.entries(input.research)) {
    for (const r of list) feed('paper', 'paper', { ...r, link: r.url }, { kw: PAPER_KIND[kind] ?? '논문' });
  }
  const benefitSeen = new Set<string>();
  for (const b of input.benefit) {
    const name = squeeze(b.name);
    let id = `benefit:${name}`;
    for (let n = 2; benefitSeen.has(id); n++) id = `benefit:${name}~${n}`;
    benefitSeen.add(id);
    add({
      id,
      type: 'benefit',
      title: name,
      url: `/portal/benefit/#q=${encodeURIComponent(name)}`,
      desc: squeeze([b.type === '한시적비급여' ? '한시적 비급여(평가유예)' : b.type, b.code, b.endDate].filter(Boolean).join(' · ')),
      kw: squeeze(b.usage ?? ''),
    });
  }
  return docs;
}
