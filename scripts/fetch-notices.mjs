// 고시·급여기준 변경 수집기 (2026-12-26 신설) → src/data/portal/notices.json
//
// 자료 두 곳을 한 표로 모은다.
//  1) 보건복지부 '훈령/예규/고시/지침' 게시판(bid=0026)의 RSS — robots.txt가 허용한 경로다.
//     목록·상세 페이지(/board.es)는 허용되지 않은 경로라 읽지 않는다. RSS는 최신 30건만 주므로 매번 쌓아 둔다.
//  2) 건강보험심사평가원 '보험인정기준' 목록 — 고시로 바뀐 급여기준을 항목(약제·행위·치료재료) 단위로 보여 준다.
//
// 싣는 것: 제목·고시 번호·게시일·(복지부는) 시행일과 주요 내용·담당 부서 전화. 고시문은 저작권법 제7조의
// 보호받지 못하는 저작물이지만, 여기서는 찾기용 요약만 두고 원문은 링크로 보낸다. 게시자 이름은 저장하지 않는다.
// 보관: 게시일 기준 최근 1년. 한쪽이 막히면 그쪽 지난 자료를 그대로 둔다.
import { readFile, writeFile } from 'node:fs/promises';

const OUT = new URL('../src/data/portal/notices.json', import.meta.url);
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) hospital-ai-lab notice fetcher';
const RSS = 'https://www.mohw.go.kr/rss/board.es?mid=a10409020000&bid=0026';
const HIRA = 'https://www.hira.or.kr/rc/insu/insuadtcrtr/';
const PAGE = 100;

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', middot: '·', lsquo: '‘', rsquo: '’', ldquo: '“', rdquo: '”', hellip: '…', ndash: '–', bull: '•', rarr: '→', larr: '←', times: '×', ge: '≥', le: '≤' };
const clean = (s) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&([a-z]+);/g, (m, n) => NAMED[n] ?? m)
    .replace(/\s+/g, ' ')
    .trim();
const iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

async function get(url, body) {
  const res = await fetch(url, {
    method: body ? 'POST' : 'GET',
    headers: { 'user-agent': UA, ...(body ? { 'content-type': 'application/x-www-form-urlencoded' } : {}) },
    body,
    signal: AbortSignal.timeout(40000),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} — ${url}`);
  return res.text();
}

// 제목으로만 나눈다(본문의 근거 법령 이름 때문에 엉뚱한 분류가 되는 일을 피한다).
export function area(title) {
  if (/요양급여|건강보험|선별급여|급여기준|상대가치|본인부담|비급여|의료급여|검체검사|치료재료|약제/.test(title)) return '건강보험·수가';
  if (/의료|병원|진료|환자|간호|약사|의약품|면허|검진|감염|혈액|응급|정신|마약|장기|모자보건|암관리/.test(title)) return '의료·인력';
  return '복지·기타';
}

/** 고시문에서 시행일을 읽는다. 적혀 있지 않으면 빈 값(짐작하지 않는다). */
export function effective(t) {
  let m = t.match(/시행일\s*[:：]?\s*(\d{4})\s*[.년]\s*(\d{1,2})\s*[.월]\s*(\d{1,2})/);
  if (!m) m = t.match(/발령\s*,\s*(\d{4})\.\s*(\d{1,2})\.\s*(\d{1,2})\.?\s*시행/);
  if (!m) m = t.match(/(?:고시|훈령|예규|지침)(?:은|는)\s*(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일\s*부터\s*시행/);
  if (m) return iso(m[1], m[2], m[3]);
  if (/시행일\s*[:：]?\s*(?:발령한|고시한) 날/.test(t)) {
    const d = t.match(/(\d{4})년\s*(\d{1,2})월\s*(\d{1,2})일\s*보\s*건\s*복\s*지\s*부\s*장\s*관/);
    if (d) return iso(d[1], d[2], d[3]);
  }
  return '';
}

/** 시행일 대목에 다른 날짜가 더 있으면 참(항목마다 시행일이 다른 고시). */
export function mixedDates(t) {
  const at = t.search(/시행일\s*[:：]/);
  if (at < 0) return false;
  const days = [...t.slice(at, at + 160).matchAll(/(\d{4})\s*[.년]\s*(\d{1,2})\s*[.월]\s*(\d{1,2})/g)].map((m) => iso(m[1], m[2], m[3]));
  return new Set(days).size > 1;
}

/** '주요 내용' 뒤의 글만 뽑는다. 그런 대목이 없으면 빈 값. */
export function summary(t) {
  const m = t.match(/주요\s*(?:개정\s*)?내용\s*[:：]?\s*([\s\S]+)/);
  if (!m) return '';
  const s = m[1]
    .split(/\s*(?:[□ㅇ○*]\s*|[가-하]\.\s*)?(?:시행일|문의)\s*[:：]/)[0]
    .replace(/\s*[○ㅇ□]\s*/g, ' · ')
    .replace(/^[\s·]+|[\s·]+$/g, '');
  return s.length > 260 ? `${s.slice(0, 260).replace(/\s+\S*$/, '')} …` : s;
}

export function parseRss(xml) {
  return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, it]) => {
    const pick = (tag) => clean((it.match(new RegExp(`<${tag}>([\\s\\S]*?)</${tag}>`)) ?? ['', ''])[1]);
    const title = pick('title');
    const text = pick('description');
    const id = pick('link').match(/list_no=(\d+)/)?.[1];
    // 고시 번호는 글 첫머리의 것만 쓴다. 뒤쪽에는 고치기 전 고시 번호가 섞여 나온다.
    const no = text.slice(0, 60).match(/(고시|훈령|예규|지침)\s*제\s*([\d]+(?:\s*-\s*\d+)?)\s*호/);
    const tel = text.match(/문의\s*[:：]?\s*([가-힣A-Za-z]+(?:과|팀|단|센터))\s*,?\s*(0\d{1,2}-\d{3,4}-\d{4})/);
    return {
      id: `m${id}`,
      src: 'mohw',
      area: area(title),
      no: no ? `${no[1]} 제${no[2].replace(/\s/g, '')}호` : '',
      title,
      date: new Date(pick('pubDate')).toISOString().slice(0, 10),
      eff: effective(text),
      ...(mixedDates(text) ? { mixed: true } : {}),
      sum: summary(text),
      tel: tel ? `${tel[1]} ${tel[2]}` : '',
      url: `https://www.mohw.go.kr/board.es?mid=a10409020000&bid=0026&act=view&list_no=${id}`,
    };
  }).filter((r) => r.id !== 'mundefined' && r.title);
}

