// 사이트 검색 — 엔진 (2026-12-25)
//
// 서버 없이 브라우저 안에서 돈다. 새 라이브러리를 쓰지 않는다.
//  1) add()로 글을 넣으면 낱말 색인을 만든다.
//  2) search()가 검색어를 뜻 단위(개념)로 나눠 글마다 점수를 매긴다.
// 말마다 다른 일(조사 떼기, 비슷한 말, 오타)은 언어 묶음(ko.ts)이 맡는다. 다른 언어판에 붙일 때는
// 언어 묶음만 새로 만들면 된다.
import type { DocType, SearchDoc } from './types.ts';

export const FIELD = { title: 0, kw: 1, heads: 2, desc: 3, sum: 4, body: 5, ask: 6 } as const;
const FIELDS = 7;
/** 글 번호와 칸 번호를 한 수로 묶을 때 쓰는 자리 */
const SLOT = 8;

/** 낱말 사전. 낱말마다 '어느 글 어느 칸에 몇 번' 나오는지 적어 둔다. */
export class Vocab {
  words: string[] = [];
  post: number[][] = [];
  private ids = new Map<string, number>();
  private blob = '\n';
  private alt = '';
  private starts: number[] = [];
  private cache = new Map<string, { id: number; at: number }[]>();
  private notes = new Map<string, unknown>();
  private slow = new Map<string, { size: number; value: unknown }>();
  private made = 0;
  private toAlt: (s: string) => string;

  constructor(toAlt: (s: string) => string) {
    this.toAlt = toAlt;
  }
  id(word: string): number {
    return this.ids.get(word) ?? -1;
  }
  has(word: string): boolean {
    return this.ids.has(word);
  }
  put(word: string, code: number): number {
    let id = this.ids.get(word);
    if (id === undefined) {
      id = this.words.length;
      this.words.push(word);
      this.post.push([]);
      this.ids.set(word, id);
    }
    const p = this.post[id];
    if (p.length && p[p.length - 2] === code) p[p.length - 1]++;
    else p.push(code, 1);
    return id;
  }
  /** 새로 들어온 낱말을 찾기용 긴 글자줄 뒤에 붙인다. */
  private grow() {
    if (this.made === this.words.length) return;
    const add: string[] = [];
    let at = this.blob.length;
    for (let i = this.made; i < this.words.length; i++) {
      this.starts.push(at);
      add.push(this.words[i]);
      at += this.words[i].length + 1;
    }
    const text = add.join('\n') + '\n';
    this.blob += text;
    this.alt = (this.alt || '\n') + this.toAlt(text);
    this.made = this.words.length;
    this.forget();
  }
  /** 낱말이 늘거나 시험에서 '처음 찾는 상태'로 되돌릴 때 */
  forget() {
    this.cache.clear();
    this.notes.clear();
  }
  /** 같은 계산을 두 번 하지 않는다. keep이면 낱말 수가 바뀔 때까지 남긴다. */
  remember<T>(key: string, make: () => T, keep = false): T {
    this.grow();
    if (keep) {
      const had = this.slow.get(key);
      if (had && had.size === this.words.length) return had.value as T;
      const value = make();
      this.slow.set(key, { size: this.words.length, value });
      return value;
    }
    if (this.notes.has(key)) return this.notes.get(key) as T;
    const value = make();
    this.notes.set(key, value);
    return value;
  }
  /** 이 글자들이 들어 있는 낱말을 모두 찾는다. at은 낱말 안에서의 위치. */
  find(pattern: string, initials = false): { id: number; at: number }[] {
    this.grow();
    const key = (initials ? '~' : '') + pattern;
    const hit = this.cache.get(key);
    if (hit) return hit;
    const out: { id: number; at: number }[] = [];
    const src = initials ? this.alt : this.blob;
    const s = this.starts;
    let from = 0;
    let last = -1;
    for (;;) {
      const p = src.indexOf(pattern, from);
      if (p < 0) break;
      from = p + 1;
      let lo = 0;
      let hi = s.length - 1;
      while (lo < hi) {
        const mid = (lo + hi + 1) >> 1;
        if (s[mid] <= p) lo = mid;
        else hi = mid - 1;
      }
      if (lo === last) continue;
      last = lo;
      out.push({ id: lo, at: p - s[lo] });
    }
    this.cache.set(key, out);
    return out;
  }
}

