// 병원 의무 일정표의 자료와 날짜 계산. 화면(/portal/duties/)·달력 파일(.ics)·표 파일(.csv)이 함께 쓴다.
import data from '../data/portal/duties.json';
import check from '../data/portal/duty-check.json';

export interface Duty {
  id: string;
  kind: string;
  title: string;
  when: string;
  who: string;
  detail: string;
  law: string;
  key: string;
  art: string;
  phrase: string;
  due?: { m?: number; d?: number | string; monthly?: number; every?: string };
}
export const duties = data.items as Duty[];
export const checkedAt = check.checkedAt;
export const changed = new Set<string>(check.changed);
export const lawUrl = (d: Duty) => `https://www.law.go.kr/법령/${encodeURIComponent(d.key)}/${d.art}`;

const iso = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d)).toISOString().slice(0, 10);
/** 오늘(한국 날짜) 이후 처음 오는 마감일. 날짜가 정해지지 않은 의무는 null. */
export function nextDue(d: Duty, today: string): string | null {
  if (!d.due) return null;
  const [y, m] = today.split('-').map(Number);
  if (d.due.monthly) {
    const now = iso(y, m, d.due.monthly);
    return now >= today ? now : iso(y, m + 1, d.due.monthly);
  }
  const at = (yy: number) => (d.due!.d === 'last' ? iso(yy, d.due!.m! + 1, 0) : iso(yy, d.due!.m!, Number(d.due!.d)));
  return at(y) >= today ? at(y) : at(y + 1);
}
export const kstToday = () => new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
