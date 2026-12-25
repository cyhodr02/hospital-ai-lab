// 사이트 검색 — 한국어 화면 문구 (2026-12-25)
import { ko } from './ko.ts';
import { mount, type Look } from './ui.ts';

/** 받침에 맞는 조사. 한글이 아니면 둘 다 적는다. */
const josa = (s: string, closed: string, open: string) => {
  const c = s.charCodeAt(s.length - 1) - 0xac00;
  return c < 0 || c > 11171 ? `${closed}(${open})` : c % 28 ? closed : open;
};
/** (으)로는 받침이 ㄹ이면 '로'를 쓴다. */
const ro = (s: string) => {
  const c = s.charCodeAt(s.length - 1) - 0xac00;
  return c < 0 || c > 11171 ? '(으)로' : c % 28 && c % 28 !== 8 ? '으로' : '로';
};
const q = (s: string) => `‘${s}’`;

const look: Look = {
  pack: ko,
  kinds: {
    page: '메뉴', blog: '블로그', tip: '실무 팁', faq: '질문·답변', term: '용어', guide: '입문 가이드', check: '체크리스트', series: '연재', proposal: '기획안',
    news: 'AI 뉴스', event: '교육·행사', gov: '지원사업', video: '영상', paper: '논문', benefit: '급여 항목',
  },
  groups: [
    { name: '블로그', types: ['blog', 'series'] },
    { name: '실무 팁', types: ['tip'] },
    { name: '질문·용어', types: ['faq', 'term'] },
    { name: '가이드·메뉴', types: ['guide', 'check', 'page', 'proposal'] },
    { name: 'AI 뉴스', types: ['news'] },
    { name: '교육·행사', types: ['event'] },
    { name: '지원사업·급여', types: ['gov', 'benefit'] },
    { name: '영상', types: ['video'] },
    { name: '논문', types: ['paper'] },
  ],
  text: {
    all: '전체',
    loading: '검색 자료를 받고 있습니다. 잠시만 기다려 주세요.',
    partial: '본문까지 더 찾는 중…',
    looking: '본문까지 찾아보고 있습니다…',
    failed: '검색 자료를 받지 못했습니다. 인터넷 연결을 확인해 주세요.',
    failedPart: '일부 자료를 받지 못해 결과가 덜 나올 수 있습니다.',
    retry: '다시 시도',
    more: (n) => `${n}건 더 보기`,
    found: (n) => `검색 결과 ${n}건`,
    said: (s, n) => `${q(s)} 검색 결과 ${n}건`,
    retyped: (from, to) => `${q(from)}${josa(from, '을', '를')} 한글 자판으로 바꿔 ${q(to)}${ro(to)} 찾았습니다.`,
    fixed: (from, to) => `${q(from)} 대신 ${q(to)}${ro(to)} 찾았습니다.`,
    absent: (w) => `${w.map(q).join(', ')}${josa(w[w.length - 1], '이', '가')} 나오는 글은 이 사이트에 없습니다.`,
    weak: '딱 맞는 글을 찾지 못했습니다. 조금이라도 관련 있는 글을 보여 드립니다.',
    none: (s) => `${q(s)}에 맞는 글을 찾지 못했습니다.`,
    help: ['낱말 수를 줄이거나, 비슷한 다른 말로 바꿔 보세요.', '이 검색은 이 사이트에 올라온 글만 찾습니다. 진료 예약이나 증상 상담은 다루지 않습니다.'],
    outside: '원문 사이트가 새 탭으로 열립니다',
    date: (d) => `${Number(d.slice(0, 4))}년 ${Number(d.slice(5, 7))}월 ${Number(d.slice(8, 10))}일`,
  },
  links: [
    { href: '/blog/', label: '블로그 전체 보기' },
    { href: '/glossary/', label: '용어 사전' },
    { href: '/faq/', label: '자주 묻는 질문' },
    { href: '/contact/', label: '문의하기' },
  ],
};

export const start = (form: HTMLFormElement) => mount(form, look);