/** 찾을 말 하나. how: word = 낱말 규칙대로, verb = 풀이말 줄기, start = 치다 만 말, initial = 초성 */
export interface Alt {
  p: string;
  w: number;
  how?: 'word' | 'verb' | 'start' | 'initial';
}
/** 뜻 하나를 나타내는 표현. of에 적힌 자리가 모두 있어야 하고, 자리마다 적힌 꼴 가운데 하나만 있으면 된다. */
export interface Sense {
  /** 검색어와 가까운 정도(1 = 검색어 그대로) */
  w: number;
  label: string;
  of: Alt[][];
}
/** 검색어 속 뜻 하나 */
export interface Concept {
  label: string;
  /** 순위에서의 무게(0이면 거의 무시) */
  w: number;
  /** 검색어 그대로의 표현과 비슷한 말들 */
  senses: Sense[];
  /** '뉴스', '영상'처럼 종류를 가리키는 말 */
  types?: DocType[];
  /** 오타를 고쳐 찾은 말이면, senses 앞쪽 몇 개가 고친 표기인지 */
  fixed?: number;
  /** 이어서 친 초성. 제목 전체의 초성에서도 찾는다. */
  name?: string;
  /** 붙여 쓴 말의 조각(언어 묶음이 띄어 쓴 표현을 찾을 때 쓴다) */
  parts?: string[];
}
export interface Analysis {
  concepts: Concept[];
  /** 자판이 바뀐 채 친 검색어를 되돌린 경우 */
  retyped?: { from: string; to: string };
  /** 글 종류별 가산 */
  boost?: Partial<Record<DocType, number>>;
  /** 이름이 딱 맞는지 볼 때 쓰는 붙여 쓴 검색어 */
  exact: string[];
}
export interface Match {
  q: number;
  at: number;
  len: number;
}
/** 화면 강조용: 낱말의 어디를 칠할지, 검색어의 몇 번째 뜻인지, 그 뜻이 얼마나 무거운지 */
export interface Mark extends Match {
  c: number;
  v: number;
}
export interface LanguagePack {
  normalize(s: string): string;
  tokenize(s: string): string[];
  /** 화면 강조용: 원래 글에서의 위치까지 함께 돌려준다 */
  tokenizeWithPos(s: string): { w: string; map: number[] }[];
  squeeze(s: string): string;
  /** 색인용 두 번째 글자줄(한국어는 초성) */
  shadow(s: string): string;
  match(v: Vocab, alt: Alt): Map<number, Match>;
  analyze(query: string, v: Vocab): Analysis;
}

