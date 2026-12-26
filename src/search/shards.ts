// 사이트 검색 — 색인 파일 모양 (2026-12-25)
// 빌드할 때 toShards()로 줄여 적고, 브라우저에서 fromRows()로 되살린다.
//   core  직접 쓴 글의 제목·설명·요약·소제목(가장 먼저 받는다)
//   feeds 뉴스·행사·지원사업·영상·논문·급여 항목
//   body  직접 쓴 글의 본문
import type { DocType, SearchDoc } from './types.ts';

const TYPES: DocType[] = ['page', 'blog', 'tip', 'faq', 'term', 'guide', 'check', 'series', 'proposal', 'news', 'event', 'gov', 'video', 'paper', 'benefit'];
const FEEDS: DocType[] = ['news', 'event', 'gov', 'video', 'paper', 'benefit'];
export const SHARDS = ['core', 'feeds', 'body'] as const;
export type ShardName = (typeof SHARDS)[number];

type Row = (string | number | string[] | null)[];
export interface Shard {
  /** 세 파일이 같은 빌드에서 나왔는지 견줘 보는 값 */
  v: string;
  rows: Row[];
}

const benefitUrl = (title: string) => `/portal/benefit/#q=${encodeURIComponent(title)}`;
const trim = (row: Row): Row => {
  while (row.length && (row[row.length - 1] === null || row[row.length - 1] === '')) row.pop();
  return row;
};
/** 주소로 이름을 되살릴 수 있으면 이름을 적지 않는다. */
const plainId = (d: { type: DocType; url: string; title: string }) => (d.type === 'benefit' ? `benefit:${d.title}` : FEEDS.includes(d.type) ? `${d.type}:${d.url}` : '');

function toRow(d: SearchDoc): Row {
  return trim([
    TYPES.indexOf(d.type),
    d.title,
    d.type === 'benefit' ? null : d.url,
    d.desc ?? null,
    d.date ?? null,
    d.src ?? null,
    d.kw ?? null,
    d.sum ?? null,
    d.heads ?? null,
    d.also ? TYPES.indexOf(d.also) : null,
    d.id === plainId(d) ? null : d.id,
    d.ask ?? null,
  ]);
}

export function fromRows(rows: Row[]): SearchDoc[] {
  return rows.map((r) => {
    const type = TYPES[r[0] as number];
    const title = r[1] as string;
    const url = (r[2] as string) ?? benefitUrl(title);
    const d: SearchDoc = { id: (r[10] as string) ?? plainId({ type, url, title }), type, title, url };
    if (r[3]) d.desc = r[3] as string;
    if (r[4]) d.date = r[4] as string;
    if (r[5]) d.src = r[5] as string;
    if (r[6]) d.kw = r[6] as string;
    if (r[7]) d.sum = r[7] as string;
    if (r[8]) d.heads = r[8] as string[];
    if (r[9] !== undefined && r[9] !== null) d.also = TYPES[r[9] as number];
    if (r[11]) d.ask = r[11] as string;
    return d;
  });
}

export function toShards(docs: SearchDoc[], v: string): Record<ShardName, Shard> {
  const own = docs.filter((d) => !FEEDS.includes(d.type));
  return {
    core: { v, rows: own.map(toRow) },
    feeds: { v, rows: docs.filter((d) => FEEDS.includes(d.type)).map(toRow) },
    body: { v, rows: own.filter((d) => d.body?.length).map((d) => [d.id, d.body!]) },
  };
}
