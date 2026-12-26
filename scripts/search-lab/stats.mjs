// 검색 시험용: 색인에 들어가는 글 수와 크기
import zlib from 'node:zlib';
import { loadDocs } from './load.mjs';
const docs = await loadDocs();
const by = {};
for (const d of docs) by[d.type] = (by[d.type] ?? 0) + 1;
console.log(docs.length, by);
const gz = (o) => zlib.gzipSync(JSON.stringify(o), { level: 9 }).length;
const OWN = new Set(['page', 'blog', 'tip', 'faq', 'term', 'guide', 'check', 'series', 'proposal']);
const own = docs.filter((d) => OWN.has(d.type));
const feeds = docs.filter((d) => !OWN.has(d.type));
const strip = (d) => ({ ...d, body: undefined });
console.log('own head', gz(own.map(strip)), 'own body', gz(own.map((d) => [d.id, d.body])), 'feeds', gz(feeds));
console.log('own head raw', JSON.stringify(own.map(strip)).length, 'body raw', JSON.stringify(own.map((d) => d.body)).length, 'feeds raw', JSON.stringify(feeds).length);
const ids = new Set(); for (const d of docs) { if (ids.has(d.id)) console.log('겹친 이름', d.id); ids.add(d.id); }