export interface Params {
  field: number[];
  b: number[];
  k: number;
  gamma: number;
  /** 본문에서만 나온 말의 믿음 정도 */
  bodyTrust: number;
  /** 평소 부르는 말(asks.ts)에서만 나온 말의 믿음 정도 */
  askTrust: number;
  prior: Record<DocType, number>;
  titleBonus: number;
  exactBonus: number;
  nearBonus: number;
  /** 평소 부르는 말 한 줄에 검색어의 뜻이 함께 들어 있을 때 */
  askBonus: number;
  typeBoost: number;
  fresh: number;
  absentIdf: number;
  /** 흔한 비슷한 말을 깎는 정도(0이면 깎지 않음) */
  common: number;
  /** 여러 표현이 함께 나온 글을 더 쳐주는 정도 */
  mix: number;
  /** 이보다 낮으면 '딱 맞는 글을 찾지 못했습니다' */
  good: number;
  /** 검색어에 사이트 어디에도 없는 말이 섞여 있을 때의 기준 */
  goodAbsent: number;
  /** 그 글이 찾는 말을 이만큼은 비중 있게 다뤄야 한다(스치듯 적은 글은 빼려고) */
  goodDepth: number;
  /** 평소 부르는 말 한 줄에 뜻이 이만큼 모여 있으면 그것만으로 맞는 글로 본다 */
  goodAsked: number;
  /** 이보다 낮으면 아예 보여 주지 않는다 */
  floor: number;
}
export const DEFAULTS: Params = {
  field: [8.1, 2.05, 1.74, 2.2, 1.24, 0.76, 2.12],
  b: [0.39, 0.23, 0.49, 0.4, 0.39, 0.72, 0.21],
  k: 3.48,
  gamma: 0.72,
  bodyTrust: 0.69,
  askTrust: 0.97,
  prior: {
    page: 1.21, blog: 1, tip: 1.22, faq: 1.26, term: 1.25, guide: 1, check: 0.79, series: 1.2, proposal: 1,
    news: 0.62, event: 0.74, gov: 0.91, video: 0.75, paper: 0.55, benefit: 0.55,
  },
  titleBonus: 1.04,
  exactBonus: 1.5,
  nearBonus: 0.45,
  askBonus: 0.36,
  typeBoost: 1.06,
  fresh: 0.1,
  absentIdf: 5.9,
  common: 0.57,
  mix: 0.46,
  good: 0.6,
  goodAbsent: 0.7,
  goodDepth: 0.25,
  goodAsked: 0.65,
  floor: 0.3,
};

export interface Hit {
  doc: SearchDoc;
  score: number;
  /** 검색어의 뜻이 얼마나 담겼는지(0~1) */
  cover: number;
}
export interface SearchResult {
  query: string;
  hits: Hit[];
  /** 딱 맞는 글이 있다고 볼 만한지 */
  good: boolean;
  counts: Partial<Record<DocType, number>>;
  retyped?: { from: string; to: string };
  fixed: { from: string; to: string }[];
  /** 사이트 어디에도 나오지 않는 말 */
  absent: string[];
  /** 화면 강조용: 낱말 → 강조할 위치 */
  marks: Map<string, Mark>;
}

/** 뜻 하나를 모든 글에 대 본 결과 */
interface Evaluated {
  c: Concept;
  /** 얼마나 자주·중요한 칸에 나오는지(0~1) */
  gain: Float32Array;
  /** 가장 잘 맞은 표현이 얼마나 가까운지(0~1) */
  best: Float32Array;
  /** 제목에서 맞은 정도(0~1) */
  title: Float32Array;
  words: Map<number, Match>;
  /** 드문 정도 */
  idf: number;
  /** 사이트 어디에도 없는 말 */
  absent: boolean;
}
interface Slot {
  tf: Float32Array;
  best: Float32Array;
  title: Float32Array;
  /** 어느 칸에 나왔는지 */
  where: Uint8Array;
  words: Map<number, Match>;
}

/** 다른 곳에서 제목과 링크만 모아 온 것 */
const COLLECTED = new Set<DocType>(['news', 'event', 'gov', 'video', 'paper']);

export class SearchEngine {
  docs: SearchDoc[] = [];
  vocab: Vocab;
  params: Params;
  private pack: LanguagePack;
  private at = new Map<string, number>();
  private len: number[][] = Array.from({ length: FIELDS }, () => []);
  private sum = new Array(FIELDS).fill(0);
  private cnt = new Array(FIELDS).fill(0);
  /** 칸마다 낱말이 나온 순서(가까이 붙어 나오는지 볼 때 쓴다) */
  private seq: number[][][] = [];
  /** 평소 부르는 말을 줄마다 나눈 것 */
  private asks: number[][][] = [];
  private names = new Map<number, string[]>();

