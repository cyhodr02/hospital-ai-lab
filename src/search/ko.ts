// 사이트 검색 — 한국어 묶음 (2026-12-25)
// 조사·어미, 띄어쓰기, 비슷한 말, 초성, 자판 실수, 오타를 여기서 다룬다.
import type { DocType } from './types.ts';
import type { Alt, Analysis, Concept, LanguagePack, Match, Vocab } from './engine.ts';
import { distance, hangulToLatin, initials, isHangul, isSyllable, jongIndex, jungIndex, latinToHangul, parts, strokes, syllable } from './hangul.ts';

// ── 1. 같은 말의 다른 표기 ──
// 글과 검색어 양쪽에서 앞의 표기로 맞춘다. 밑줄(_)은 띄어 써도 되는 자리.
const SAME: [string, string][] = [
  ['chatgpt', '챗_gpt|챗_지피티|챗_쥐피티|쳇_gpt|쳇_지피티|chat_gpt'],
  ['ai', '인공_지능|에이아이|artificial_intelligence'],
  ['생성형 ai', '생성_ai|생성형_ai|생성_인공_지능|생성형_인공_지능|generative_ai|gen_ai|제너레이티브_ai'],
  ['대규모 언어모델', '초_거대_언어_모델|거대_언어_모델|대규모_언어_모델|대형_언어_모델|large_language_models?'],
  ['심평원', '건강_보험_심사_평가원|심사_평가원'],
  ['건보공단', '국민_건강_보험_공단|건강_보험_공단'],
  ['식약처', '식품_의약품_안전처'],
  ['복지부', '보건_복지부'],
  ['행안부', '행정_안전부'],
  ['개인정보위', '개인_정보_보호_위원회|개인_정보_보호위|개보위'],
  ['질병청', '질병_관리청'],
  ['과기정통부', '과학_기술_정보_통신부|과기부'],
  ['보건산업진흥원', '한국_보건_산업_진흥원'],
  ['병협', '대한_병원_협회'],
  ['의협', '대한_의사_협회'],
  ['간협', '대한_간호_협회'],
];
const sameTo = new Map<string, string>();
const sameRx = new RegExp(
  SAME.flatMap(([to, from]) => from.split('|').map((v) => [to, v] as const))
    .sort((a, b) => b[1].length - a[1].length)
    .map(([to, v]) => {
      sameTo.set(v.replace(/_/g, '').replace(/\?$/, ''), to);
      const body = v.replace(/_/g, '\\s?');
      return /^[a-z]/.test(v) ? `(?<![a-z])${body}(?![a-z])` : body;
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

const TOKEN = /[가-힣]+|[a-z]+|\d+(?:[.,]\d+)*|[ㄱ-ㅎㅏ-ㅣ]+|[^\s\d\p{P}\p{S}a-z가-힣ㄱ-ㅎㅏ-ㅣ]+/gu;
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

// ── 2. 조사와 어미 ──
const PARTICLE =
  /^(?:들)?(?:에서|에게서|에게|한테|께|까지|부터|처럼|보다|마다|조차|마저|밖에|만큼|대로|로서|으로서|로써|으로써|라도|이라도|라는|이라는|라고|이라고|라면|이라면|라서|이라서|이란|란|이나|나|이랑|랑|이며|며|이고|고|이든|든|이자|인데|인지|인가|인|일|이다|이었다|였다|이었습니다|였습니다|입니다|입니까|이에요|예요|이죠|죠|이지만|지만|이므로|므로|뿐|별|용|상|간|등|측|당|씩|쯤|님|으로|로|과|와|에|의|이|가|은|는|을|를|도|만)?(?:은|는|도|만|의|을|를|이|가|에|로|으로|과|와|요|이다|입니다|에서|까지|부터)?$/;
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

function strip(w: string): string[] {
  const out: string[] = [];
  for (let k = 1; k < w.length && k <= 6; k++) if (tail(w.slice(w.length - k))) out.push(w.slice(0, w.length - k));
  return out;
}
/** 조사를 달고 나온 꼴이 여럿이면 홀로 쓰는 이름씨로 본다. */
function nounness(v: Vocab, w: string): number {
  return v.remember(`noun:${w}`, () => {
    let n = 0;
    for (const f of v.find(w)) if (f.at === 0 && (v.words[f.id].length === w.length || PARTICLE.test(v.words[f.id].slice(w.length)))) n++;
    return n;
  });
}
const evident = (v: Vocab, p: string) => {
  for (const m of match(v, { p, w: 1 }).values()) if (m.q >= 0.45) return true;
  return false;
};

// ── 3. 낱말 맞춰 보기 ──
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
      if (at === 0) q = right === '' ? 1 : !latin ? 0 : n >= 3 && /^e?s$/.test(right) ? 0.95 : n >= 3 ? 0.55 : 0;
    } else {
      const left = w.slice(0, at);
      const t = tail(right);
      if (at === 0) {
        if (t) q = t;
        else if (n === 1) q = 0;
        else {
          const known = right.length > 1 && (v.has(right) || strip(right).some((s) => s.length > 1 && v.has(s)));
          q = n === 2 ? (known ? 0.7 : right.length === 1 ? 0.6 : 0.35) : known ? 0.9 : 0.8;
        }
      } else if (n >= 3) q = t ? 0.85 : 0.7;
      else if (n === 2) {
        if (left.length > 1 && v.has(left)) q = t ? 0.6 : 0.45;
        else if (left.length === 1 && FRONT.has(left) && t) q = 0.45;
      }
    }
    if (q) out.set(id, { q, at, len: n });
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
function match(v: Vocab, a: Alt): Map<number, Match> {
  return v.remember(`${a.how ?? 'word'}:${a.p}`, () =>
    a.how === 'start' ? matchStart(v, a.p) : a.how === 'initial' ? matchInitials(v, a.p) : matchWord(v, a.p)
  );
}

// ── 4. 비슷한 말 ──
// 뜻이 가까운 말끼리 묶는다. 띄어 쓴 표현은 낱말이 모두 있을 때만 인정한다.
const NEARBY: [number, string][] = [
  [0.9, 'llm|언어모델|대규모 언어모델'],
  [0.9, '머신러닝|기계학습|machine learning'],
  [0.85, '딥러닝|심층학습|deep learning'],
  [0.9, '할루시네이션|환각|hallucination'],
  [0.9, 'emr|전자의무기록|전자차트|전자 의무기록|ehr'],
  [0.85, '민감도|재현율|sensitivity|recall'],
  [0.9, '특이도|specificity'],
  [0.9, '정밀도|양성예측도|precision'],
  [0.9, 'auroc|auc'],
  [0.9, 'cdss|임상의사결정지원'],
  [0.9, 'samd|소프트웨어 의료기기'],
  [0.9, '클로드|claude'],
  [0.9, '제미나이|gemini'],
  [0.9, '코파일럿|copilot'],
  [0.85, '프롬프트|prompt|지시문'],
  [0.85, '에이전트|agent|ai 비서'],
  [0.85, '챗봇|chatbot'],
  [0.85, '인수인계|sbar|handover|handoff'],
  [0.85, '근무표|듀티|교대표'],
  [0.8, '보조금|지원금|지원사업'],
  [0.8, '알림|경보|알람'],
  [0.8, '비용|가격|요금|예산'],
  [0.8, '개인정보|환자정보'],
  [0.8, '매뉴얼|업무 안내서|지침서'],
  [0.8, '의무기록|진료기록|차트'],
  [0.8, '수가|보험수가|급여'],
  [0.85, '연합학습|federated learning'],
  [0.85, '익명화|비식별화|가명처리'],
  [0.85, '부작용|이상반응'],
  [0.8, '신규|신입|새로 온'],
  [0.8, '교육|연수|강의'],
  [0.8, '홍보|마케팅|광고'],
  [0.85, '노쇼|예약부도|no show'],
];
const nearby = new Map<string, { w: number; words: string[] }[]>();
for (const [w, line] of NEARBY) {
  const words = line.split('|');
  for (const x of words) {
    const key = x.replace(/\s/g, '');
    nearby.set(key, [...(nearby.get(key) ?? []), { w, words: words.filter((y) => y !== x) }]);
  }
}
function widen(c: Concept, key: string, v: Vocab) {
  for (const g of nearby.get(key) ?? []) {
    for (const x of g.words) {
      const t = tokenize(normalize(x));
      if (t.length === 1) c.alts.push({ p: t[0], w: g.w });
      else (c.all ??= []).push({ w: g.w, of: t.map((p) => [{ p, w: 1 }]) });
    }
  }
}

// ── 5. 종류를 가리키는 말과 뜻이 옅은 말 ──
const KIND: Record<string, DocType[]> = {
  뉴스: ['news', 'event'], 기사: ['news', 'event'], 보도: ['news', 'gov'], 소식: ['news', 'event'],
  영상: ['video'], 유튜브: ['video'], 동영상: ['video'], 비디오: ['video'],
  논문: ['paper'], 임상시험: ['paper'],
  지원사업: ['gov'], 공모: ['gov'], 공고: ['gov'], 보도자료: ['gov'], 보조금: ['gov'],
  행사: ['event'], 세미나: ['event'], 학회: ['event'], 학술대회: ['event'], 컨퍼런스: ['event'], 심포지엄: ['event'],
  뜻: ['term'], 의미: ['term'], 정의: ['term'], 용어: ['term'], 개념: ['term'],
  체크리스트: ['check'], 점검표: ['check'],
  팁: ['tip'], 요령: ['tip'], 꿀팁: ['tip'],
  연재: ['series'], 시리즈: ['series'],
  블로그: ['blog'], 글: ['blog'],
  선별급여: ['benefit'], 비급여: ['benefit'],
};
const STOP = new Set(
  ('어떻게 어떡해 무엇 무엇을 무엇이 무엇부터 뭐 뭘 뭐가 뭐예요 뭐에요 뭔가요 뭔지 왜 언제 어디 어디서 어디에 어디서부터 어디로 누가 누구 누구를 얼마나 얼마 어떤 어느 무슨 ' +
    '그 이 저 것 거 게 걸 건 수 때 등 및 또는 그리고 하지만 좀 더 제일 가장 꼭 정말 진짜 너무 잘 다 안 못 제 내 나 저는 제가 우리 대해 대한 위한 위해 관련 관한 통해 따라 경우 ' +
    '알려줘 알려주세요 찾아줘 찾아주세요 보여줘 보여주세요 해줘 해주세요 궁금해요 궁금합니다 싶어요 싶은데 괜찮나요 괜찮을까요 방법 법 이런 그런 저런 같은 처럼 하나 두 세 네 번').split(' ')
);
const LIGHT = /^(?:하|한|할|함|합|해|했|하였|되|된|될|됨|됩|돼|됐|있|없|이|인|일|입|싶|않|써|쓰|쓸|쓴)(?:[는은을지나요까다고면서도록던데니습세려하며거야죠네군게어아여기면에]*|[가-힣]?나요|[가-힣]?까요)$/;

// ── 6. 풀이말(동사) 꼴 바꿈 ──
const ENDING =
  /(?:습니다|습니까|ㅂ니다|니다|나요|까요|어요|아요|여요|해요|려면|으려면|려고|으려고|지만|는데|은데|도록|거나|면서|으면서|으면|면|어서|아서|여서|서|어도|아도|여도|도|어야|아야|야|하죠|죠|네요|세요|으세요|기|게|지|는|은|을|고|며|던|자|라|다|요|어|아)$/;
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
    if (x.length < 2) continue;
    const head = x.slice(0, -1);
    const [a, b, d] = parts(x[x.length - 1]);
    const open = [0, jongIndex('ㄴ'), jongIndex('ㄹ'), jongIndex('ㅁ'), jongIndex('ㅂ'), jongIndex('ㅆ')].includes(d);
    if (!open) {
      out.add(x);
      continue;
    }
    if (d === jongIndex('ㄹ') || d === 0) out.add(x);
    out.add(head + syllable(a, b));
    const back: Record<string, string> = { ㅕ: 'ㅣ', ㅝ: 'ㅜ', ㅘ: 'ㅗ', ㅙ: 'ㅚ', ㅓ: 'ㅡ' };
    for (const [from, to] of Object.entries(back)) if (b === jungIndex(from)) out.add(head + syllable(a, jungIndex(to)));
  }
  return [...out];
}
/** 줄기 하나가 글에서 나타나는 앞부분 꼴들(틀리 → 틀리, 틀린, 틀릴, 틀려 …) */
function forms(root: string): string[] {
  const head = root.slice(0, -1);
  const [a, b, d] = parts(root[root.length - 1]);
  if (d !== 0 && d !== jongIndex('ㄹ')) return [root];
  const out = new Set<string>();
  for (const j of ['', 'ㄴ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅆ']) out.add(head + syllable(a, b, jongIndex(j)));
  const fwd: Record<string, string> = { ㅣ: 'ㅕ', ㅜ: 'ㅝ', ㅗ: 'ㅘ', ㅚ: 'ㅙ', ㅡ: 'ㅓ' };
  for (const [from, to] of Object.entries(fwd)) if (b === jungIndex(from)) for (const j of ['', 'ㅆ']) out.add(head + syllable(a, jungIndex(to), jongIndex(j)));
  return [...out];
}

