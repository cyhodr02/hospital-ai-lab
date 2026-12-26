// 사이트 검색 — 한국어 묶음 (2026-12-25)
// 조사·어미, 띄어쓰기, 비슷한 말, 초성, 자판 실수, 오타를 여기서 다룬다.
// 낱말 모음(비슷한 말, 다른 표기, 뜻이 옅은 말)은 ko-words.ts에 따로 있다.
import type { DocType } from './types.ts';
import type { Alt, Analysis, Concept, LanguagePack, Match, Sense, Vocab } from './engine.ts';
import { distance, hangulToLatin, initials, isHangul, isSyllable, jongIndex, jungIndex, latinToHangul, parts, strokes, syllable } from './hangul.ts';
import { ALSO, EMPTY_WORDS, KIND_WORDS, REAL_WORDS, SPELLINGS, SYNONYMS, WEAK_VERBS, WEAK_WORDS } from './ko-words.ts';

// ── 1. 같은 말의 다른 표기 ──
const sameTo = new Map<string, string>();
const sameRx = new RegExp(
  SPELLINGS.flatMap(([to, from]) => from.split('|').map((v) => [to, v] as const))
    .sort((a, b) => b[1].length - a[1].length)
    .map(([to, v]) => {
      sameTo.set(v.replace(/_/g, '').replace(/\?$/, ''), to);
      const body = v.replace(/_/g, '\\s?');
      // 뒤돌아보기 (?<!)는 iOS 16.3 이하에서 검색 전체를 멈추게 하므로 쓰지 않는다.
      return /^[a-z]/.test(v) ? `\\b${body}(?![a-z])` : body;
    })
    .join('|'),
  'g'
);
const same = (m: string) => {
  const k = m.replace(/\s/g, '');
  return ` ${sameTo.get(k) ?? sameTo.get(k.replace(/s$/, '')) ?? m} `;
};

const flat = (s: string) => s.normalize('NFKC').toLowerCase();
const normalize = (s: string) => flat(s).replace(sameRx, same);

/** 숫자 바로 뒤의 단위는 숫자와 한 낱말로 본다. 그래야 '주차 요금'이 '1주차'에 걸리지 않는다. */
const UNIT = '주차|주년|주일|개월|개년|개국|개소|가지|단계|등급|분기|시간|번째|학년|병상|명|건|개|년|월|일|주|시|분|초|회|차|위|배|만|억|조|원|점|종|곳|편|쪽|장|호|급|층|세|대|인|칸|줄|번|도|%';
const TOKEN = new RegExp(String.raw`[가-힣]+|[a-z]+|\d+(?:[.,]\d+)*(?:${UNIT})?|[ㄱ-ㅎㅏ-ㅣ]+|[^\s\d\p{P}\p{S}a-z가-힣ㄱ-ㅎㅏ-ㅣ]+`, 'gu');
const unit = new RegExp(`^(?:${UNIT})$`);
const tokenize = (s: string): string[] => s.match(TOKEN) ?? [];

/** 원래 글의 위치를 지키면서 낱말로 나눈다(화면 강조용). */
function tokenizeWithPos(s: string): { w: string; map: number[] }[] {
  let text = '';
  const map: number[] = [];
  for (let i = 0; i < s.length; i++) {
    const c = flat(s[i]);
    text += c;
    for (let k = 0; k < c.length; k++) map.push(i);
  }
  let out = '';
  const pos: number[] = [];
  let last = 0;
  for (const m of text.matchAll(sameRx)) {
    const at = m.index;
    for (let k = last; k < at; k++) pos.push(map[k]);
    out += text.slice(last, at);
    const to = same(m[0]);
    out += to;
    // 바뀐 표기는 통째로 강조되도록 첫 글자와 끝 글자 위치만 쓴다.
    for (let k = 0; k < to.length; k++) pos.push(k < to.length / 2 ? map[at] : map[at + m[0].length - 1]);
    last = at + m[0].length;
  }
  out += text.slice(last);
  for (let k = last; k < text.length; k++) pos.push(map[k]);
  return [...out.matchAll(TOKEN)].map((m) => ({ w: m[0], map: pos.slice(m.index, m.index + m[0].length) }));
}

const squeeze = (s: string) => normalize(s).replace(/[^0-9a-z가-힣]/g, '');
/** 검색어의 낱자(ㄱ, ㅏ)는 NFKC를 거치면 다른 글자가 되므로 지켜 둔다. */
const normalizeQuery = (s: string) =>
  s
    .split(/([ㄱ-ㅎㅏ-ㅣ]+)/)
    .map((x, i) => (i % 2 ? x : normalize(x)))
    .join('');

// ── 2. 조사와 어미 ──
/** 이름씨 뒤에 바로 붙는 조사 */
const JOSA =
  /^(?:에서|에선|에게서|에게|에겐|한테|한텐|께서|께|엔|론|으론|까지|부터|처럼|보다|마다|조차|마저|밖에|만큼|대로|로서|으로서|로써|으로써|라도|이라도|라는|이라는|라고|이라고|라면|이라면|라서|이라서|이란|란|이나|나|이랑|랑|이며|며|이고|고|이든|든|이자|인데|인지|인가|인|이다|이었다|였다|이었습니다|였습니다|입니다|입니까|이에요|예요|이죠|죠|이지만|지만|이므로|므로|으로|로|과|와|에|의|이|가|은|는|을|를|도|만)(?:은|는|도|만|의|을|를|이|가|에|로|으로|과|와|요|이다|입니다|에서|까지|부터)?$/;