  constructor(pack: LanguagePack, params: Params = DEFAULTS) {
    this.pack = pack;
    this.params = params;
    this.vocab = new Vocab((s) => pack.shadow(s));
  }

  private index(i: number, field: number, text: string | undefined): number[] {
    if (!text) return [];
    const code = i * SLOT + field;
    const seq: number[] = [];
    for (const w of this.pack.tokenize(this.pack.normalize(text))) seq.push(this.vocab.put(w, code));
    this.len[field][i] = (this.len[field][i] ?? 0) + seq.length;
    this.sum[field] += seq.length;
    const had = this.seq[i][field];
    if (!had) this.cnt[field]++;
    this.seq[i][field] = had ? [...had, -1, ...seq] : seq;
    return seq;
  }

  add(docs: SearchDoc[]) {
    for (const d of docs) {
      if (this.at.has(d.id)) continue;
      const i = this.docs.length;
      this.docs.push(d);
      this.at.set(d.id, i);
      this.seq.push([]);
      this.index(i, FIELD.title, d.title);
      this.index(i, FIELD.kw, [d.kw?.replace(/\|/g, ' '), d.src].filter(Boolean).join(' '));
      this.index(i, FIELD.heads, d.heads?.join(' \n '));
      this.index(i, FIELD.desc, d.desc);
      this.index(i, FIELD.sum, d.sum);
      this.asks.push((d.ask?.split('|') ?? []).map((x) => this.index(i, FIELD.ask, x)));
      if (d.body) this.index(i, FIELD.body, d.body.join(' \n '));
    }
  }
  /** 본문은 나중에 따로 온다. 모르는 글의 본문은 버린다. */
  addBody(id: string, body: string[]) {
    const i = this.at.get(id);
    if (i === undefined || this.docs[i].body) return;
    this.docs[i].body = body;
    this.index(i, FIELD.body, body.join(' \n '));
  }

  private trust(f: number): number {
    return f === FIELD.body ? this.params.bodyTrust : f === FIELD.ask ? this.params.askTrust : 1;
  }

