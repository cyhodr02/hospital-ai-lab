// 내려받는 서식(/forms/)의 자료 (2026-12-26). 내용은 src/data/forms.json, 파일은 scripts/build-forms.py 가 만든다.
import { createHash } from 'node:crypto';
import raw from '../data/forms.json?raw';
import built from '../data/forms-built.json';

export interface FormCol { h: string; k: 'no' | 'group' | 'text' | 'fill' | 'pick' | 'check'; hint?: string }
export interface FormTable { id: string; title: string; note: string; cols: FormCol[]; rows: string[][]; blank?: number }
export interface FormDoc {
  slug: string; name: string; fileName: string; title: string; description: string; lead: string; who: string;
  inside: string[]; howto: string[]; warning?: string; tables: FormTable[]; basis: string;
  faq: { q: string; a: string }[]; sources: { label: string; url: string }[]; related: { href: string; label: string }[];
}

// forms.json 을 고치고 파일을 다시 만들지 않으면 화면과 내려받는 파일의 내용이 달라진다. 그대로 게시되지 않게 멈춘다.
if (createHash('sha256').update(raw.replace(/\r\n/g, '\n')).digest('hex') !== built.source) {
  throw new Error('[forms] forms.json 이 바뀌었는데 파일을 다시 만들지 않았습니다. `python scripts/build-forms.py` 를 먼저 실행하세요.');
}

const data = JSON.parse(raw) as { checked: string; forms: FormDoc[] };
export const checked = data.checked;
export const forms = data.forms;

const sizes = built.files as Record<string, number>;
/** 엑셀·한글 두 파일의 주소·이름·크기 */
export const filesOf = (f: FormDoc) =>
  ([['xlsx', '엑셀', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'], ['hwpx', '한글', 'application/hwp+zip']] as const).map(([ext, label, mime]) => ({
    ext, label, mime,
    href: `/forms/${f.slug}.${ext}`,
    download: `${f.fileName}.${ext}`,
    kb: Math.ceil(sizes[`${f.slug}.${ext}`] / 1024),
  }));

/** 화면에 보일 표 내용: 묶음별 줄. 첫 글은 굵게, 나머지는 설명으로 쓴다. */
export function groupsOf(t: FormTable) {
  const shown = t.cols.filter((c) => c.k === 'group' || c.k === 'text');
  const g = shown.findIndex((c) => c.k === 'group');
  const heads = shown.filter((_, i) => i !== g).map((c) => c.h);
  const out: { name: string; rows: { main: string; more: { h: string; v: string }[] }[] }[] = [];
  for (const r of t.rows) {
    const name = g >= 0 ? r[g] : '';
    const [main, ...rest] = r.filter((_, i) => i !== g);
    if (!out.length || out[out.length - 1].name !== name) out.push({ name, rows: [] });
    out[out.length - 1].rows.push({ main, more: rest.map((v, i) => ({ h: heads[i + 1], v })) });
  }
  return out;
}
