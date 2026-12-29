// 한국어판 메뉴의 단일 출처 (2026-11-14, 오너 지시: 메뉴와 메인 화면이 따로 놀지 않게).
// 상단 메뉴(BaseLayout)와 홈의 '전체 메뉴' 구역(index.astro)이 이 목록 하나에서 만들어진다.
// 메뉴를 추가·삭제하면 홈에도 자동으로 같이 반영된다.
export interface SiteNavItem {
  href: string;
  label: string;
  /** 홈 '전체 메뉴' 카드에 보이는 한 줄 설명 */
  desc: string;
  /** 하위 메뉴(드롭다운). 상위 항목 자체도 안내 페이지로 연결된다. */
  children?: SiteNavItem[];
  /** 안내 페이지 없이 하위 메뉴만 묶는 이름(2026-12-17). 눌러도 이동하지 않는다. */
  group?: boolean;
}

export const siteNav: SiteNavItem[] = [
  { href: '/', label: '홈', desc: '' },
  { href: '/about/', label: '소개', desc: '연구소가 무엇을 왜 하는지, 연구 분야와 운영 원칙' },
  {
    href: '',
    group: true,
    label: '읽을거리',
    desc: '',
    children: [
      { href: '/blog/', label: '블로그', desc: '논문 리뷰·AI 도구·칼럼·소식' },
      { href: '/books/', label: '문해력 추천도서', desc: 'AI에게 일을 잘 시키는 읽기·쓰기·지시 관련 책' },
      { href: '/series/', label: '연재 시리즈', desc: '주제별로 이어 읽는 글 묶음' },
      { href: '/tips/', label: '실무 팁', desc: '오늘 바로 써 보는 AI 활용 요령' },
      { href: '/research/', label: '의료 기술·논문', desc: '한국 의료진의 최근 1년 수술 술기·신약·질환 논문과 임상시험' },
    ],
  },
  // 강의노트는 메뉴에서 숨김(2026-11-21, 오너 지시). 페이지(/notes/)와 홈 소식의 강의노트 항목은 그대로 둔다.
  {
    href: '',
    group: true,
    label: '소식',
    desc: '',
    children: [
      { href: '/news/', label: 'AI 뉴스', desc: '메디칼타임즈·병원신문의 의료 AI 기사 모음' },
      { href: '/events/', label: 'AI 교육·행사', desc: '의료 AI 교육과정·행사 소식' },
      { href: '/youtube/', label: '추천 영상', desc: '의료 AI를 쉽게 보여 주는 강의 영상' },
    ],
  },
  {
    href: '',
    group: true,
    label: '배우기',
    desc: '',
    children: [
      { href: '/guide/', label: '입문 가이드', desc: '처음 시작하는 분을 위한 의료 AI 안내' },
      { href: '/glossary/', label: '의료 AI 용어 사전', desc: '어려운 용어를 쉬운 말로 풀이' },
      { href: '/faq/', label: '자주 묻는 질문', desc: '의료 AI 도입과 활용에 대한 질문과 답' },
    ],
  },
  {
    href: '',
    group: true,
    label: 'AI 도구',
    desc: '',
    children: [
      { href: '/prompts/', label: '프롬프트 모음', desc: '복사해서 쓰는 병원 업무 AI 프롬프트, 하루 한 개씩' },
      { href: '/ai-tools/', label: 'AI 도구 검색', desc: '하고 싶은 일을 적어 깃허브의 AI 도구 찾기' },
      { href: '/checklist/', label: 'AI 도입 체크리스트', desc: '제안서·도입 검토 때 쓰는 점검표' },
      { href: '/forms/', label: '서식 내려받기', desc: '인수인계·전산장애·AI 도입 검토 서식을 엑셀·한글로 받기' },
      { href: '/ai-judge/', label: 'AI 프로그램 심사', desc: 'AI 프로그램을 병원 눈높이로 점검해 보기' },
    ],
  },
  { href: '/proposals/', label: '신사업 기획안', desc: '병원 신사업 기획안을 인포그래픽으로 공유' },
  {
    href: '',
    group: true,
    label: '게임',
    desc: '',
    children: [
      { href: '/game/', label: '알림 정리 대결', desc: '쌓이는 알림을 분류하며 겨루는 1분 30초 대결 퍼즐' },
      { href: '/game/reversi/', label: '리버시', desc: '돌을 끼워 뒤집는 판 놀이, 컴퓨터 또는 옆 사람과' },
      { href: '/game/sudoku/', label: '스도쿠', desc: '1부터 9까지 채우는 숫자 퍼즐, 세 단계' },
    ],
  },
  { href: '/flights/', label: '비행기 지도', desc: '도시를 고르면 그 도시 공항 출발·도착편만 지도에 표시' },
  {
    href: '/portal/',
    label: '공공 포털',
    desc: '전국 공공 자료를 한곳에서 — 고시 변경·병원 의무 일정·병상가동현황·응급실 사용현황·선별급여 등',
    children: [
      { href: '/portal/notices/', label: '고시·급여기준 변경', desc: '보건복지부 고시와 심평원 급여기준의 최근 1년 변경을 약·검사 이름으로 검색' },
      { href: '/portal/duties/', label: '병원 의무 일정표', desc: '신고 마감·의무교육·검진·장비 검사·보존기간을 근거 조문과 함께 확인' },
      { href: '/portal/beds/', label: '병상가동현황', desc: '전국 응급의료기관의 병상수·재원·가동률을 지자체별로 보기' },
      { href: '/portal/er/', label: '응급실 사용현황', desc: '전국 응급실의 가용 병상·격리실·진료 불가 안내를 지자체별로 거의 실시간으로 보기' },
      { href: '/portal/hospitals/', label: '규모·인력 비교', desc: '전국 병원의 병상·의사·전문의·물리치료사·시설·장비를 지자체별로 비교' },
      // 비급여 진료비(/portal/npay/)는 자료가 아직 수집되지 않아 2026-11-26 애드센스 심사 대비로 메뉴에서 뺐다.
      // `portal-npay` 브랜치에 index.json 이 생기면 이 줄을 되살리고 npay.astro 의 noindex 와 astro.config 의 제외를 지운다.
      // { href: '/portal/npay/', label: '비급여 진료비', desc: '전국 병원급 이상 의료기관의 비급여 항목 가격을 지자체별로 비교' },
      { href: '/portal/benefit/', label: '선별급여·한정급여', desc: '선별급여·한정급여·평가유예 신의료기술 항목의 본인부담률과 적용 기간을 한곳에서 검색' },
      { href: '/gov-support/', label: '정부 지원사업', desc: '병원이 확인할 정부 지원사업과 보도자료' },
    ],
  },
];

/** 상위·하위 항목을 한 줄로 편 목록(브레드크럼 이름 찾기·홈 전체 메뉴용). */
export const siteNavFlat: SiteNavItem[] = siteNav.flatMap((i) => [
  ...(i.group ? [] : [i]),
  ...(i.children ?? []),
]);