/** 조사와, 이름씨 뒤에 붙는 짧은 뒷말(부서별, 병원용, 환자들) */
const PARTICLE = new RegExp(`^(?:들)?(?:(?:일|뿐|별|용|상|간|등|측|당|씩|쯤|님)(?:은|는|도|만|의|을|를|이|가|에|로|으로|과|와|이다|입니다|에서|까지|부터)?|${JOSA.source.slice(1, -1)})?$`);
const VERBAL = /^(?:하|한|할|함|합|해|했|하였|되|된|될|됨|됩|돼|됐|시키|시킨|시킬|시킴|시켜|시켰|받|드리|드린|드릴|드려|당하|당한|당해|스러|스럽|로운|적)[가-힣]{0,5}$/;
const tails = new Map<string, number>();
/** 낱말 뒤에 붙은 것이 조사·어미면 1 가까이, 아니면 0 */
function tail(r: string): number {
  let v = tails.get(r);
  if (v === undefined) {
    v = r === '' ? 1 : r.length <= 6 && PARTICLE.test(r) ? 1 : VERBAL.test(r) ? 0.95 : 0;
    tails.set(r, v);
  }
  return v;
}
const FRONT = new Set([...'비재신미무총각타초최대']);

/** 조사·어미를 뗀 꼴들. 덜 뗀 것부터. */
function strip(w: string): string[] {
  const out: string[] = [];
  for (let k = 1; k < w.length && k <= 6; k++) if (tail(w.slice(w.length - k))) out.push(w.slice(0, w.length - k));
  return out;
}
/** 조사를 달고 나온 꼴이 여럿이면 홀로 쓰는 이름씨로 본다. */
function nounness(v: Vocab, w: string): number {
  return v.remember(`noun:${w}`, () => {
    let n = 0;
    for (const f of v.find(w)) if (f.at === 0 && (v.words[f.id].length === w.length || JOSA.test(v.words[f.id].slice(w.length)))) n++;
    return n;
  });
}
/** 이름씨에만 붙는 조사를 달고 나온 적이 있는지(사고를, 사실이). '있는지를'처럼 마디 뒤에 붙은 것은 뺀다. */
const CLAUSE = /(?:[는은던]지|[^가-힣]|는가|던가|까|기)$/;
const PURE = /^(?:을|를|이|의|에|에서|과|와|으로|로|까지|부터)$/;
function pureNoun(v: Vocab, w: string): boolean {
  if (CLAUSE.test(w) || (w.endsWith('지') && w.length > 1 && parts(w[w.length - 2])[2] > 0)) return false;
  return v.remember(`pure:${w}`, () => {
    let n = 0;
    for (const f of v.find(w)) if (f.at === 0 && PURE.test(v.words[f.id].slice(w.length))) n++;
    return n >= (w.length === 1 ? 3 : 2);
  });
}
/** 사이트 글에 이 말이 제대로 나오는지 */
const evident = (v: Vocab, p: string) => {
  for (const m of match(v, { p, w: 1 }).values()) if (m.q >= 0.45) return true;
  return false;
};

// ── 3. 풀이말(동사·형용사) ──
// 줄기마다 글에서 보이는 앞부분(틀리, 틀린, 틀릴, 틀려, 틀렸 …)과 그 뒤에 올 수 있는 말의 종류를 적어 둔다.
type End = 'open' | 'drop' | 'shut' | 'n' | 'l' | 'm' | 'b' | 'a' | 'ss';
/** 어미와 도움풀이말에 쓰이는 글자. 이 밖의 글자가 있으면 다른 낱말이 붙은 것이다(달라진에어팟). */
const E = '[다는고지게거던기네니나냐도자구든더면며려러므로시세신실십셨습은을음으어아여서야요라졌진질주줘준줄두둔둘놓버보본볼봐봤달드내낸낼났난날가간갈갔오온올왔먹쓰쓴쓸써썼있없않못했하한할함해된될되돼됐싶까군죠데만큼수록대란런럴걸건것때인입였었았겠잖답의를이에와과]';
const AFTER: Record<End, RegExp> = {
  open: new RegExp(`^(?:[다는고지게거던기네니나냐자구든더면며려러]${E}{0,6}|도록${E}{0,2}|므로|시(?:[면고는다지기더니던죠겠길]${E}{0,4})?|신[다지가데]?${E}{0,2}|실[까지게]${E}{0,2}|십${E}{2,4}|셨${E}{1,4}|세요|겠${E}{1,4})$`),
  drop: new RegExp(`^(?:[는네나냐]${E}{0,6}|시(?:[면고는다지기더던죠겠길]${E}{0,4})?|세요|십${E}{2,4})$`), // ㄹ이 빠지는 자리(만드는, 파는)
  shut: new RegExp(`^(?!으로)(?:[다는고지게거던기네니나냐자구든더습겠]${E}{0,6}|도록${E}{0,2}|[으은을음]${E}{0,6})$`),
  n: new RegExp(`^(?:[다데지가걸건]${E}{0,4})?$`),
  l: new RegExp(`^(?:[까지게걸수때만런]${E}{0,4})?$`),
  m: /^(?:[은는이가을를의에도만과와]|으로|이다|입니다|에도|까지|부터)?$/,
  b: new RegExp(`^[니시]${E}{1,4}$`),
  a: new RegExp(`^(?:[서도야요라지졌진질주줘준줄두둔둘놓버보본볼봐봤달드내낸낼나났난날가간갈갔오온올왔먹]${E}{0,6})?$`),
  ss: new RegExp(`^[다는고지던을어습네나으거음더기대]${E}{0,6}$`),
};
const SOFT_D = new Set(['묻', '듣', '걷', '깨닫', '싣']);
const SOFT_S = new Set(['짓', '낫', '붓', '잇', '긋', '젓']);
const conjugated = new Map<string, [string, End][]>();
function conjugate(stem: string): [string, End][] {
  const had = conjugated.get(stem);
  if (had) return had;
  const out: [string, End][] = [];
  const put = (f: string, e: End) => out.push([f, e]);
  const past = (f: string) => {
    put(f, 'a');
    const [x, y] = parts(f[f.length - 1]);
    put(f.slice(0, -1) + syllable(x, y, jongIndex('ㅆ')), 'ss');
  };
  const head = stem.slice(0, -1);
  const [a, b, d] = parts(stem[stem.length - 1]);
  const is = (...v: string[]) => v.some((x) => b === jungIndex(x));
  const under = (j: string) => head + syllable(a, b, jongIndex(j));
  const bare = head + syllable(a, b);
  const ah = is('ㅏ', 'ㅑ', 'ㅗ') ? '아' : '어';
  const loose = (f: string) => {
    put(f + '으', 'open');
    put(f + '은', 'n');
    put(f + '을', 'l');
    put(f + '음', 'm');
  };
  if (d === 0) {
    put(stem, 'open');
    put(under('ㄴ'), 'n');
    put(under('ㄹ'), 'l');
    put(under('ㅁ'), 'm');
    put(under('ㅂ'), 'b');
    if (stem.endsWith('하')) {
      past(head + '해');
      past(stem + '여');
    } else if (is('ㅡ')) {
      const prev = head ? parts(head[head.length - 1]) : [0, -1, 0];
      const v = jungIndex([jungIndex('ㅏ'), jungIndex('ㅑ'), jungIndex('ㅗ')].includes(prev[1]) ? 'ㅏ' : 'ㅓ');
      past(head + syllable(a, v)); // 바쁘 → 바빠, 따르 → 따라
      if (stem.endsWith('르') && head && !prev[2]) past(head.slice(0, -1) + syllable(prev[0], prev[1], jongIndex('ㄹ')) + syllable(a, v)); // 다르 → 달라
    } else {
      const to = { ㅣ: 'ㅕ', ㅜ: 'ㅝ', ㅗ: 'ㅘ', ㅚ: 'ㅙ' } as Record<string, string>;
      const from = Object.keys(to).find((x) => is(x));
      past(from ? head + syllable(a, jungIndex(to[from])) : stem);
      if (!is('ㅏ', 'ㅓ')) past(stem + ah);
    }
  } else if (d === jongIndex('ㄹ')) {
    put(stem, 'open');
    put(stem, 'l');
    put(bare, 'drop');
    put(under('ㄴ'), 'n');
    put(under('ㄻ'), 'm');
    put(under('ㅂ'), 'b');
    past(stem + ah);
  } else {
    put(stem, 'shut');
    past(stem + ah);
    if (d === jongIndex('ㅂ')) {
      put(bare + '우', 'open');
      put(bare + '운', 'n');
      put(bare + '울', 'l');
      put(bare + '움', 'm');
      past(bare + '워');
    }
    if (SOFT_D.has(stem)) {
      past(under('ㄹ') + ah);
      loose(under('ㄹ'));
    }
    if (SOFT_S.has(stem)) {
      past(bare + ah);
      loose(bare);
    }
  }
  conjugated.set(stem, out);
  return out;
}

