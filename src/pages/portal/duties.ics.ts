// 날짜가 정해진 의무를 달력(구글·네이버·아웃룩 등)에 넣는 파일. 해마다(또는 달마다) 되풀이되고 7일 전에 알린다.
import { duties, lawUrl, nextDue, checkedAt } from '../../utils/duties';

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/([;,])/g, '\\$1').replace(/\n/g, '\\n');
/** 규격(RFC 5545)은 한 줄을 75바이트 아래로 나누라고 한다. 한글은 3바이트다. */
function fold(line: string) {
  const out: string[] = [];
  let cur = '';
  let size = 0;
  for (const ch of line) {
    const n = new TextEncoder().encode(ch).length;
    if (size + n > 73) { out.push(cur); cur = ' '; size = 1; }
    cur += ch;
    size += n;
  }
  return [...out, cur].join('\r\n');
}
export const GET = () => {
  const stamp = `${checkedAt.replace(/-/g, '')}T000000Z`;
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Hospital AI Lab//Duties//KO', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:병원 법정 의무 일정'];
  for (const d of duties) {
    // 시작일을 조문 대조일 기준으로 고정한다. 빌드할 때마다 바뀌면 달력에 같은 일정이 겹쳐 보일 수 있다.
    const day = nextDue(d, checkedAt);
    if (!day || !d.due) continue;
    const rule = d.due.monthly ? `FREQ=MONTHLY;BYMONTHDAY=${d.due.monthly}` : `FREQ=YEARLY;BYMONTH=${d.due.m};BYMONTHDAY=${d.due.d === 'last' ? -1 : d.due.d}`;
    const end = new Date(Date.parse(day) + 864e5).toISOString().slice(0, 10);
    lines.push(
      'BEGIN:VEVENT',
      `UID:${d.id}@hospital-ai-lab.com`,
      `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${day.replace(/-/g, '')}`,
      `DTEND;VALUE=DATE:${end.replace(/-/g, '')}`,
      `RRULE:${rule}`,
      `SUMMARY:${esc(`${d.title}${d.due.every ? ` (${d.due.every})` : ''}`)}`,
      `DESCRIPTION:${esc(`${d.when} · ${d.who}\n${d.detail}\n근거: ${d.law} ${d.art}\n일반 정보이며 법률 자문이 아닙니다.`)}`,
      `URL:${encodeURI(decodeURI(lawUrl(d)))}`,
      'TRANSP:TRANSPARENT',
      'BEGIN:VALARM',
      'ACTION:DISPLAY',
      `DESCRIPTION:${esc(d.title)}`,
      'TRIGGER:-P7D',
      'END:VALARM',
      'END:VEVENT',
    );
  }
  lines.push('END:VCALENDAR');
  return new Response(`${lines.map(fold).join('\r\n')}\r\n`, { headers: { 'Content-Type': 'text/calendar; charset=utf-8' } });
};
