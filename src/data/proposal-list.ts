// 신사업 기획안 공유 (2026-12-16 오너 지시). 기획안 본문은 public/의 정적 인포그래픽이다.
// 기획안 화면과 사이트 검색(src/search/collect.ts)이 이 목록 하나를 같이 쓴다(2026-12-25 옮김).
// 새 기획안을 올리면 아래 목록에 한 항목을 더하고, astro.config.mjs의 customPages에도 주소를 넣는다.
export interface ProposalItem {
  href: string;
  title: string;
  /** YYYY-MM-DD */
  date: string;
  summary: string;
}

export const proposals: ProposalItem[] = [
  {
    href: '/ward-equipment-matching-proposal.html',
    title: '병동 의료장비 위치·차용 매칭 서비스',
    date: '2026-12-21',
    summary:
      '병동 모니터링 플랫폼에 장비 위치 확인과 부서 간 차용 자동 매칭을 더해, 간호 현장에서 장비 찾는 시간을 줄이자는 신사업 기획안입니다.',
  },
  {
    href: '/burnout-recovery-proposal.html',
    title: '번아웃 회복 검진 + 폰 없는 1일 프로그램',
    date: '2026-12-16',
    summary:
      'AI 효율화로 업무 강도가 높아진 직장인을 위해, 번아웃 회복 검진과 휴대폰 없는 하루 회복 프로그램, 검진 후 오프라인 라운지를 묶은 B2B 검진 신사업 기획안입니다.',
  },
];