export function parseHira(html) {
  const at = html.indexOf('<tbody');
  return [...html.slice(at).matchAll(/<tr>([\s\S]*?)<\/tr>/g)].flatMap(([, tr]) => {
    const cell = (c) => clean((tr.match(new RegExp(`<td class="${c}">([\\s\\S]*?)</td>`)) ?? ['', ''])[1]);
    const k = tr.match(/viewInsuAdtCrtr\(\d+,\s*'(\d+)',\s*'(\d+)',\s*'(\d+)'/);
    if (!k) return [];
    const ref = cell('col-num2');
    const kind = ref.match(/\((약제|행위|치료재료|의료급여|요양병원)/)?.[1] ?? '기타';
    const no = ref.match(/제?\s*(\d{4}\s*-\s*\d+)\s*호/);
    return [{
      id: `h${k[1]}-${k[2]}-${k[3]}`,
      src: 'hira',
      area: `급여기준·${kind}`,
      no: no ? `고시 제${no[1].replace(/\s/g, '')}호` : ref,
      title: cell('col-tit'),
      date: cell('col-date'),
      eff: '',
      sum: '',
      tel: '',
      url: `${HIRA}InsuAdtCrtrPopup.do?mtgHmeDd=${k[1]}&sno=${k[2]}&mtgMtrRegSno=${k[3]}`,
    }];
  });
}

async function hira(from, to) {
  const out = [];
  for (let p = 1; p <= 10; p++) {
    const q = new URLSearchParams({
      tabGbn: '01', decIteTpCd: '01', pageIndex: p, pageUnit: PAGE, recordCountPerPage: PAGE, searchYn: 'Y', searchCondition: 'TXTALL',
      startDt: from, endDt: to, startDate: from.replace(/-/g, ''), endDate: to.replace(/-/g, ''),
    });
    const rows = parseHira(await get(`${HIRA}InsuAdtCrtrList.do?pgmid=HIRAA030069000400`, q.toString()));
    out.push(...rows);
    if (rows.length < PAGE) return out;
  }
  return out;
}

async function main() {
  const prev = JSON.parse(await readFile(OUT, 'utf8').catch(() => '{"items":[]}'));
  const today = new Date(Date.now() + 9 * 3600e3).toISOString().slice(0, 10);
  const from = `${Number(today.slice(0, 4)) - 1}${today.slice(4)}`.replace('-02-29', '-02-28');

  const [m, h] = await Promise.allSettled([get(RSS).then(parseRss), hira(from, today)]);
  const fresh = {};
  for (const [name, r] of [['mohw', m], ['hira', h]]) {
    // 0건은 '바뀐 것이 없음'이 아니라 화면 구조가 달라졌다는 뜻이다. 조용히 넘어가지 않게 남긴다.
    if (r.status === 'fulfilled' && r.value.length) fresh[name] = r.value;
    else console.error(`::warning::${name} 수집 실패 — 지난 자료 유지: ${r.reason?.message ?? '0건'}`);
  }
  if (!Object.keys(fresh).length) throw new Error('두 곳 모두 받지 못했다');

  const map = new Map();
  for (const it of prev.items) {
    // 심평원은 1년 치를 통째로 받으므로 새 목록이 곧 전체다(지워진 항목이 남지 않게).
    if (it.src === 'hira' && fresh.hira) continue;
    map.set(it.id, it);
  }
  for (const it of Object.values(fresh).flat()) map.set(it.id, it);
  const items = [...map.values()]
    .filter((i) => i.date >= from)
    .sort((a, b) => (a.date === b.date ? (a.id < b.id ? 1 : -1) : a.date < b.date ? 1 : -1));

  if (JSON.stringify(items) === JSON.stringify(prev.items)) return console.log(`변경 없음(${items.length}건)`);
  await writeFile(OUT, `${JSON.stringify({ updatedAt: new Date().toISOString(), items }, null, 1)}\n`);
  console.log(`저장: ${items.length}건 (복지부 ${items.filter((i) => i.src === 'mohw').length}, 심평원 ${items.filter((i) => i.src === 'hira').length})`);
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) await main();
