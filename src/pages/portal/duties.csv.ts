// 의무 일정표를 엑셀에서 바로 열 수 있는 표 파일로 준다. 담당자·완료일은 병원에서 채우는 빈칸이다.
import { duties, lawUrl, checkedAt } from '../../utils/duties';

const cell = (s: string) => `"${s.replace(/"/g, '""')}"`;
export const GET = () => {
  const rows = [
    ['구분', '할 일', '기한·주기', '대상', '설명', '근거', '원문 링크', '담당자', '완료일'],
    ...duties.map((d) => [d.kind, d.title, d.when, d.who, d.detail, `${d.law} ${d.art}`, encodeURI(decodeURI(lawUrl(d))), '', '']),
    [`일반 정보이며 법률 자문이 아닙니다. 조문 대조일 ${checkedAt}. 최신 내용: https://hospital-ai-lab.com/portal/duties/`],
  ];
  // 맨 앞의 표시(BOM)가 있어야 엑셀이 한글을 깨뜨리지 않는다.
  return new Response(`\uFEFF${rows.map((r) => r.map(cell).join(',')).join('\r\n')}\r\n`, { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
};