/** 낱말 모음에 나온 풀이말: 앞부분 꼴 → 줄기 */
const heads = new Map<string, [string, End][]>();
const learn = (stem: string) => {
  for (const [f, e] of conjugate(stem)) {
    const list = heads.get(f) ?? [];
    if (!list.some(([s, x]) => s === stem && x === e)) heads.set(f, [...list, [stem, e]]);
  }
};
/** 풀이말의 줄기를 찾는다(빠뜨렸는지 → 빠뜨리). 모음에 없는 말이면 null. */
function lemma(w: string): string | null {
  for (let k = Math.min(w.length, 6); k > 0; k--) {
    const rest = w.slice(k);
    for (const [stem, e] of heads.get(w.slice(0, k)) ?? []) if (AFTER[e].test(rest)) return stem;
  }
  return null;
}

/** 모음에 없는 풀이말의 줄기 후보. 어미를 떼고, 줄어든 꼴을 되돌려 본다. */
const ENDING =
  /(?:습니다|습니까|니다|나요|까요|어요|아요|여요|해요|려면|으려면|려고|으려고|지만|는데|은데|도록|거나|면서|으면서|으면|면|어서|아서|여서|서|어도|아도|여도|도|어야|아야|야|하죠|죠|네요|세요|으세요|기|게|지|는|은|을|고|며|던|자|라|다|요|어|아)$/;
function roots(w: string): string[] {
  const seen = new Set<string>();
  const todo = [w];
  for (let k = 0; k < todo.length && k < 12; k++) {
    const x = todo[k];
    if (seen.has(x)) continue;
    seen.add(x);
    const m = x.match(ENDING);
    if (m && x.length > m[0].length) todo.push(x.slice(0, -m[0].length));
  }
  const out = new Set<string>();
  for (const x of seen) {
    const head = x.slice(0, -1);
    const [a, b, d] = parts(x[x.length - 1]);
    if (![0, ...['ㄴ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅆ'].map(jongIndex)].includes(d)) {
      out.add(x);
      continue;
    }
    if (d === jongIndex('ㄹ') || d === 0) out.add(x);
    out.add(head + syllable(a, b));
    const back: Record<string, string> = { ㅕ: 'ㅣ', ㅝ: 'ㅜ', ㅘ: 'ㅗ', ㅙ: 'ㅚ', ㅓ: 'ㅡ', ㅏ: 'ㅡ' };
    for (const [from, to] of Object.entries(back)) if (b === jungIndex(from)) out.add(head + syllable(a, jungIndex(to)));
  }
  return [...out].filter((r) => conjugate(r).some(([f, e]) => w.startsWith(f) && AFTER[e].test(w.slice(f.length))));
}
/** 한 글자 줄기는 이름씨의 앞 글자와 헷갈리기 쉽다(아기 → 아다). 실제로 있는 것만 짐작한다. */
const ONE_STEM = new Set(
  '가 갈 감 갖 갚 걷 걸 겪 굳 굽 굶 긁 긋 길 깊 까 깎 깔 깨 꺼 꺾 꼬 꽂 꾸 끄 끊 끌 끓 끼 나 날 남 낫 낡 낮 낳 내 널 넓 넘 넣 녹 놀 놓 누 눕 늘 늙 늦 닦 달 닮 담 닿 대 덥 덮 데 돌 돋 돕 두 들 듣 따 떠 떨 떼 뚫 뛰 뜨 뜯 띄 막 말 맑 맞 맡 매 맵 맺 먹 멀 메 묶 묻 물 밀 믿 밝 밟 받 뱉 벌 벗 베 보 볶 부 불 붓 붙 비 빌 빗 빚 빠 빨 빼 뽑 뻗 사 살 삶 새 서 섞 세 솟 숨 쉬 쉽 싣 싫 심 싸 쌓 썩 썰 쏘 쏟 쓰 쓸 씹 씻 앉 알 앓 얇 얕 얹 얻 얼 엎 엮 열 오 옅 옮 울 웃 읊 읽 잃 입 잇 잊 자 작 잡 재 저 적 젊 접 젓 젖 졸 좁 주 죽 줄 줍 쥐 지 집 짓 짙 짜 짧 째 쪼 쫓 찌 찍 찢 차 찾 참 채 추 춥 취 치 켜 크 키 타 터 토 튀 트 파 팔 퍼 펴 푸 품 풀 피 해 헐 휘'.split(
    ' '
  )
);
/** 글에 가장 많이 나오는 줄기를 고른다. */
function guessVerb(v: Vocab, w: string): string | null {
  let best: string | null = null;
  let most = 1;
  for (const r of roots(w)) {
    if (r.length === 1 && !ONE_STEM.has(r)) continue;
    const n = match(v, { p: r, w: 1, how: 'verb' }).size;
    if (n > most || (n === most && n > 1 && best && r.length > best.length)) {
      best = r;
      most = n;
    }
  }
  return best;
}

