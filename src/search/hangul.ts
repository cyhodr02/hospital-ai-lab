// 사이트 검색 — 한글 다루기 (2026-12-25)
// 초성 뽑기, 자판으로 친 낱자로 풀기, 한/영 자판 바꾸기, 오타 거리 재기.

const CHO = [...'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'];
const JUNG = [...'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'];
const JONG = ['', ...'ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ'];
const BASE = 0xac00;

/** 두 번에 나눠 치는 낱자 */
const SPLIT: Record<string, string> = {
  ㅘ: 'ㅗㅏ', ㅙ: 'ㅗㅐ', ㅚ: 'ㅗㅣ', ㅝ: 'ㅜㅓ', ㅞ: 'ㅜㅔ', ㅟ: 'ㅜㅣ', ㅢ: 'ㅡㅣ',
  ㄳ: 'ㄱㅅ', ㄵ: 'ㄴㅈ', ㄶ: 'ㄴㅎ', ㄺ: 'ㄹㄱ', ㄻ: 'ㄹㅁ', ㄼ: 'ㄹㅂ', ㄽ: 'ㄹㅅ', ㄾ: 'ㄹㅌ', ㄿ: 'ㄹㅍ', ㅀ: 'ㄹㅎ', ㅄ: 'ㅂㅅ',
};
const MERGE: Record<string, string> = Object.fromEntries(Object.entries(SPLIT).map(([k, v]) => [v, k]));

/** 두벌식 자판 */
const KEY: Record<string, string> = {
  q: 'ㅂ', w: 'ㅈ', e: 'ㄷ', r: 'ㄱ', t: 'ㅅ', y: 'ㅛ', u: 'ㅕ', i: 'ㅑ', o: 'ㅐ', p: 'ㅔ',
  a: 'ㅁ', s: 'ㄴ', d: 'ㅇ', f: 'ㄹ', g: 'ㅎ', h: 'ㅗ', j: 'ㅓ', k: 'ㅏ', l: 'ㅣ',
  z: 'ㅋ', x: 'ㅌ', c: 'ㅊ', v: 'ㅍ', b: 'ㅠ', n: 'ㅜ', m: 'ㅡ',
  Q: 'ㅃ', W: 'ㅉ', E: 'ㄸ', R: 'ㄲ', T: 'ㅆ', O: 'ㅒ', P: 'ㅖ',
};
const UNKEY: Record<string, string> = Object.fromEntries(Object.entries(KEY).map(([k, v]) => [v, k.toLowerCase()]));

export const isSyllable = (c: string) => c >= '가' && c <= '힣';
export const isHangul = (s: string) => /^[가-힣]+$/.test(s);

/** 음절 하나를 [초성, 중성, 종성] 번호로 나눈다. */
export function parts(c: string): [number, number, number] {
  const n = c.charCodeAt(0) - BASE;
  return [Math.floor(n / 588), Math.floor((n % 588) / 28), n % 28];
}
export const syllable = (cho: number, jung: number, jong = 0) => String.fromCharCode(BASE + (cho * 21 + jung) * 28 + jong);
export const jungIndex = (v: string) => JUNG.indexOf(v);
export const jongIndex = (c: string) => JONG.indexOf(c);

/** 글자마다 초성만 남긴다. 길이가 원래와 같다(인수인계 → ㅇㅅㅇㄱ). */
export function initials(s: string): string {
  let out = '';
  for (const c of s) out += isSyllable(c) ? CHO[parts(c)[0]] : c;
  return out;
}

/** 자판으로 치는 순서대로 낱자를 푼다(회의 → ㅎㅗㅣㅇㅡㅣ). */
export function strokes(s: string): string {
  let out = '';
  for (const c of s) {
    if (isSyllable(c)) {
      const [a, b, d] = parts(c);
      out += CHO[a] + (SPLIT[JUNG[b]] ?? JUNG[b]) + (d ? SPLIT[JONG[d]] ?? JONG[d] : '');
    } else out += SPLIT[c] ?? c;
  }
  return out;
}