  /** 한 자리에 올 수 있는 꼴들을 모든 글에서 찾는다. */
  private slot(alts: Alt[]): Slot {
    const p = this.params;
    const n = this.docs.length;
    const words = new Map<number, Match>();
    for (const a of alts) {
      for (const [id, m] of this.pack.match(this.vocab, a)) {
        const q = m.q * a.w;
        const had = words.get(id);
        if (!had || had.q < q) words.set(id, { q, at: m.at, len: m.len });
      }
    }
    const out: Slot = { tf: new Float32Array(n), best: new Float32Array(n), title: new Float32Array(n), where: new Uint8Array(n), words };
    for (const [id, m] of words) {
      const post = this.vocab.post[id];
      for (let k = 0; k < post.length; k += 2) {
        const i = Math.floor(post[k] / SLOT);
        const f = post[k] % SLOT;
        const avg = this.sum[f] / (this.cnt[f] || 1);
        const norm = 1 - p.b[f] + (p.b[f] * (this.len[f][i] ?? 0)) / avg;
        out.tf[i] += (p.field[f] * post[k + 1] * m.q) / norm;
        const trust = m.q * this.trust(f);
        if (trust > out.best[i]) out.best[i] = trust;
        if (f <= FIELD.kw && m.q > out.title[i]) out.title[i] = m.q;
        out.where[i] |= 1 << f;
      }
    }
    return out;
  }
  /** 표현 하나. 낱말이 여럿이면(성능 저하) 그 순서로 나란히 나올 때만 인정한다. */
  private express(s: Sense): Slot & { df: number } {
    const slots = s.of.map((alts) => this.slot(alts));
    const a = slots[0];
    const p = this.params;
    let df = 0;
    if (slots.length > 1) {
      const n = this.docs.length;
      const words = new Map<number, Match>();
      for (const x of slots) for (const [id, m] of x.words) if (!words.has(id)) words.set(id, m);
      const out: Slot = { tf: new Float32Array(n), best: new Float32Array(n), title: new Float32Array(n), where: new Uint8Array(n), words };
      for (let i = 0; i < n; i++) {
        const both = slots.reduce((m, x) => m & x.where[i], 255);
        if (!both) continue;
        for (let f = 0; f < FIELDS; f++) {
          if (!(both & (1 << f))) continue;
          const [count, q] = this.chain(this.seq[i][f], slots);
          if (!count) continue;
          const avg = this.sum[f] / (this.cnt[f] || 1);
          out.tf[i] += (p.field[f] * count * q) / (1 - p.b[f] + (p.b[f] * (this.len[f][i] ?? 0)) / avg);
          out.best[i] = Math.max(out.best[i], q * this.trust(f));
          if (f <= FIELD.kw) out.title[i] = Math.max(out.title[i], q);
          out.where[i] |= 1 << f;
        }
      }
      Object.assign(a, out);
    }
    for (const x of a.best) if (x >= 0.4) df++;
    return Object.assign(a, { df });
  }
  /** 낱말들이 차례로 나란히 나온 횟수와, 가장 잘 맞은 정도. 사이에 한 낱말까지는 봐준다. */
  private chain(seq: number[], slots: Slot[]): [number, number] {
    let count = 0;
    let best = 0;
    for (let t = 0; t < seq.length; t++) {
      let q = slots[0].words.get(seq[t])?.q ?? 0;
      let at = t;
      for (let k = 1; k < slots.length && q; k++) {
        const next = [at + 1, at + 2].find((x) => x < seq.length && slots[k].words.has(seq[x]));
        q = next === undefined ? 0 : Math.min(q, slots[k].words.get(seq[next])!.q * (next === at + 1 ? 1 : 0.8));
        at = next ?? at;
      }
      if (!q) continue;
      count++;
      if (q > best) best = q;
    }
    return [count, best];
  }

  private evaluate(c: Concept): Evaluated {
    const p = this.params;
    const n = this.docs.length;
    const e: Evaluated = { c, gain: new Float32Array(n), best: new Float32Array(n), title: new Float32Array(n), words: new Map(), idf: p.absentIdf, absent: false };
    const got = c.senses.map((s) => ({ s, x: this.express(s) })).filter(({ x }) => x.df);
    e.absent = !got.length;
    const idf = (df: number) => Math.log(1 + (n - df + 0.5) / (df + 0.5));
    // 검색어 그대로의 말이 사이트에 있으면 그 말의 드문 정도를, 없으면 비슷한 말 가운데 가장 드문 것을 기준으로 삼는다.
    const own = got.filter(({ s }) => s.w >= 0.99);
    const base = own.length ? own : got;
    if (base.length) e.idf = Math.max(...base.map(({ x }) => idf(x.df)));
    for (const { s, x } of got) {
      // 흔한 말로 바꿔 맞춘 것은 그만큼 덜 쳐준다(벌금 → 제재).
      const share = s.w * Math.pow(Math.min(1, idf(x.df) / e.idf), p.common);
      for (let i = 0; i < n; i++) {
        if (!x.tf[i]) continue;
        const g = (share * x.tf[i]) / (p.k + x.tf[i]);
        const hi = Math.max(g, e.gain[i]);
        e.gain[i] = hi + p.mix * Math.min(g, e.gain[i]) * (1 - hi);
        if (share * x.best[i] > e.best[i]) e.best[i] = share * x.best[i];
        if (share * x.title[i] > e.title[i]) e.title[i] = share * x.title[i];
      }
      for (const [id, m] of x.words) {
        const had = e.words.get(id);
        if (!had || had.q < m.q * s.w) e.words.set(id, { ...m, q: m.q * s.w });
      }
    }
    if (c.name) {
      for (let i = 0; i < n; i++) {
        if (e.best[i] >= 0.9 || !this.titleHas(i, c.name)) continue;
        e.gain[i] = Math.max(e.gain[i], 0.8);
        e.best[i] = e.title[i] = 1;
      }
    }
    return e;
  }

