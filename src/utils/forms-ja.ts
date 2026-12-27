// 일본어판 내려받는 서식(/ja/forms/)의 자료 (2026-12-27). 내용은 src/data/forms-ja.json, 파일은 scripts/build-forms-ja.py 가 만든다.
import { createHash } from 'node:crypto';
import raw from '../data/forms-ja.json?raw';
import built from '../data/forms-ja-built.json';

export interface JaForm {
  slug: string; name: string; fileName: string; title: string; description: string; lead: string;
  deadline: string; deadlineLabel: string; who: string; inside: string[]; howto: string[]; warning: string;
  criteria?: { name: string; rule: string }[]; tasks?: string[][]; deadlines?: string[][];
  basis: string; sources: { label: string; url: string }[]; related: { href: string; label: string }[];
}

// forms-ja.json 을 고치고 파일을 다시 만들지 않으면 화면과 내려받는 파일이 달라진다. 그대로 게시되지 않게 멈춘다.
if (createHash('sha256').update(raw.replace(/\r\n/g, '\n')).digest('hex') !== built.source) {
  throw new Error('[forms-ja] forms-ja.json 이 바뀌었습니다. `python scripts/build-forms-ja.py` 를 먼저 실행하세요.');
}

const data = JSON.parse(raw) as { checked: string; disclaimer: string; forms: JaForm[] };
export const { checked, disclaimer, forms } = data;
const sizes = built.files as Record<string, number>;
export const fileOf = (f: JaForm) => ({
  href: `/ja/forms/${f.slug}.xlsx`,
  download: `${f.fileName}.xlsx`,
  kb: Math.ceil(sizes[`${f.slug}.xlsx`] / 1024),
});