// ── 4. 낱말 맞춰 보기 ──
function matchWord(v: Vocab, p: string): Map<number, Match> {
  const out = new Map<number, Match>();
  const n = p.length;
  const latin = /^[a-z]+$/.test(p);
  const hangul = isHangul(p);
  for (const { id, at } of v.find(p)) {
    const w = v.words[id];
    let q = 0;
    const right = w.slice(at + n);
    if (!hangul) {
      if (at === 0) q = right === '' ? 1 : !latin ? (unit.test(right) ? 0.85 : 0) : n >= 3 && /^e?s$/.test(right) ? 0.95 : n >= 3 ? 0.55 : 0;
    } else if (n === 1) {
      if (at === 0) q = right === '' || JOSA.test(right) ? 1 : 0;
    } else {
      const left = w.slice(0, at);
      const t = tail(right);
      if (at === 0) {
        if (t) q = t;
        else {
          const known = right.length > 1 && (v.has(right) || strip(right).some((s) => s.length > 1 && v.has(s)));
          q = n === 2 ? (known ? 0.7 : right.length === 1 ? 0.6 : 0.35) : known ? 0.9 : 0.8;
        }
      } else if (n >= 3) q = t ? 0.85 : 0.7;
      else if (JOSA.test(p.slice(1)) && v.has(left + p[0])) q = 0; // 안내문+과는 '문과'가 아니다
      else if (left.length > 1 && v.has(left)) q = t ? 0.6 : 0.45;
      else if (left.length === 1 && FRONT.has(left) && t) q = 0.45;
    }
    if (q) out.set(id, { q, at, len: n });
  }
  return out;
}
/** 풀이말: 줄기가 같은 꼴(틀리 → 틀린, 틀려도, 틀렸다) */
function matchVerb(v: Vocab, stem: string): Map<number, Match> {
  const out = new Map<number, Match>();
  for (const [f, e] of conjugate(stem)) {
    for (const { id, at } of v.find(f)) {
      if (at !== 0 || out.has(id)) continue;
      const w = v.words[id];
      const right = w.slice(f.length);
      if (!AFTER[e].test(right)) continue;
      // 이름씨로 굳은 말(지치다 ↔ 지침, 알리다 ↔ 알림)
      if (e === 'm' && (f.length === 1 || pureNoun(v, f))) continue;
      // 한 글자 줄기는 이름씨와 겹치기 쉽다(사다 ↔ 사고, 사실, 사라지다).
      if (stem.length === 1 && (w.length === 1 || pureNoun(v, w.slice(0, 2)) || nounness(v, w) > 2 || (e === 'a' && f === stem && !/^[서도야요]/.test(right)))) continue;
      out.set(id, { q: 1, at: 0, len: f.length });
    }
  }
  return out;
}
/** 치다 만 말: 낱자 순서가 이렇게 시작하는 낱말 */
function matchStart(v: Vocab, p: string): Map<number, Match> {
  const out = new Map<number, Match>();
  const keys = strokes(p);
  let head = '';
  for (const c of p) {
    if (!isSyllable(c)) break;
    head += c;
  }
  // 마지막 음절은 받침이 다음 글자로 넘어갈 수 있으니 떼고 찾는다.
  const base = head.length === p.length ? head.slice(0, -1) : head;
  if (!base) return out;
  for (const { id, at } of v.find(base)) {
    if (at === 0 && v.words[id].length > base.length && strokes(v.words[id].slice(0, p.length + 1)).startsWith(keys)) out.set(id, { q: 0.85, at: 0, len: v.words[id].length });
  }
  return out;
}
/** 초성: 낱말의 초성이 이렇게 생긴 것 */
function matchInitials(v: Vocab, p: string): Map<number, Match> {
  const out = new Map<number, Match>();
  for (const { id, at } of v.find(p, true)) {
    if (at !== 0) continue;
    const w = v.words[id];
    if (!isHangul(w.slice(0, p.length))) continue;
    const right = w.slice(p.length);
    const q = right === '' ? 1 : PARTICLE.test(right) ? 0.95 : 0.5;
    out.set(id, { q, at: 0, len: p.length });
  }
  return out;
}
const MATCHERS = { word: matchWord, verb: matchVerb, start: matchStart, initial: matchInitials };
function match(v: Vocab, a: Alt): Map<number, Match> {
  const how = a.how ?? 'word';
  return v.remember(`${how}:${a.p}`, () => MATCHERS[how](v, a.p));
}

