// 검색 시험용: 글 제목에서 변형 문제를 자동으로 만든다 (2026-12-25)
// 같은 글에서는 늘 같은 문제가 나온다(글 이름으로 난수를 정한다). 정답은 '고른 낱말이 제목에 모두 있는 글'이다.
// 글을 세 묶음(split.mjs)으로 나눠 쓰므로 조정용과 확인용의 글이 겹치지 않는다.
import { groupOf } from './split.mjs';
import { compose, hangulToLatin, initials, strokes } from '../../src/search/hangul.ts';

function rng(seed) {
  let h = 1779033703;
  for (const c of seed) h = Math.imul(h ^ c.codePointAt(0), 3432918353), (h = (h << 13) | (h >>> 19));
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}
const flat = (s) => s.normalize('NFKC').toLowerCase().replace(/[^0-9a-z가-힣]/g, '');
const words = (t) => (t.match(/(?<![\d가-힣])[가-힣]+|[A-Za-z][A-Za-z-]+|\d+(?:\.\d+)?%?/g) ?? []).filter((w) => w.length > 1);
/** 홀로 쓰여도 뜻이 있는 낱말만(풀이말·흔한 말은 뺀다) */
const DULL = /^(우리|병원|의료|환자|그대로|무엇|어떻게|먼저|확인|대한|위한|통한|통해|있는|없는|하는|되는|됩니다|합니다|주세요|하세요|때는|때|전에|해야|할까|있나|세|가지|및|등|관련|안내|모집|공고|개최|발표|the|of|and|in|for|with|to|on)$/i;
const tailRx = /(에서|에게|으로|까지|부터|처럼|보다|이나|은|는|이|가|을|를|의|에|도|만|과|와|로)$/;
const ENDS = /(다|요|나|까|면|고|며|한|된|할|될|는|던|서|려|게|지|도록|기|자|네|죠)$/;

const near = { ㅂ: 'ㅈ', ㅈ: 'ㄷ', ㄷ: 'ㄱ', ㄱ: 'ㅅ', ㅅ: 'ㄱ', ㅛ: 'ㅕ', ㅕ: 'ㅑ', ㅑ: 'ㅐ', ㅐ: 'ㅔ', ㅔ: 'ㅐ', ㅁ: 'ㄴ', ㄴ: 'ㅇ', ㅇ: 'ㄹ', ㄹ: 'ㅎ', ㅎ: 'ㄹ', ㅗ: 'ㅓ', ㅓ: 'ㅏ', ㅏ: 'ㅣ', ㅣ: 'ㅏ', ㅋ: 'ㅌ', ㅌ: 'ㅊ', ㅊ: 'ㅍ', ㅍ: 'ㅊ', ㅠ: 'ㅜ', ㅜ: 'ㅡ', ㅡ: 'ㅜ' };
const jong = (c) => (c >= '가' && c <= '힣' ? (c.charCodeAt(0) - 0xac00) % 28 : 0);

function typo(w, r) {
  if (/^[a-z]/i.test(w)) {
    const i = 1 + Math.floor(r() * (w.length - 1));
    return i + 1 < w.length ? w.slice(0, i) + w[i + 1] + w[i] + w.slice(i + 2) : w.slice(0, i) + w[i - 1];
  }
  const s = [...strokes(w)];
  for (let n = 0; n < 12; n++) {
    const i = 1 + Math.floor(r() * (s.length - 1));
    const kind = r();
    const t = [...s];
    if (kind < 0.6 && near[s[i]]) t[i] = near[s[i]];
    else if (kind < 0.8) t.splice(i, 1);
    else if (i + 1 < s.length) [t[i], t[i + 1]] = [t[i + 1], t[i]];
    const out = compose(t);
    if (out !== w && /^[가-힣]+$/.test(out)) return out;
  }
  return null;
}

/** 문제 묶음 하나를 만든다. group: tune | confirm | final */
export function autoQueries(docs, group, { feeds = 0.3 } = {}) {
  const titles = docs.map((d) => [d.id, flat(d.title)]);
  const find = (ws) => new Set(titles.filter(([, t]) => ws.every((w) => t.includes(flat(w)))).map(([id]) => id));
  const FEED = new Set(['news', 'event', 'gov', 'video', 'paper', 'benefit']);
  const out = [];
  for (const d of docs) {
    if (groupOf(d.id) !== group) continue;
    const r = rng(d.id);
    if (FEED.has(d.type) && r() > feeds) continue;
    if (d.type === 'page') continue;
    const who = FEED.has(d.type) ? '모아온글' : '직접쓴글';
    const push = (shape, q, ids) => q && ids.size && ids.size <= 40 && out.push({ who, shape, q, accept: [d.id], ids });
    push('제목그대로', d.title.slice(0, 80), new Set(titles.filter(([, t]) => t === flat(d.title)).map(([id]) => id)));

    const seen = new Set();
    const good = words(d.title)
      .map((w) => (/^[가-힣]+$/.test(w) && w.length > 2 ? w.replace(tailRx, '') : w))
      .filter((w) => w.length > 1 && !DULL.test(w) && !(w.length > 1 && ENDS.test(w) && /^[가-힣]+$/.test(w)) && !seen.has(w) && seen.add(w));
    if (good.length < 2) continue;
    const pick = (n) => {
      const s = [...good].map((w, i) => [r() * (w.length > 2 ? 1.6 : 1), i, w]).sort((a, b) => b[0] - a[0]).slice(0, n);
      return s.sort((a, b) => a[1] - b[1]).map((x) => x[2]);
    };
    const two = pick(2);
    push('두낱말', two.join(' '), find(two));
    const three = pick(Math.min(3, good.length));
    push('거꾸로', [...three].reverse().join(' '), find(three));
    const glue = two.every((w) => /^[가-힣]+$/.test(w)) ? two : null;
    if (glue) push('붙여씀', glue.join(''), find(glue));
    const long = good.find((w) => /^[가-힣]{4,}$/.test(w));
    if (long) push('띄어씀', `${long.slice(0, 2)} ${long.slice(2)}${two[0] !== long ? ` ${two[0]}` : ''}`, find([long, ...(two[0] !== long ? [two[0]] : [])]));
    const bad = [...two].sort((a, b) => b.length - a.length)[0];
    if (bad.length > 2) {
      const t = typo(bad, r);
      if (t) push('오타', two.map((w) => (w === bad ? t : w)).join(' '), find(two));
    }
    const j = ['을', '은', '이', '에서', '으로'][Math.floor(r() * 5)];
    const fit = (w) => {
      if (!/[가-힣]$/.test(w)) return w;
      const b = jong(w[w.length - 1]);
      return w + (j === '을' ? (b ? '을' : '를') : j === '은' ? (b ? '은' : '는') : j === '이' ? (b ? '이' : '가') : j === '으로' ? (b && b !== 8 ? '으로' : '로') : j);
    };
    push('조사붙임', `${two[0]} ${fit(two[1])}`, find(two));
    const h = good.filter((w) => /^[가-힣]{3,}$/.test(w)).sort((a, b) => b.length - a.length)[0];
    if (h) {
      push('자판', hangulToLatin(h).replace(/[ㄱ-ㅎㅏ-ㅣ]/g, ''), find([h]));
      if (!FEED.has(d.type)) push('초성', initials(h), find([h]));
      const s = [...strokes(h)];
      push('치는중', compose(s.slice(0, Math.max(4, Math.ceil(s.length * 0.7)))), find([h]));
    }
  }
  return out;
}
