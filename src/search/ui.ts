// 사이트 검색 — 화면 (2026-12-25)
//
// 검색창을 처음 쓸 때만 내려받는다. 검색어는 이 브라우저 안에서만 쓰고 어디로도 보내지 않는다.
// 주소에도 적지 않는다(방문 통계와 광고 코드가 주소를 읽기 때문). 다른 글에 갔다가 '뒤로'로
// 돌아왔을 때 되살리려고 그 탭의 방문 기록(history.state)에만 남긴다.
// 말과 관련된 것(문구, 낱말 규칙)은 Look으로 받는다. 다른 언어판에 붙일 때는 이 파일을 고치지 않는다.
import { SearchEngine, type LanguagePack, type SearchResult } from './engine.ts';
import { fromRows, SHARDS, type Shard } from './shards.ts';
import type { DocType, SearchDoc } from './types.ts';

export interface Look {
  pack: LanguagePack;
  /** 결과 앞에 붙는 종류 이름 */
  kinds: Record<DocType, string>;
  /** 종류별로 거르는 단추 */
  groups: { name: string; types: DocType[] }[];
  text: {
    all: string;
    loading: string;
    /** 뉴스·본문을 아직 받는 중일 때 건수 뒤에 붙는 말 */
    partial: string;
    /** 아직 받는 중이고 딱 맞는 글이 없을 때 */
    looking: string;
    failed: string;
    failedPart: string;
    retry: string;
    more: (n: number) => string;
    found: (n: number) => string;
    said: (q: string, n: number) => string;
    retyped: (from: string, to: string) => string;
    fixed: (from: string, to: string) => string;
    absent: (words: string[]) => string;
    weak: string;
    none: (q: string) => string;
    help: string[];
    outside: string;
    date: (d: string) => string;
  };
  /** 결과가 없을 때 권하는 화면 */
  links: { href: string; label: string }[];
}

/** 한 번에 보여 주는 결과 수 */
const STEP = 10;
/** 딱 맞는 글이 없을 때 보여 주는 결과 수 */
const FEW = 5;
/** 본문에서 보여 줄 대목의 길이 */
const WIDE = 120;

interface Saved {
  q: string;
  group: number;
  shown: number;
  y: number;
}
interface Spot {
  from: number;
  to: number;
  c: number;
  v: number;
}

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = ''): HTMLElementTagNameMap[K] => {
  const x = document.createElement(tag);
  if (cls) x.className = cls;
  if (text) x.textContent = text;
  return x;
};
/** 화면이 멈추지 않도록 잠깐씩 쉬면서 일한다. */
async function bit<T>(items: T[], put: (x: T) => void) {
  let i = 0;
  while (i < items.length) {
    const until = performance.now() + 12;
    do put(items[i++]);
    while (i < items.length && performance.now() < until);
    await new Promise((go) => setTimeout(go));
  }
}