// ── 5. 비슷한 말 ──
/** 모음에 적힌 표현 하나를 찾을 꼴로 바꾼다. '~다'로 끝나면 풀이말이다(잘못되다처럼 하다·되다가 붙은 말은 앞의 이름씨로 본다). */
function sense(term: string, w: number): Sense {
  const t = tokenize(normalize(term));
  return {
    w,
    label: term,
    of: t.map((x, i) => {
      if (i < t.length - 1 || !/다$/.test(x) || x.length < 2) return [{ p: x, w: 1 }];
      const noun = x.match(/^(.{2,})(?:하|되)다$/);
      return noun ? [{ p: noun[1], w: 1 }] : [{ p: x.slice(0, -1), w: 1, how: 'verb' as const }];
    }),
  };
}
/** 찾는 말 → 비슷한 말과 가까운 정도. 찾을 꼴로 바꾸는 일은 실제로 찾을 때 한다(검색을 여는 시간을 줄이려고). */
const nearby = new Map<string, Map<string, number>>();
const link = (key: string, to: string, w: number) => {
  let list = nearby.get(key);
  if (!list) nearby.set(key, (list = new Map()));
  if (!list.has(to)) list.set(to, w / 100);
};
for (const [w, line] of SYNONYMS) {
  const words = line.split(' = ');
  for (const x of words) {
    const key = squeeze(x);
    for (const y of words) if (x !== y) link(key, y, w);
  }
}
for (const [w, line] of ALSO) {
  const [from, to] = line.split(' > ');
  const key = squeeze(from);
  for (const y of to.split(', ')) link(key, y, w);
}
const similar = (key: string): Sense[] => [...(nearby.get(key) ?? [])].map(([to, w]) => sense(to, w));
const weak = new Map<string, number>();
for (const [w, line] of WEAK_VERBS) for (const x of line.split(' ')) if (x.endsWith('다')) weak.set(x.slice(0, -1), w);
for (const k of [...nearby.keys()]) if (k.length > 1 && k.endsWith('다')) learn(k.slice(0, -1));
for (const k of weak.keys()) if (k) learn(k);

const widen = (c: Concept, key: string) => {
  for (const s of similar(key)) if (!c.senses.some((x) => x.label === s.label)) c.senses.push(s);
};

const EMPTY = new Set(EMPTY_WORDS.split(' '));
const FAINT = new Set(WEAK_WORDS.split(' '));
const REAL = new Set(REAL_WORDS.split(' '));
const KIND = new Map(Object.entries(KIND_WORDS).map(([k, t]) => [k, t.split(' ') as DocType[]]));

// ── 6. 붙여 쓴 말 나누기 ──
function split(v: Vocab, w: string): string[] | null {
  const n = w.length;
  if (n < 4 || n > 24) return null;
  const best: ({ s: number; cut: string[] } | null)[] = [{ s: 0, cut: [] }];
  for (let i = 1; i <= n; i++) {
    best[i] = null;
    for (let j = Math.max(0, i - 8); j < i - 1; j++) {
      const b = best[j];
      if (!b || (j === 0 && i === n)) continue;
      const x = w.slice(j, i);
      let word = x;
      let k = JOSA.test(x) ? 0 : nounness(v, x);
      if (!k && i === n) {
        // 마지막 조각에는 조사가 붙을 수 있다.
        for (const s of strip(x)) if (s.length > 1 && nounness(v, s) > 1) {
          word = s;
          k = 1;
          break;
        }
      }
      if (!k) continue;
      const s = b.s + Math.pow(word.length, 1.5) * (k > 1 ? 1 : 0.7) - 0.8;
      if (!best[i] || best[i]!.s < s) best[i] = { s, cut: [...b.cut, word] };
    }
  }
  return best[n]?.cut ?? null;
}

// ── 7. 오타 ──
interface Entry {
  w: string;
  s: string;
  n: number;
  /** 다른 표기로 적힌 말이면 사이트에서 쓰는 표기(챗지피티 → chatgpt) */
  to?: string;
}
/** 오타를 고칠 때 견줘 볼 말: 제목·요약 등에 나온 낱말의 조사 뗀 꼴과 낱말 모음 */
const lexicon = (v: Vocab) => v.remember('lexicon', () => makeLexicon(v), true);
function makeLexicon(v: Vocab): Entry[] {
  const n = new Map<string, number>();
  v.words.forEach((w, id) => {
    if (w.length < 2 || !(isHangul(w) || /^[a-z]{3,}$/.test(w))) return;
    if (EMPTY.has(w) || FAINT.has(w) || JOSA.test(w)) return;
    const p = v.post[id];
    let c = 0;
    for (let k = 0; k < p.length; k += 2) if (p[k] % 8 !== 5) c++;
    if (!c) return;
    const base = isHangul(w) ? strip(w).filter((s) => s.length > 1 && v.has(s)).pop() ?? w : w;
    if (!EMPTY.has(base) && !FAINT.has(base)) n.set(base, (n.get(base) ?? 0) + c);
  });
  for (const key of nearby.keys()) if (key.length > 1 && !n.has(key)) n.set(key, 1);
  const out: Entry[] = [...n].map(([w, c]) => ({ w, s: strokes(w), n: c }));
  for (const [from, to] of sameTo) out.push({ w: from, s: strokes(from), n: 3, to });
  return out;
}
const spelled = (x: Entry, w: number): Sense => (x.to ? sense(x.to, w) : { w, label: x.w, of: [[{ p: x.w, w: 1 }]] });