/** 낱자를 한글 입력기처럼 음절로 모은다. */
export function compose(keys: Iterable<string>): string {
  let out = '';
  let cho = -1;
  let jung = -1;
  let jong = 0;
  const flush = () => {
    if (cho >= 0 && jung >= 0) out += syllable(cho, jung, jong);
    else if (cho >= 0) out += CHO[cho];
    else if (jung >= 0) out += JUNG[jung];
    cho = jung = -1;
    jong = 0;
  };
  for (const c of keys) {
    const v = JUNG.indexOf(c);
    if (v >= 0) {
      if (jong > 0) {
        // 받침으로 붙었던 마지막 자음이 다음 음절의 첫소리가 된다.
        const two = SPLIT[JONG[jong]];
        const move = two ? two[1] : JONG[jong];
        jong = two ? JONG.indexOf(two[0]) : 0;
        flush();
        cho = CHO.indexOf(move);
        jung = v;
      } else if (jung >= 0) {
        const m = MERGE[JUNG[jung] + c];
        if (m) jung = JUNG.indexOf(m);
        else {
          flush();
          jung = v;
        }
      } else jung = v;
      continue;
    }
    const a = CHO.indexOf(c);
    if (a < 0) {
      flush();
      out += c;
      continue;
    }
    const d = JONG.indexOf(c);
    if (cho >= 0 && jung >= 0 && d > 0) {
      const m = jong ? MERGE[JONG[jong] + c] : undefined;
      if (jong === 0) {
        jong = d;
        continue;
      }
      if (m && JONG.includes(m)) {
        jong = JONG.indexOf(m);
        continue;
      }
    }
    flush();
    cho = a;
  }
  flush();
  return out;
}

/** 영문 자판으로 친 한글을 되돌린다(ghldml → 회의). 대문자는 쌍자음 등으로 본다. */
export function latinToHangul(s: string): string {
  return compose([...s].map((c) => KEY[c] ?? KEY[c.toLowerCase()] ?? c));
}
/** 한글 자판으로 친 영문을 되돌린다(ㅣㅣㅡ → llm). */
export function hangulToLatin(s: string): string {
  return [...strokes(s)].map((c) => UNKEY[c] ?? c).join('');
}

// ── 오타 거리 ──
// 소리나 모양이 비슷해 자주 헷갈리는 낱자는 거리를 짧게 본다.
const CLOSE: string[] = ['ㅐㅔ', 'ㅒㅖ', 'ㅖㅔ', 'ㅒㅐ', 'ㅕㅓ', 'ㅑㅏ', 'ㅛㅗ', 'ㅠㅜ', 'ㄱㄲ', 'ㄷㄸ', 'ㅂㅃ', 'ㅅㅆ', 'ㅈㅉ', 'ㄱㅋ', 'ㄷㅌ', 'ㅂㅍ', 'ㅈㅊ'];
const closeSet = new Set(CLOSE.flatMap((p) => [p, p[1] + p[0]]));
const ROWS = ['ㅂㅈㄷㄱㅅㅛㅕㅑㅐㅔ', 'ㅁㄴㅇㄹㅎㅗㅓㅏㅣ', 'ㅋㅌㅊㅍㅠㅜㅡ', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const near = new Set<string>();
for (const r of ROWS) for (let i = 1; i < r.length; i++) near.add(r[i - 1] + r[i]).add(r[i] + r[i - 1]);

const subCost = (a: string, b: string) => (a === b ? 0 : closeSet.has(a + b) ? 0.4 : near.has(a + b) ? 0.7 : 1);

/** 두 낱자 줄의 거리(바꿈·빠짐·더함·자리바꿈). limit을 넘으면 Infinity. */
export function distance(a: string, b: string, limit: number): number {
  const n = a.length;
  const m = b.length;
  if (Math.abs(n - m) * 0.8 > limit) return Infinity;
  let prev2: number[] = [];
  let prev = Array.from({ length: m + 1 }, (_, j) => j * 0.8);
  for (let i = 1; i <= n; i++) {
    const cur = [i * 0.8];
    let low = cur[0];
    for (let j = 1; j <= m; j++) {
      let v = Math.min(prev[j - 1] + subCost(a[i - 1], b[j - 1]), prev[j] + 0.8, cur[j - 1] + 0.8);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) v = Math.min(v, prev2[j - 2] + 0.7);
      cur[j] = v;
      if (v < low) low = v;
    }
    if (low > limit) return Infinity;
    prev2 = prev;
    prev = cur;
  }
  return prev[m] <= limit ? prev[m] : Infinity;
}