// ── 7. 붙여 쓴 말 나누기 ──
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
      let k = nounness(v, x);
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

// ── 8. 오타 ──
/** 오타를 고칠 때 견줘 볼 말: 제목·요약 등에 나온 낱말의 조사 뗀 꼴 */
const lexicon = (v: Vocab) => v.remember('lexicon', () => makeLexicon(v), true);
function makeLexicon(v: Vocab): { w: string; s: string; n: number }[] {
  const n = new Map<string, number>();
  v.words.forEach((w, id) => {
    if (w.length < 2 || !(isHangul(w) || /^[a-z]{3,}$/.test(w))) return;
    const p = v.post[id];
    let c = 0;
    for (let k = 0; k < p.length; k += 2) if (p[k] % 8 !== 5) c++;
    if (!c) return;
    const base = isHangul(w) ? strip(w).filter((s) => s.length > 1 && v.has(s)).pop() ?? w : w;
    n.set(base, (n.get(base) ?? 0) + c);
  });
  for (const key of nearby.keys()) if (!n.has(key)) n.set(key, 1);
  return [...n].map(([w, c]) => ({ w, s: strokes(w), n: c }));
}
function fix(v: Vocab, w: string, alone: boolean): Alt[] {
  const s = strokes(w);
  const limit = s.length <= 3 ? 0 : s.length <= 4 ? (alone ? 0.4 : 0.8) : s.length <= 6 ? 0.8 : s.length <= 9 ? 1.2 : s.length <= 13 ? 1.9 : 2.6;
  if (!limit) return [];
  const found: { w: string; d: number; n: number }[] = [];
  for (const x of lexicon(v)) {
    if (Math.abs(x.s.length - s.length) > 3) continue;
    const d = distance(s, x.s, limit);
    if (d < Infinity) found.push({ w: x.w, d, n: x.n });
  }
  found.sort((a, b) => a.d - b.d || b.n - a.n);
  const min = found[0]?.d ?? 0;
  return found
    .filter((x) => x.d <= min + 0.4)
    .slice(0, 5)
    .map((x) => ({ p: x.w, w: Math.max(0.5, 0.95 - x.d * (s.length <= 6 ? 0.3 : 0.2)) }));
}