function fix(v: Vocab, w: string, alone: boolean): { senses: Sense[]; d: number; top: Entry } | null {
  const s = strokes(w);
  const limit = s.length <= 3 ? 0 : s.length <= 4 ? (alone ? 0.4 : 0.8) : s.length <= 6 ? 0.8 : s.length <= 9 ? 1.2 : s.length <= 13 ? 1.9 : 2.6;
  if (!limit) return null;
  const found: { x: Entry; d: number }[] = [];
  for (const x of lexicon(v)) {
    if (Math.abs(x.s.length - s.length) > 3) continue;
    const d = distance(s, x.s, limit);
    if (d < Infinity) found.push({ x, d });
  }
  if (!found.length) return null;
  found.sort((a, b) => a.d - b.d || b.x.n - a.x.n);
  const min = found[0].d;
  const senses = found
    .filter((f) => f.d <= min + 0.4)
    .slice(0, 5)
    .map((f) => spelled(f.x, Math.max(0.5, 0.95 - f.d * (s.length <= 6 ? 0.3 : 0.2))));
  return { senses, d: min / s.length, top: found[0].x };
}
/** 다른 표기를 치다 만 말(보건복 → 복지부) */
function halfSpelled(p: string): Sense | null {
  const keys = strokes(p);
  for (const [from, to] of sameTo) if (from.length > p.length - 1 && strokes(from).startsWith(keys)) return sense(to, 0.9);
  return null;
}

// ── 8. 검색어 읽기 ──
const one = (p: string, w = 1): Sense => ({ w, label: p, of: [[{ p, w: 1 }]] });
const known = (key: string) => nearby.has(key) || KIND.has(key);

/** 이름씨 끝 글자와 헷갈릴 일이 없는 조사(진료과의 '과'처럼 헷갈리는 한 글자 조사는 뺀다) */
const CLEAR = /^(?:을|를|은|는|에서|에게|한테|으로|까지|부터|처럼|보다|마다|이라|라는|라고|입니|이다|이에|에는|에도|에만|에의|로는|로도|와는|과는|이나|이며|이란|들)/;

/** 뜻이 옅은 한 글자 말에 조사가 붙은 꼴. 나이·내과·지도처럼 이름씨인 것과 가르려고 따로 적는다. */
const HOLLOW = /^(?:것[이도과의]|때[도의]|수도|[제내]가|[나저그][도의와]|그가|다가|네가|거[가도의]|등[이의과도])$/;

function hangulConcept(v: Vocab, w: string, last: boolean, alone: boolean): Concept[] {
  const stem = known(w) ? null : lemma(w);
  // 한 글자 말에 조사가 붙은 것(돈은, 답이, 번도)
  if (w.length <= 4 && !known(w) && !(stem && stem.length > 1) && JOSA.test(w.slice(1))) {
    const s = w[0];
    if (nearby.has(s)) {
      const c: Concept = { label: s, w: 0.8, senses: [one(s)], types: KIND.get(s) };
      widen(c, s);
      return [c];
    }
    if (!pureNoun(v, w)) {
      if (EMPTY.has(s) && (HOLLOW.test(w) || !/^[이과도의로가와]$/.test(w.slice(1)))) return [{ label: w, w: 0.05, senses: [one(w)] }];
      if (!stem && !EMPTY.has(s) && PURE.test(w.slice(1)) && pureNoun(v, s) && !strip(w).some((x) => x.length > 1 && pureNoun(v, x))) return [{ label: s, w: 0.4, senses: [one(s)] }];
    }
  }
  const cands = [w, ...strip(w).filter((s) => s.length > 1)];
  const clean = cands.slice(1).filter((x) => CLEAR.test(w.slice(x.length)) && JOSA.test(w.slice(x.length)) && nounness(v, x) >= 3).pop();
  if (clean && !known(w)) cands.unshift(clean);
  // 바르게 쓴 말인데 사이트에 없으면, 비슷하게 생긴 다른 말로 바꾸지 않는다.
  const real = cands.find((x) => REAL.has(x));
  if (real && !known(real) && !evident(v, real)) return [{ label: real, w: 1, senses: [one(real)] }];
  const make = (label: string, senses: Sense[], weight = 1): Concept => {
    const c: Concept = { label, w: weight, senses };
    widen(c, label);
    if (KIND.has(label)) c.types = KIND.get(label);
    return c;
  };

  // 풀이말. 한 글자 줄기는 이름씨와 겹치기 쉬워(사다 ↔ 사고) 이름씨를 먼저 본다.
  const solid = cands.find((x) => known(x) || (nounness(v, x) >= 3 && (!stem || pureNoun(v, x))));
  if (stem && (stem.length > 1 || !solid)) {
    const light = weak.get(stem);
    if (light !== undefined) return [{ label: w, w: light, senses: [one(w)] }];
    const c = make(`${stem}다`, [{ w: 1, label: w, of: [[{ p: stem, w: 1, how: 'verb' }]] }], 0.7);
    return [c];
  }

  // 이름씨
  const noun = cands.find((x) => known(x)) ?? solid ?? cands.find((x) => nounness(v, x) >= 2) ?? cands.find((x) => v.has(x) || (JOSA.test(w.slice(x.length)) && nounness(v, x) > 0));
  if (noun) {
    const c = make(noun, [{ w: 1, label: noun, of: [noun === w ? [{ p: w, w: 1 }] : [{ p: noun, w: 1 }, { p: w, w: 1 }]] }]);
    const cut = split(v, noun);
    if (cut && cut.length > 1) {
      if (!evident(v, noun) && !nearby.has(noun)) return cut.map((p) => make(p, [one(p), one(w)]));
      c.senses.push({ w: 0.85, label: noun, of: cut.map((p) => [{ p, w: 1 }]) });
      // 조각이 다시 나뉘면 그렇게 띄어 쓴 글도 본다(환자+안전사고 → 환자+안전+사고).
      const fine = cut.flatMap((p) => split(v, p) ?? [p]);
      if (fine.length > cut.length) c.senses.push({ w: 0.8, label: noun, of: fine.map((p) => [{ p, w: 1 }]) });
      c.parts = fine;
    }
    if (evident(v, noun) || nearby.has(noun)) return [c];
  }
  // 앞에 한 글자가 붙은 말(재허가, 총비용)
  const rest = cands.map((x) => x.slice(1)).find((x) => FRONT.has(w[0]) && x.length > 1 && (known(x) || nounness(v, x) >= 3));
  if (rest && !evident(v, w)) return [make(rest, [one(w), { ...one(rest), w: 0.9 }])];

  // 사이트에 드물거나 처음 보는 말. 맨 뒤라면 아직 치는 중일 수 있다.
  const half: Alt = { p: w, w: 1, how: 'start' };
  if (last && !evident(v, w) && match(v, half).size) return [{ label: w, w: 1, senses: [{ w: 1, label: w, of: [[half]] }] }];
  const cut = split(v, w);
  if (cut && cut.length > 1) return cut.map((p) => make(p, [one(p), one(w)]));
  const verb = guessVerb(v, w);
  if (verb) return [make(`${verb}다`, [{ w: 1, label: w, of: [[{ p: verb, w: 1, how: 'verb' }, { p: w, w: 1 }]] }], 0.5)];
  const seen = cands.find((x) => evident(v, x));
  if (seen) return [make(seen, [one(seen)])];
  if (last) {
    const spell = halfSpelled(w);
    if (spell) return [{ label: w, w: 1, senses: [spell] }];
  }
  let best: ReturnType<typeof fix> = null;
  for (const x of cands) {
    const f = fix(v, x, alone);
    if (f && (!best || f.d < best.d - 0.02)) best = f;
  }
  if (best) {
    const c: Concept = { label: w, w: 1, senses: best.senses, fixed: best.senses.length };
    if (!best.top.to) widen(c, best.top.w);
    return [c];
  }
  // 앞부분만 아는 말(어미에 오타가 있거나 처음 보는 꼴)
  for (let k = w.length - 1; k >= 2 && w.length - k <= 3; k--) {
    const x = w.slice(0, k);
    if (nounness(v, x) >= 3) return [make(x, [one(x, 0.6)], 0.8)];
  }
  // 끝내 모르는 말. 풀이말처럼 생겼으면 가볍게 본다.
  return [{ label: w, w: /(?:[요까다죠네]|는데|나요|니까|려고|해서|하면|으면|어서|아서)$/.test(w) && w.length > 2 ? 0.3 : 1, senses: [one(w)] }];
}

