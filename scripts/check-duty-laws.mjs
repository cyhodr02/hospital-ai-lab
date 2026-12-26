// 의무 일정표(/portal/duties/)의 근거 조문을 매주 대조한다 (2026-12-26 신설)
//
// src/data/portal/duties.json 의 항목마다 근거 문구(phrase)가 국가법령정보센터의 현행 조문에 그대로 있는지 보고
// src/data/portal/duty-check.json 에 결과를 쓴다. 문구가 사라진 항목은 화면에 '조문 변경 확인 중'으로 표시된다.
// ⚠️ 내용을 자동으로 고치지 않는다. 표시가 뜨면 사람이 조문을 다시 읽고 duties.json 의 글과 phrase 를 함께 고친다.
// ⚠️ 접속이 안 된 법령은 지난 결과를 그대로 둔다(접속 실패를 개정으로 오판하지 않는다).
import { readFile, writeFile } from 'node:fs/promises';

const OUT = new URL('../src/data/portal/duty-check.json', import.meta.url);
const { items } = JSON.parse(await readFile(new URL('../src/data/portal/duties.json', import.meta.url), 'utf8'));
const prev = JSON.parse(await readFile(OUT, 'utf8').catch(() => '{"changed":[]}'));
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) hospital-ai-lab duty law watcher';

const get = async (url) => {
  const res = await fetch(url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(40000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.text();
};
const squash = (s) => s.replace(/\s+/g, '');

/** 현행 조문을 { 제9조: '공백 없는 글' } 로 돌려준다. */
async function articles(key) {
  const page = await get(`https://www.law.go.kr/${encodeURIComponent('법령')}/${encodeURIComponent(key)}`);
  const seq = page.match(/lsiSeq\s*:\s*'(\d+)'/)?.[1];
  const ef = page.match(/efYd\s*:\s*'(\d+)'/)?.[1] ?? '';
  if (!seq) throw new Error('법령 번호를 찾지 못함');
  const q = new URLSearchParams({ lsiSeq: seq, efYd: ef, chrClsCd: '010202', efYn: 'Y', urlMode: 'lsInfoP', viewCls: 'lsInfoP', nwJoYnInfo: 'Y', ancYnChk: '0', efGubun: 'Y' });
  const text = (await get(`https://www.law.go.kr/LSW/lsInfoR.do?${q}`))
    .replace(/<(script|style)[\s\S]*?<\/\1>/g, '')
    .replace(/<\/(p|div|tr|li|h\d)>|<br\s*\/?>/g, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&lt;(개정|신설)[^&]*&gt;/g, '')
    .replace(/&nbsp;/g, ' ');
  const map = {};
  let cur = '';
  for (const line of text.split('\n')) {
    const head = line.trim().match(/^(제\d+조(?:의\d+)?)\s*\(/);
    // 부칙에도 같은 조 번호가 다시 나온다. 처음 나온 것(본문)만 쓴다.
    if (head) cur = head[1] in map ? '' : head[1];
    else if (/^\s*부\s*칙/.test(line)) cur = '';
    if (cur) map[cur] = (map[cur] ?? '') + squash(line);
  }
  if (Object.keys(map).length < 3) throw new Error('조문을 읽지 못함');
  return map;
}

const keys = [...new Set(items.map((i) => i.key))];
const laws = {};
for (let i = 0; i < keys.length; i += 4) {
  await Promise.all(keys.slice(i, i + 4).map(async (k) => {
    try { laws[k] = await articles(k); } catch (e) { console.error(`::warning::${k}: ${e.message}`); }
  }));
}
if (!Object.keys(laws).length) { console.error('모든 법령에 접속하지 못했다 — 지난 결과 유지'); process.exit(0); }

const changed = items
  .filter((i) => (laws[i.key] ? !(laws[i.key][i.art] ?? '').includes(squash(i.phrase)) : prev.changed.includes(i.id)))
  .map((i) => i.id);
const unread = keys.filter((k) => !laws[k]);
// 모두 읽었을 때만 대조일을 올린다. 일부만 읽고 '오늘 대조함'이라고 적으면 사실과 달라진다.
const checkedAt = unread.length ? prev.checkedAt : new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
await writeFile(OUT, `${JSON.stringify({ checkedAt, changed }, null, 1)}\n`);
console.log(`법령 ${keys.length - unread.length}/${keys.length}건, 항목 ${items.length}건 대조. 문구가 달라진 항목: ${changed.join(', ') || '없음'}`);
