// /search/core.json, feeds.json, body.json — 메인 화면 검색의 색인 (2026-12-25)
// 검색창을 처음 쓸 때만 브라우저가 받는다. 만드는 방법은 src/utils/search-index.ts에 있다.
import type { APIRoute, GetStaticPaths } from 'astro';
import { SHARDS, type ShardName } from '../../search/shards';
import { searchIndex } from '../../utils/search-index';

export const getStaticPaths: GetStaticPaths = () => SHARDS.map((shard) => ({ params: { shard } }));

export const GET: APIRoute = async ({ params }) => {
  const { shards } = await searchIndex();
  return new Response(JSON.stringify(shards[params.shard as ShardName]), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
};