/** 검색어 전체가 자판이 바뀐 채 친 말인지 보고 되돌린다. */
function retype(raw: string, v: Vocab): string | null {
  const words = raw.split(/\s+/).filter(Boolean);
  let changed = false;
  const out = words.map((w) => {
    if (/^[A-Za-z]{3,}$/.test(w)) {
      const low = w.toLowerCase();
      if (v.find(low).some((f) => f.at === 0) || nearby.has(low)) return w;
      const h = latinToHangul(w);
      if (!isHangul(h) || h.length < 2) return w;
      const sure = known(h) || nounness(v, h) || lemma(h) || strip(h).some((s) => s.length > 1 && nounness(v, s) > 1) || evident(v, h) || split(v, h) || guessVerb(v, h);
      // 쌍자음을 못 살린 경우까지 본다(dlstndlsrp → 인수인게 → 인수인계).
      const close = sure ? null : fix(v, h, true);
      if (sure || (close && close.d <= 0.1)) {
        changed = true;
        return h;
      }
      return w;
    }
    if (/[ㄱ-ㅎㅏ-ㅣ]/.test(w) && !/^[ㄱ-ㅎ]+$/.test(w)) {
      const e = hangulToLatin(w);
      if (/^[a-z]{2,}$/.test(e) && (v.has(e) || nearby.has(e))) {
        changed = true;
        return e;
      }
      return w;
    }
    if (isHangul(w) && !evident(v, w) && !strip(w).some((s) => evident(v, s))) {
      const e = hangulToLatin(w);
      if (/^[a-z]{3,}$/.test(e) && v.has(e)) {
        changed = true;
        return e;
      }
    }
    return w;
  });
  return changed ? out.join(' ') : null;
}

/** 앞말을 거들 뿐인 풀이말인지(보여 주기, 꺼 버려요, 믿을 만해). '갱신 주기'처럼 앞말이 이름씨면 아니다. */
const HELPER = new Set(['주', '보', '두', '놓', '버리', '내', '드리', '가', '오', '있', '지']);
function helps(v: Vocab, prev: string, w: string): boolean {
  if (!isHangul(prev) || !isHangul(w)) return false;
  const [, vowel, end] = parts(prev[prev.length - 1]);
  if (end || ![...'ㅏㅓㅕㅐㅘㅝㅙ'].some((x) => jungIndex(x) === vowel)) return false;
  const stem = lemma(w);
  if (!stem || !HELPER.has(stem)) return false;
  return prev.length === 1 ? lemma(prev) !== null : !known(prev) && !pureNoun(v, prev) && (lemma(prev) !== null || guessVerb(v, prev) !== null);
}

