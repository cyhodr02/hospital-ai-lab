// 사이트 검색 — 공용 자료 형태 (2026-12-25)

/** 결과의 종류. 화면의 '종류별로 거르기'와 순위 계산에 같이 쓴다. */
export type DocType =
  | 'page' // 메뉴 화면(블로그 목록, 체크리스트, 공공 포털 등)
  | 'blog'
  | 'tip'
  | 'faq'
  | 'term' // 용어 사전
  | 'guide' // 입문 가이드 단계
  | 'check' // 체크리스트·점검표
  | 'series' // 연재 묶음
  | 'proposal' // 신사업 기획안
  | 'news'
  | 'event'
  | 'gov' // 정부 지원사업·보도자료
  | 'video'
  | 'paper' // 의료 기술·논문
  | 'benefit'; // 선별급여·한정급여 항목

export interface SearchDoc {
  /** 바뀌지 않는 이름. 시험 문제의 정답도 이 이름으로 적는다. */
  id: string;
  type: DocType;
  /** 둘째 종류(같은 기사가 뉴스와 행사 목록에 함께 있을 때) */
  also?: DocType;
  title: string;
  /** 사이트 안이면 /로 시작하고, 원문 기사 등은 https://로 시작한다 */
  url: string;
  desc?: string;
  /** YYYY-MM-DD */
  date?: string;
  /** 매체·기관·저널 이름 */
  src?: string;
  /** 화면에 보이지 않는 찾기용 낱말. 메뉴와 용어에서는 다른 이름을 |로 나눠 적고, || 뒤에는 분류 이름을 적는다. */
  kw?: string;
  /** 사람들이 평소에 부를 만한 말(asks.ts). 화면에 보이지 않는다. */
  ask?: string;
  /** 글의 핵심 요약 */
  sum?: string;
  /** 본문 소제목 */
  heads?: string[];
  /** 본문. body[0]은 첫 소제목 앞 글, body[i]는 heads[i-1] 아래 글 */
  body?: string[];
}
