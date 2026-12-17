// 번아웃 회복 검진 기획안 인포그래픽의 11개 언어판(2026-12-18). 한국어 원본은 public/burnout-recovery-proposal.html.
import type { APIRoute } from 'astro';
import { LANGS, renderProposal, type Lang } from '../../data/proposals';

export function getStaticPaths() {
  return LANGS.map((lang) => ({ params: { lang } }));
}

export const GET: APIRoute = ({ params }) =>
  new Response(renderProposal(params.lang as Lang), { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