  /** 제목의 어느 낱말부터 이어 읽은 초성이 이렇게 시작하는지(ㄱㅎㅇㅅㅇㄱ → 간호 인수인계) */
  private titleHas(i: number, p: string): boolean {
    const seq = this.seq[i][FIELD.title] ?? [];
    for (let a = 0; a + 1 < seq.length; a++) {
      let s = '';
      for (let b = a; b < seq.length && s.length < p.length; b++) s += this.pack.shadow(this.vocab.words[seq[b]]);
      if (s.startsWith(p)) return true;
    }
    return false;
  }

  /** 이름이 딱 맞는지 볼 때 쓰는 이름들. 모아 온 기사·영상은 뺀다(제목이 기관 이름뿐인 기사가 맨 앞에 서지 않게). */
  private namesOf(i: number): string[] {
    let out = this.names.get(i);
    if (!out) {
      const d = this.docs[i];
      const raw = COLLECTED.has(d.type) ? [] : [d.title];
      if (d.type === 'page' || d.type === 'term') raw.push(...(d.kw ?? '').split('||')[0].split('|'), ...d.title.split(/[()/]/));
      out = [...new Set(raw.map((s) => this.pack.squeeze(s)).filter((s) => s.length > 1))];
      this.names.set(i, out);
    }
    return out;
  }

  /** 검색어에서 나란히 있던 말이 글에서도 붙어 나오는 정도(0~1) */
  private near(i: number, ev: Evaluated[]): number {
    if (ev.length < 2) return 0;
    let got = 0;
    let all = 0;
    for (let k = 0; k + 1 < ev.length; k++) {
      const a = ev[k];
      const b = ev[k + 1];
      const w = a.idf * a.c.w + b.idf * b.c.w;
      all += w;
      if (!a.best[i] || !b.best[i]) continue;
      let best = 0;
      for (let f = 0; f < FIELDS && best < 1; f++) {
        const seq = f === FIELD.body ? undefined : this.seq[i][f];
        if (!seq) continue;
        let pa = -99;
        let pb = -99;
        for (let t = 0; t < seq.length; t++) {
          if (a.words.has(seq[t])) pa = t;
          if (b.words.has(seq[t])) pb = t;
          const d = Math.abs(pa - pb);
          if (pa >= 0 && pb >= 0 && d <= 3) best = Math.max(best, d <= 1 ? 1 : d === 2 ? 0.7 : 0.4);
        }
      }
      got += w * best;
    }
    return all ? got / all : 0;
  }

  /** 평소 부르는 말 한 줄에 검색어의 뜻이 얼마나 함께 들어 있는지(0~1) */
  private asked(i: number, ev: Evaluated[], total: number): number {
    let best = 0;
    for (const line of this.asks[i]) {
      let got = 0;
      for (const e of ev) got += e.idf * e.c.w * Math.max(0, ...line.map((id) => e.words.get(id)?.q ?? 0));
      if (got > best) best = got;
    }
    return best / total;
  }

