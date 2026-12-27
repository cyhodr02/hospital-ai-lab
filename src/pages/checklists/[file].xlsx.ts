// 언어판 점검표 엑셀 파일 (2026-12-27). 주소: /checklists/<언어>-<점검표>.xlsx — 내용은 src/utils/checklist-xlsx.ts
import type { APIRoute } from 'astro';
import { sheets, fileName, xlsxOf } from '../../utils/checklist-xlsx';

export const getStaticPaths = () => sheets.map((s) => ({ params: { file: fileName(s.lang, s.slug) }, props: { s } }));

export const GET: APIRoute = ({ props }) =>
  new Response(new Uint8Array(xlsxOf(props.s)), {
    headers: { 'Content-Type': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
  });