export function mount(form: HTMLFormElement, look: Look) {
  const { pack, text } = look;
  const input = form.querySelector('input')!;
  const clear = form.querySelector<HTMLButtonElement>('.ss-clear')!;
  const main = document.querySelector('main')!;
  const panel = document.getElementById('search-results')!;
  const $ = <T extends HTMLElement>(s: string) => panel.querySelector<T>(s)!;
  const head = $('.ss-head');
  const notes = $('.ss-notes');
  const groups = $('.ss-groups');
  const list = $<HTMLOListElement>('.ss-list');
  const more = $<HTMLButtonElement>('.ss-more');
  const live = $('.ss-live');

  const engine = new SearchEngine(pack);
  let stage = 0;
  let goal = 1;
  let busy = false;
  let broken = false;
  let last: SearchResult | undefined;
  let group = 0;
  let shown = STEP;
  /** 결과를 읽는 중에 새 자료가 와서 다시 그리기를 미뤄 둔 상태 */
  let late = false;
  let back: Saved | undefined;

  // ── 색인 받기: 제목·요약 → 뉴스 등 → 본문 ──
  async function load(upto: number) {
    goal = Math.max(goal, upto);
    if (busy) return;
    busy = true;
    broken = false;
    try {
      while (stage < goal) {
        const r = await fetch(`${form.dataset.base}${SHARDS[stage]}.json?v=${form.dataset.v}`);
        if (!r.ok) throw new Error(String(r.status));
        const { rows }: Shard = await r.json();
        if (SHARDS[stage] === 'body') await bit(rows, ([id, body]) => engine.addBody(id as string, body as string[]));
        else await bit(fromRows(rows), (d) => engine.add([d]));
        stage++;
        refresh();
      }
    } catch {
      broken = true;
      refresh();
    }
    busy = false;
  }
  /** 새 자료가 왔을 때. 키보드로 결과를 훑는 중이면 목록을 바꾸지 않고 기다린다. */
  function refresh() {
    if (list.contains(document.activeElement)) late = true;
    else if (input.value.trim()) run();
  }

  // ── 열고 닫기 ──
  function open() {
    if (!panel.hidden) return;
    panel.hidden = false;
    main.classList.add('ss-on');
    if (back) return;
    // 검색창을 화면 위로 올려 결과가 보일 자리를 만든다.
    const bar = document.querySelector('.site-header')?.getBoundingClientRect().height ?? 0;
    const top = form.getBoundingClientRect().top + scrollY - bar - 20;
    if (top > scrollY + 24) scrollTo({ top });
  }
  function close() {
    clearTimeout(timer);
    if (input.value) input.value = ''; // 한글을 치다가 다 지운 순간에는 건드리지 않는다
    clear.hidden = true;
    panel.hidden = true;
    main.classList.remove('ss-on');
    last = back = undefined;
    group = 0;
    shown = STEP;
    live.textContent = '';
  }
  /** 이 탭의 방문 기록에 남은 검색을 되살린다. */
  function restore(had: Saved) {
    input.value = had.q;
    group = had.group;
    shown = had.shown;
    back = had;
    run();
  }
  let keep = 0;
  /** 지금 화면을 이 탭의 방문 기록에 남긴다. 사파리는 30초에 100번까지만 허용하므로 한 박자 뒤에 한다. */
  function save(now = false) {
    clearTimeout(keep);
    if (!now) {
      keep = window.setTimeout(() => save(true), 400);
      return;
    }
    const q = input.value.trim();
    const siteSearch: Saved | undefined = q ? { q, group, shown, y: scrollY } : undefined;
    history.replaceState({ ...history.state, siteSearch }, '');
  }

  // ── 찾기 ──
  let timer = 0;
  function run() {
    clearTimeout(timer);
    const q = input.value.trim();
    if (!q) {
      close();
      return save(true);
    }
    clear.hidden = false;
    open();
    void load(SHARDS.length);
    if (!stage) return wait();
    last = engine.search(q);
    draw();
    save();
    if (back && (stage === SHARDS.length || broken)) {
      const top = back.y;
      back = undefined;
      scrollTo({ top, behavior: 'instant' });
    }
  }
  /** 아직 아무것도 찾을 수 없을 때 */
  function wait() {
    head.textContent = '';
    groups.replaceChildren();
    list.replaceChildren();
    more.hidden = true;
    notes.replaceChildren(broken ? failure(text.failed) : el('p', 'ss-wait', text.loading));
  }
  function failure(message: string) {
    const p = el('p', 'ss-fail', message + ' ');
    const b = el('button', 'ss-retry', text.retry);
    b.type = 'button';
    b.onclick = () => {
      input.focus();
      run();
    };
    p.append(b);
    return p;
  }

  // ── 그리기 ──
  const within = (d: SearchDoc, g: number) => !g || [d.type, d.also].some((t) => t && look.groups[g - 1].types.includes(t));
  function draw() {
    const r = last!;
    const n = r.hits.length;
    if (group && !r.hits.some((h) => within(h.doc, group))) group = 0;
    const hits = r.good ? r.hits.filter((h) => within(h.doc, group)) : r.hits.slice(0, FEW);
    // 본문까지 다 받기 전에는 '찾지 못했다'고 하지 않는다. 그 글이 아직 안 왔을 수 있다.
    const done = broken || stage === SHARDS.length;

    head.textContent = r.good ? text.found(hits.length) + (done ? '' : ` · ${text.partial}`) : done ? '' : text.looking;
    notes.replaceChildren();
    const say = (s: string, cls = 'ss-note') => notes.append(el('p', cls, s));
    if (r.retyped) say(text.retyped(r.retyped.from, r.retyped.to));
    for (const f of r.fixed) say(text.fixed(f.from, f.to));
    if (done && !n) say(text.none(r.query), 'ss-weak');
    else if (done && !r.good) say(text.weak, 'ss-weak');
    if (n && r.absent.length) say(text.absent(r.absent));
    if (done && !r.good) {
      const ul = el('ul', 'ss-help');
      for (const s of text.help) ul.append(el('li', '', s));
      const li = el('li');
      look.links.forEach((l, i) => {
        const a = el('a', '', l.label);
        a.href = form.dataset.root + l.href;
        if (i) li.append(' · ');
        li.append(a);
      });
      ul.append(li);
      notes.append(ul);
    }
    if (broken) notes.append(failure(text.failedPart));

    groups.replaceChildren();
    if (r.good) {
      [text.all, ...look.groups.map((g) => g.name)].forEach((name, g) => {
        const c = g ? r.hits.filter((h) => within(h.doc, g)).length : n;
        if (!c) return;
        const b = el('button', 'ss-group', name + ' ');
        b.type = 'button';
        b.dataset.g = String(g);
        b.setAttribute('aria-pressed', String(g === group));
        b.append(el('span', '', String(c)));
        groups.append(b);
      });
      if (groups.childElementCount < 3) groups.replaceChildren(); // 전체와 한 종류뿐이면 고를 것이 없다
    }

    list.replaceChildren(...hits.slice(0, shown).map((h) => item(h.doc)));
    list.classList.toggle('is-weak', !r.good);
    const left = hits.length - shown;
    more.hidden = left <= 0;
    more.textContent = text.more(Math.min(left, STEP));
    if (done) announce(r.good ? text.said(r.query, hits.length) : n ? text.weak : text.none(r.query));
  }
  let speak = 0;
  /** 화면을 읽어 주는 프로그램에는 다 치고 난 뒤 한 번만 알린다. */
  function announce(s: string) {
    clearTimeout(speak);
    speak = window.setTimeout(() => (live.textContent = s), 700);
  }

  const cuts = new Map<string, ReturnType<LanguagePack['tokenizeWithPos']>>();
  function spots(s: string): Spot[] {
    let words = cuts.get(s);
    if (!words) cuts.set(s, (words = pack.tokenizeWithPos(s)));
    const out: Spot[] = [];
    for (const { w, map } of words) {
      const m = last!.marks.get(w);
      if (m) out.push({ from: map[m.at], to: map[Math.min(map.length, m.at + m.len) - 1] + 1, c: m.c, v: m.v });
    }
    return out;
  }
  /** 찾은 말에 색을 입혀 넣는다. */
  function paint(box: HTMLElement, s: string, marks: Spot[], from = 0, to = s.length) {
    let at = from;
    for (const m of marks) {
      if (m.from < at || m.to > to) continue;
      box.append(s.slice(at, m.from), el('mark', '', s.slice(m.from, m.to)));
      at = m.to;
    }
    box.append(s.slice(at, to));
  }
  /** 설명에 없는 말이 본문에 있으면, 그 말이 모여 있는 대목을 대신 보여 준다. */
  function excerpt(box: HTMLElement, d: SearchDoc) {
    const own = d.desc ?? '';
    const best = { v: 0, s: own, marks: spots(own), at: -1 };
    const worth = (list: Spot[]) => {
      const seen = new Map<number, number>();
      for (const x of list) seen.set(x.c, Math.max(seen.get(x.c) ?? 0, x.v));
      return [...seen.values()].reduce((a, b) => a + b, 0);
    };
    best.v = worth(best.marks);
    const parts = [d.sum, d.body?.[0], ...(d.heads ?? []).map((h, i) => (d.body?.[i + 1] ? `${h} — ${d.body[i + 1]}` : h))];
    for (const s of parts) {
      if (!s) continue;
      const marks = spots(s);
      for (let i = 0; i < marks.length; i++) {
        let j = i;
        while (j < marks.length && marks[j].to - marks[i].from <= WIDE - 20) j++;
        const v = worth(marks.slice(i, j));
        if (v > best.v * 1.15 + 0.01) Object.assign(best, { v, s, marks, at: marks[i].from });
      }
    }
    if (best.at < 0) return paint(box, best.s, best.marks);
    // 낱말 중간에서 끊기지 않게 앞뒤를 맞춘다.
    let from = Math.max(0, best.at - 20);
    if (from) from = best.s.indexOf(' ', from) + 1 || from;
    if (from > best.at) from = best.at;
    let to = Math.min(best.s.length, from + WIDE);
    if (to < best.s.length) to = Math.max(best.at + 1, best.s.lastIndexOf(' ', to));
    if (from) box.append('… ');
    paint(box, best.s, best.marks, from, to);
    if (to < best.s.length) box.append(' …');
  }
  function item(d: SearchDoc) {
    const li = el('li', 'ss-item');
    const out = !d.url.startsWith('/');
    const h = el('h3', 'ss-title');
    const a = el('a', 'ss-link');
    a.href = out ? d.url : form.dataset.root + d.url;
    paint(a, d.title, spots(d.title));
    if (out) {
      a.target = '_blank';
      a.rel = 'noopener';
    }
    h.append(a);
    const kind = el('span', 'ss-kind', look.kinds[d.type]);
    kind.dataset.kind = d.type;
    li.append(kind, h);
    const p = el('p', 'ss-text');
    excerpt(p, d);
    if (p.textContent) li.append(p);
    const meta = [d.date && text.date(d.date), d.src, out && text.outside].filter(Boolean).join(' · ');
    if (meta) li.append(el('p', 'ss-meta', meta));
    return li;
  }

  // ── 손놀림 ──
  input.addEventListener('input', () => {
    group = 0;
    shown = STEP;
    back = undefined;
    clearTimeout(timer);
    if (!input.value.trim() || panel.hidden) run();
    else timer = window.setTimeout(run, 90);
  });
  form.addEventListener('submit', () => {
    run();
    // 휴대폰에서는 자판을 내려 결과가 보이게 한다.
    if (input.value.trim() && matchMedia('(pointer: coarse)').matches) input.blur();
  });
  clear.addEventListener('click', () => {
    input.value = '';
    run();
    input.focus();
  });
  form.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('.ss-try button');
    if (!b) return;
    input.value = b.textContent!;
    group = 0;
    shown = STEP;
    run();
  });
  groups.addEventListener('click', (e) => {
    const b = (e.target as Element).closest<HTMLButtonElement>('.ss-group');
    if (!b) return;
    group = Number(b.dataset.g);
    shown = STEP;
    draw();
    save();
    groups.querySelector<HTMLElement>(`[data-g="${group}"]`)?.focus();
  });
  more.addEventListener('click', () => {
    const from = shown;
    shown += STEP;
    draw();
    save();
    list.children[from]?.querySelector('a')?.focus();
  });
  list.addEventListener('click', (e) => {
    const a = (e.target as Element).closest('a');
    if (!a) return;
    save(true);
    // 이 화면 안의 자리로 가는 결과면 검색을 닫아 그 자리가 보이게 한다. 찾던 말은 방문 기록에 남아 '뒤로'로 돌아온다.
    if (a.hash && a.pathname === location.pathname && a.host === location.host && !e.ctrlKey && !e.metaKey && !e.shiftKey) close();
  });
  // 이 화면 안에서 앞뒤로 오가거나 주소의 #만 바뀐 경우
  addEventListener('popstate', () => {
    const had = history.state?.siteSearch as Saved | undefined;
    if (had) return restore(had);
    const to = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (panel.hidden || !to || to.getClientRects().length) return;
    close();
    to.scrollIntoView();
  });
  list.addEventListener('focusout', () => {
    if (!late) return;
    setTimeout(() => {
      if (list.contains(document.activeElement)) return;
      late = false;
      run();
    });
  });
  const links = () => [...list.querySelectorAll<HTMLElement>('.ss-link')];
  form.addEventListener('keydown', (e) => {
    if (e.isComposing || e.target !== input) return;
    if (e.key === 'ArrowDown' && links().length) {
      e.preventDefault();
      links()[0].focus();
    } else if (e.key === 'Escape' && input.value) {
      e.preventDefault();
      input.value = '';
      run();
    }
  });
  panel.addEventListener('keydown', (e) => {
    const all = links();
    const at = all.indexOf(document.activeElement as HTMLElement);
    if (e.key === 'Escape') {
      e.preventDefault();
      input.focus();
    } else if (at >= 0 && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
      e.preventDefault();
      (all[at + (e.key === 'ArrowDown' ? 1 : -1)] ?? (e.key === 'ArrowUp' ? input : all[at])).focus();
    }
  });

  // ── 시작 ──
  const had = history.state?.siteSearch as Saved | undefined;
  if (input.value.trim()) run();
  else if (had) restore(had);
  else void load(1);
}