  search(query: string, now = Date.now()): SearchResult {
    const p = this.params;
    const a = this.pack.analyze(query, this.vocab);
    const empty: SearchResult = { query, hits: [], good: false, counts: {}, retyped: a.retyped, fixed: [], absent: [], marks: new Map() };
    if (!a.concepts.length) return empty;
    const n = this.docs.length;
    const ev = a.concepts.map((c) => this.evaluate(c));
    const others = ev.some((e) => !e.c.types && e.c.w >= 0.35);

    let total = 0;
    for (const e of ev) total += e.idf * e.c.w;
    if (!total) return empty;

    const hits: { i: number; score: number; cover: number; depth: number }[] = [];
    for (let i = 0; i < n; i++) {
      let base = 0;
      let cover = 0;
      let title = 0;
      let typed = 1;
      const d = this.docs[i];
      for (const e of ev) {
        const w = e.idf * e.c.w;
        const kind = e.c.types && (e.c.types.includes(d.type) || (d.also && e.c.types.includes(d.also)));
        if (kind && others) typed = p.typeBoost;
        base += w * e.gain[i];
        cover += w * (kind ? Math.max(e.best[i], 0.9) : e.best[i]);
        title += w * e.title[i];
      }
      if (!base) continue;
      cover /= total;
      title /= total;
      let score = base * Math.pow(cover, p.gamma) * p.prior[d.type] * typed * (a.boost?.[d.type] ?? 1);
      score *= 1 + p.titleBonus * title * title;
      if (d.date && (d.type === 'news' || d.type === 'event' || d.type === 'gov')) {
        const age = (now - Date.parse(d.date)) / 864e5;
        score *= 1 + p.fresh * Math.max(0, 1 - age / 365);
      }
      hits.push({ i, score, cover, depth: base / total });
    }
    hits.sort((x, y) => y.score - x.score);

    // 앞선 후보만 더 꼼꼼히 본다: 이름이 딱 맞는지, 말이 붙어 나오는지.
    const main = ev.filter((e) => e.c.w >= 0.3);
    const top = hits.slice(0, 80);
    for (const h of top) {
      const names = this.namesOf(h.i);
      if (a.exact.some((x) => names.includes(x))) {
        h.score *= 1 + p.exactBonus;
        h.cover = h.depth = 1;
      }
      const asked = this.asked(h.i, ev, total);
      if (asked >= p.goodAsked) h.depth = Infinity;
      h.score *= (1 + p.nearBonus * this.near(h.i, main)) * (1 + p.askBonus * asked ** 2);
    }
    top.sort((x, y) => y.score - x.score || x.i - y.i);

    const front = top.slice(0, 5);
    const best = front.reduce((m, h) => Math.max(m, h.cover), 0);
    // 뜻이 뚜렷한데 사이트 어디에도 없는 말
    const absent = ev.filter((e) => e.absent && e.c.w >= 0.8 && !e.c.types).map((e) => e.c.label);
    // 앞선 글이 찾는 말을 고루 담고, 스치듯 적은 것이 아니라 어느 정도 다룬 글이어야 '딱 맞는 글이 있다'고 본다.
    const need = absent.length ? p.goodAbsent : p.good;
    const good = front.some((h) => h.depth === Infinity || (h.cover >= need && h.depth >= p.goodDepth));
    const cut = Math.min(p.floor, best * 0.5);
    const list = [...top, ...hits.slice(80)].filter((h) => h.cover >= cut);

    const counts: SearchResult['counts'] = {};
    for (const h of list) {
      const t = this.docs[h.i].type;
      counts[t] = (counts[t] ?? 0) + 1;
    }
    const marks = new Map<string, Mark>();
    ev.forEach((e, c) => {
      if (e.c.w > 0.1) for (const [id, m] of e.words) if (m.q >= 0.4) marks.set(this.vocab.words[id], { ...m, c, v: m.q * e.idf * e.c.w });
    });
    const fixed: SearchResult['fixed'] = [];
    for (const e of ev) {
      if (!e.c.fixed || !list.length) continue;
      // 고친 표기 가운데 맨 위 글에 실제로 나온 것을 알려 준다.
      const tries = e.c.senses.slice(0, e.c.fixed);
      const pick = tries.find((s) => this.express(s).best[list[0].i] > 0) ?? tries[0];
      if (pick) fixed.push({ from: e.c.label, to: pick.label });
    }
    return {
      query,
      hits: list.map((h) => ({ doc: this.docs[h.i], score: h.score, cover: h.cover })),
      good: good && list.length > 0,
      counts,
      retyped: a.retyped,
      fixed,
      absent,
      marks,
    };
  }
}