// ── 9. 검색어 읽기 ──
function hangulConcept(v: Vocab, w: string, last: boolean, alone: boolean): Concept[] {
  const c: Concept = { label: w, w: 1, alts: [] };
  const cands = [w, ...strip(w).filter((s) => s.length > 1)];
  let stem = cands.find((x) => nounness(v, x) >= 2) ?? cands.find((x) => nounness(v, x) >= 1);
  const strong = stem !== undefined && nounness(v, stem) >= 3;
  const key = [w, ...cands].find((x) => nearby.has(x));
  if (!stem && key) stem = key;
  if (!stem) stem = cands.find((x) => evident(v, x));
  if (stem) {
    c.label = stem;
    c.alts.push({ p: stem, w: 1 });
    if (stem !== w) c.alts.push({ p: w, w: 1 });
  }
  if (key) widen(c, key, v);
  if (KIND[stem ?? w]) c.types = KIND[stem ?? w];
  if (!strong && !key) {
    for (const r of roots(w)) for (const f of forms(r)) if (f.length > 1 && f !== stem) c.alts.push({ p: f, w: 0.85 });
    if (c.alts.length && !stem) c.w = 0.7;
  }
  const seen = c.alts.some((a) => [...match(v, a).values()].some((m) => m.q >= 0.45));
  const cut = split(v, stem ?? w);
  if (cut && cut.length > 1) {
    if (seen) (c.all ??= []).push({ w: 0.85, of: cut.map((p) => [{ p, w: 1 }]) });
    else return cut.map((p) => ({ label: p, w: 1, alts: [{ p, w: 1 }, { p: w, w: 1 }] }));
  }
  if (seen) return [c];
  if (last) {
    const half: Alt = { p: w, w: 1, how: 'start' };
    if (match(v, half).size) return [{ label: w, w: 1, alts: [half] }];
  }
  const alts = fix(v, stem ?? w, alone);
  if (alts.length) {
    const f: Concept = { label: w, w: 1, alts, fixed: true };
    for (const a of alts.slice(0, 1)) widen(f, a.p, v);
    return [f];
  }
  return [{ label: w, w: 1, alts: [{ p: w, w: 1 }] }];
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
      if (nounness(v, h) || strip(h).some((s) => s.length > 1 && nounness(v, s) > 1) || evident(v, h) || nearby.has(h) || split(v, h)) {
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
  const real = tokens.filter((t) => !STOP.has(t));
  const alone = real.length <= 1;
  tokens.forEach((w, i) => {
    const last = i === tokens.length - 1;
    if (/^[ㄱ-ㅎ]+$/.test(w)) {
      const prev = tokens[i - 1];
      if (w.length >= 2) out.concepts.push({ label: w, w: 1, alts: [{ p: w, w: 1, how: 'initial' }] });
      else if (last && prev && isHangul(prev)) {
        const half: Alt = { p: prev + w, w: 1, how: 'start' };
        if (match(v, half).size) {
          out.concepts.pop();
          out.concepts.push({ label: prev + w, w: 1, alts: [half] });
        }
      }
      return;
    }
    if (/^[ㅏ-ㅣ]+$/.test(w)) return;
    if (STOP.has(w) || (LIGHT.test(w) && w.length <= 5)) {
      const c: Concept = { label: w, w: 0.05, alts: [{ p: w, w: 1 }] };
      if (KIND[w]) c.types = KIND[w];
      out.concepts.push(c);
      return;
    }
    if (isHangul(w)) {
      if (w.length === 1) {
        const c: Concept = { label: w, w: last ? 0.5 : 0.4, alts: [{ p: w, w: 1 }] };
        if (KIND[w]) c.types = KIND[w];
        if (last && tokens.length > 1 && !KIND[w]) c.alts.push({ p: w, w: 0.6, how: 'start' });
        out.concepts.push(c);
        return;
      }
      out.concepts.push(...hangulConcept(v, w, last, alone));
      return;
    }
    const c: Concept = { label: w, w: /^\d/.test(w) ? 0.8 : 1, alts: [{ p: w, w: 1 }] };
    if (nearby.has(w)) widen(c, w, v);
    else if (/^[a-z]{4,}$/.test(w) && !match(v, c.alts[0]).size) {
      const alts = fix(v, w, alone);
      if (alts.length) {
        c.alts = alts;
        c.fixed = true;
      }
    }
    out.concepts.push(c);
  });

  // 띄어 쓴 두 낱말을 붙여 쓴 말로도 찾는다(인수 인계 → 인수인계).
  for (let i = 0; i + 1 < tokens.length; i++) {
    const a = tokens[i];
    const b = tokens[i + 1];
    if (!isHangul(a) || !isHangul(b) || a.length + b.length < 3) continue;
    const join = [a + b, ...strip(b).map((s) => a + s)].find((x) => nounness(v, x) > 0);
    if (!join) continue;
    for (const t of [a, b]) {
      const c = out.concepts.find((x) => x.label === t || (t.startsWith(x.label) && x.label.length > 1));
      if (c && c.w > 0.1) c.alts.push({ p: join, w: 1 });
    }
  }

  // 모두 뜻이 옅은 말이면 그대로 찾는다.
  if (out.concepts.length && out.concepts.every((c) => c.w < 0.3)) for (const c of out.concepts) c.w = 1;
  const main = out.concepts.filter((c) => !c.types && c.w >= 0.3);
  if (main.length) for (const c of out.concepts) if (c.types) c.w = Math.min(c.w, 0.4);

  const names = new Set<string>([squeeze(raw)]);
  names.add(squeeze(out.concepts.filter((c) => c.w >= 0.3).map((c) => c.label).join('')));
  names.add(squeeze(main.map((c) => c.label).join('')));
  out.exact = [...names].filter((x) => x.length > 1);

  if (out.concepts.some((c) => c.types?.includes('term'))) out.boost = { term: 1.4 };
  else if (/(이란|란)\s*\??$|뭐예요|뭐에요|뭔가요|무엇인가요|무슨 뜻/.test(raw)) out.boost = { term: 1.5 };
  else if (/(나요|까요|가요|어요|아요|해요|돼요|죠|\?)\s*\??$/.test(raw)) out.boost = { faq: 1.1 };
  return out;
}
/** 검색어의 낱자(ㄱ, ㅏ)는 NFKC를 거치면 다른 글자가 되므로 지켜 둔다. */
function normalizeQuery(s: string): string {
  return s
    .split(/([ㄱ-ㅎㅏ-ㅣ]+)/)
    .map((x, i) => (i % 2 ? x : normalize(x)))
    .join('');
}

export const ko: LanguagePack = { normalize, tokenize, tokenizeWithPos, squeeze, shadow: initials, match, analyze };
