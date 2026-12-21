// 병동 장비 매칭 기획안의 11개 언어판(2026-12-21).
import type { APIRoute } from 'astro';
import { LANGS, type Lang } from '../../data/proposals';
import { renderWard } from '../../data/proposals/ward';

export function getStaticPaths() {
  return LANGS.map((lang) => ({ params: { lang } }));
}

export const GET: APIRoute = ({ params }) =>
  new Response(renderWard(params.lang as Lang), { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