function analyze(query: string, v: Vocab): Analysis {
  let raw = query.normalize('NFC').trim().slice(0, 80);
  const out: Analysis = { concepts: [], exact: [] };
  if (!raw) return out;
  const re = retype(raw, v);
  if (re) {
    out.retyped = { from: raw, to: re };
    raw = re;
  }
  const tokens = tokenize(normalizeQuery(raw));
  const alone = tokens.filter((t) => !EMPTY.has(t)).length <= 1;
  /** 검색어의 몇 번째 낱말에서 나온 뜻인지 */
  const from: Concept[][] = tokens.map(() => []);
  tokens.forEach((w, i) => {
    const last = i === tokens.length - 1;
    const push = (...c: Concept[]) => from[i].push(...c);
    if (/^[ㄱ-ㅎ]+$/.test(w)) {
      const prev = tokens[i - 1];
      if (w.length >= 2) {
        const c: Concept = { label: w, w: 1, senses: [{ w: 1, label: w, of: [[{ p: w, w: 1, how: 'initial' }]] }] };
        for (const [x, to] of sameTo) {
          const k = initials(x);
          if (k === w || (w.length > 2 && k.startsWith(w))) c.senses.push(sense(to, k === w ? 0.95 : 0.8));
        }
        if (w.length >= 4) c.name = w;
        push(c);
      } else if (last && prev && isHangul(prev)) {
        const half: Alt = { p: prev + w, w: 1, how: 'start' };
        const spell = match(v, half).size ? { w: 1, label: prev + w, of: [[half]] } : halfSpelled(prev + w);
        if (spell) {
          from[i - 1] = [];
          push({ label: prev + w, w: 1, senses: [spell] });
        }
      }
      return;
    }
    if (/^[ㅏ-ㅣ]+$/.test(w)) return;
    if (i > 0 && /^[\da-z]/.test(tokens[i - 1]) && JOSA.test(w)) return; // 3월+부터, 챗GPT+한테
    // '쓰는 법'의 법은 방법이고, 'AI 법'의 법은 법률이다.
    const way = i > 0 && w[0] === '법' && tokens[i - 1].endsWith('는') && (w.length === 1 || JOSA.test(w.slice(1)));
    if (EMPTY.has(w) || way || (i > 0 && helps(v, tokens[i - 1], w))) return push({ label: w, w: 0.05, senses: [one(w)], types: KIND.get(w) });
    if (FAINT.has(w)) return push({ label: w, w: 0.35, senses: [one(w)] });
    const bare = known(w) || pureNoun(v, w) ? undefined : strip(w).find((x) => x.length > 1 && JOSA.test(w.slice(x.length)) && (EMPTY.has(x) || FAINT.has(x)));
    if (bare) return push({ label: bare, w: EMPTY.has(bare) ? 0.05 : 0.35, senses: [one(bare)] });
    if (isHangul(w)) {
      if (w.length > 1) return push(...hangulConcept(v, w, last, alone));
      const stem = nearby.has(w) ? null : lemma(w);
      if (stem) return push({ label: w, w: weak.get(stem) ?? 0.3, senses: [one(w)] });
      const c: Concept = { label: w, w: nearby.has(w) ? 0.8 : last ? 0.5 : 0.4, senses: [one(w)], types: KIND.get(w) };
      widen(c, w);
      if (last && tokens.length > 1 && !c.types && !nearby.has(w)) c.senses.push({ w: 0.6, label: w, of: [[{ p: w, w: 1, how: 'start' }]] });
      return push(c);
    }
    const c: Concept = { label: w, w: /^\d/.test(w) ? 0.8 : 1, senses: [one(w)] };
    if (nearby.has(w)) widen(c, w);
    else if (/^[a-z]{4,}$/.test(w) && !match(v, { p: w, w: 1 }).size) {
      const f = fix(v, w, alone);
      if (f) {
        c.senses = f.senses;
        c.fixed = f.senses.length;
        if (!f.top.to) widen(c, f.top.w);
      }
    }
    push(c);
  });

  // 띄어 쓴 표현(성능 저하, 인수 인계, 이어 읽기)을 한 말로도 본다.
  const names = (i: number) => [tokens[i], ...from[i].map((c) => c.label), ...strip(tokens[i])].filter((x, k, l) => x && l.indexOf(x) === k);
  for (let i = 0; i + 1 < tokens.length; i++) {
    for (const size of [3, 2]) {
      if (i + size > tokens.length) continue;
      const front = tokens.slice(i, i + size - 1).join('');
      // 붙여 쓴 말은 뒤쪽 조각과도 이어 본다(환자안전사고 보고 → 안전사고보고, 사고보고).
      const piece = size === 2 ? from[i].flatMap((c) => (c.parts ?? []).slice(1).map((_, k, l) => l.slice(k).join(''))) : [];
      const after = names(i + size - 1);
      const join = after.map((x) => front + x);
      const cover = from.slice(i, i + size).flat();
      const key = [...join, ...piece.flatMap((a) => after.map((x) => a + x))].find((x) => nearby.has(x));
      if (key) for (const c of cover) if (c.w >= 0.3) for (const s of similar(key)) c.senses.push(s);
      const kind = join.find((x) => KIND.has(x));
      if (kind) for (const c of cover) c.types = KIND.get(kind);
      const word = isHangul(front) ? join.find((x) => x.length >= 3 && isHangul(x) && nounness(v, x) > 0) : undefined;
      if (word) for (const c of cover) if (c.w >= 0.3 || cover.every((x) => x.w < 0.3)) c.senses.push(one(word));
    }
  }

  out.concepts = from.flat();
  // 모두 뜻이 옅은 말이면 그대로 찾는다.
  if (out.concepts.length && out.concepts.every((c) => c.w <= 0.35)) for (const c of out.concepts) c.w = 1;
  // '뉴스', '논문'은 맨 뒤에 올 때만 종류를 고르는 말로 본다. 앞에 오면 찾는 내용일 수 있다(논문에 AI 표시).
  const main = out.concepts.filter((c) => !c.types && c.w >= 0.36);
  if (main.length) for (const c of out.concepts) if (c.types && from[from.length - 1].includes(c)) c.w = Math.min(c.w, 0.4);

  const exact = new Set<string>([squeeze(raw)]);
  exact.add(squeeze(out.concepts.filter((c) => c.w >= 0.36).map((c) => c.label).join('')));
  exact.add(squeeze(main.map((c) => c.label).join('')));
  out.exact = [...exact].filter((x) => x.length > 1);

  if (out.concepts.some((c) => c.types?.includes('term'))) out.boost = { term: 1.4 };
  else if (/(이란|란)\s*\??$|뭐예요|뭐에요|뭔가요|무엇인가요|무슨 뜻/.test(raw)) out.boost = { term: 1.5 };
  else if (/(나요|까요|가요|어요|아요|해요|돼요|죠|\?)\s*\??$/.test(raw)) out.boost = { faq: 1.1 };
  return out;
}

export const ko: LanguagePack = { normalize, tokenize, tokenizeWithPos, squeeze, shadow: initials, match, analyze };
