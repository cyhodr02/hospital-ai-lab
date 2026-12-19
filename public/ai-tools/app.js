/* AI 레포 파인더 — 카탈로그 검색·필터·상세·비교·GitHub 실시간 검색 */
(() => {
  'use strict';

  // ── 다국어(2026-12-18) ── 한국어 문구가 곧 사전의 키다. 사전에 없으면 한국어 그대로 보인다.
  const AIT = window.AIT || {};
  const LANG = AIT.lang || 'ko';
  const LOCALE = AIT.locale || 'ko-KR';
  const DICT = AIT.dict || {};
  const T = (ko, v) => {
    let r = Object.prototype.hasOwnProperty.call(DICT, ko) ? DICT[ko] : ko;
    if (v) r = r.replace(/\{(\w+)\}/g, (m, k) => (k in v ? v[k] : m));
    return r;
  };
  const hasKoStr = x => /[가-힣]/.test(x);

  const DATA = window.PORTAL_DATA;
  const CATS = {}; for (const [k, v] of Object.entries(DATA.categories)) CATS[k] = T(v);
  const GOALS = {}; for (const [k, v] of Object.entries(DATA.goals)) GOALS[k] = T(v);
  // 자동 수집분(짧은 배열 형식)을 큐레이션과 같은 모양으로 펼침
  const AUTO = (DATA.auto || []).map(a => ({
    id: a[0], name: a[0].split('/')[1], cat: a[1], summary: a[2] || T('(설명 없음)'), features: [], tags: a[9] || [], platforms: a[13] || [],
    install: null, difficulty: 0, requires: [], goals: a[12] || [], audience: [], description: '', stars: a[3], forks: a[4],
    created: a[5], pushed: a[6], license: a[7], language: a[8], topics: a[9] || [], homepage: a[10], archived: false, issues: a[11], auto: true,
  }));
  // 한국어 설명은 큐레이션 항목에만 있다. 외국어판에서는 한국어 문장 대신 저장소의 영어 원문 설명을 보여 준다.
  if (LANG !== 'ko') {
    for (const it of DATA.items) {
      if (it.description) { it.summary = it.description; it.description = ''; }
      else if (hasKoStr(it.summary)) it.summary = '';
      it.features = [];
      it.requires = (it.requires || []).filter(r => !hasKoStr(r));
    }
  }
  const ITEMS = [...DATA.items, ...AUTO];
  const BY_ID = new Map(ITEMS.map(it => [it.id.toLowerCase(), it]));
  const DAY = 86400000;
  const NOW = Date.now();
  const PAGE = 60;

  const LABELS = {
    audience: { dev: T('개발자'), nondev: T('비개발자·입문자'), designer: T('디자이너'), researcher: T('연구자·분석가') },
    difficulty: { 1: T('쉬움 — 명령 한 줄/앱 설치'), 2: T('보통 — 환경 준비 필요'), 3: T('어려움 — GPU·서버·설정 많음'), 0: T('미확인 (자동 수집)') },
    diffShort: { 1: T('쉬움'), 2: T('보통'), 3: T('어려움'), 0: T('미확인') },
    source: { curated: T('큐레이션 (한국어 설명·설치법)'), auto: T('자동 수집 (GitHub 토픽)') },
    status: { active: T('활발 (30일 내 업데이트)'), slow: T('가끔 업데이트 (6개월 내)'), stale: T('업데이트 정체 (6개월+)'), archived: T('보관됨 (개발 중단)') },
    statusShort: { active: T('● 활발'), slow: T('● 가끔 업데이트'), stale: T('● 정체'), archived: T('■ 보관됨') },
    license: { free: T('자유롭게 사용 (MIT·Apache·BSD)'), copyleft: T('공개 의무 (GPL·AGPL)'), other: T('기타·확인 필요') },
  };
  const STAR_STEPS = [0, 1000, 5000, 10000, 30000, 50000, 100000];
  // ── 유틸 ──
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const days = iso => Math.max(0, (NOW - new Date(iso).getTime()) / DAY);
  const fmtNum = n => (n ?? 0).toLocaleString(LOCALE);
  const fmtShort = n => LANG === 'ko' ? (n >= 10000 ? `${(n / 10000).toFixed(n >= 100000 ? 0 : 1)}만` : fmtNum(n)) : new Intl.NumberFormat(LOCALE, { notation: 'compact', maximumFractionDigits: 1 }).format(n ?? 0);
  const fmtDate = iso => { const d = new Date(iso); return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`; };
  const ago = iso => {
    const d = days(iso);
    if (d < 1) return T('오늘');
    if (d < 31) return T('{n}일 전', { n: Math.floor(d) });
    if (d < 365) return T('{n}개월 전', { n: Math.floor(d / 30.4) });
    return T('{n}년 전', { n: (d / 365).toFixed(1) });
  };
  const velocity = it => it.stars / Math.max(1, days(it.created));
  const statusOf = it => it.archived ? 'archived' : days(it.pushed) <= 30 ? 'active' : days(it.pushed) <= 180 ? 'slow' : 'stale';
  const licenseGroup = l => !l || l === 'NOASSERTION' ? 'other' : /^(MIT|Apache|BSD|ISC|Unlicense|0BSD)/i.test(l) ? 'free' : /GPL/i.test(l) ? 'copyleft' : 'other';
  const yearGroup = iso => { const y = new Date(iso).getFullYear(); return y <= 2023 ? '2023 이전' : String(y); };
  const isNew = it => days(it.created) <= 90;
  const isCmd = s => !!s && /^[a-z/.]/i.test(s) && !/(에서|불필요)/.test(s);
  const copyable = s => s.replace(/\s+\([^)]*[가-힣][^)]*\)\s*$/, '').trim();
  const diffDots = d => d ? '●'.repeat(d) + '○'.repeat(3 - d) : '–';
  const avatar = (id, size = 80) => `https://github.com/${id.split('/')[0]}.png?size=${size}`;
  const hasKo = s => /[가-힣]/.test(s);

  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('show'), 2200);
  }
  async function copy(text, msg) {
    try { await navigator.clipboard.writeText(text); }
    catch { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
    toast(msg || T('복사했어요 — 터미널에 붙여넣으세요'));
  }

  // ── 검색 인덱스 ──
  // 카테고리 이름 중 '문서·RAG·크롤링'처럼 여러 뜻을 묶은 것은 검색 근거로 쓰면 엉뚱한 결과가 섞여서, 한 가지 뜻인 낱말만 넣음
  const CAT_SEARCH = { 'coding-agent': 'coding agent 코딩 에이전트', agent: 'agent 에이전트', framework: 'framework sdk 프레임워크', plugin: 'plugin 플러그인', skill: 'skill 스킬', mcp: 'mcp', model: 'model 모델' };
  for (const it of ITEMS) {
    it._status = statusOf(it);
    it._license = licenseGroup(it.license);
    it._year = yearGroup(it.created);
    it._lang = it.language || T('기타');
    it._source = it.auto ? 'auto' : 'curated';
    it._hay = {
      name: `${it.name} ${it.id}`.toLowerCase(),
      // 자동 수집분의 목적(goals)은 규칙으로 추정한 값이라 검색 근거에서 뺌 (필터로만 사용)
      tags: [...it.tags, ...it.platforms, CAT_SEARCH[it.cat] || '', ...(it.auto ? [] : it.goals.map(g => GOALS[g]))].join(' ').toLowerCase(),
      summary: it.summary.toLowerCase(),
      rest: [...it.features, it.description, ...(it.topics || []), ...it.requires, it.install || ''].join(' ').toLowerCase(),
    };
  }
  const engine = window.SmartSearch.create(ITEMS);

  // ── 상태 ──
  const FACETS = ['source', 'cat', 'platform', 'audience', 'difficulty', 'status', 'year', 'license', 'lang'];
  const state = {
    q: '', goals: new Set(), minStars: 0, sort: 'stars', sortTouched: false, view: 'grid', limit: PAGE,
    source: new Set(), cat: new Set(), platform: new Set(), audience: new Set(), difficulty: new Set(), status: new Set(), year: new Set(), license: new Set(), lang: new Set(),
  };
  const facetValue = {
    source: it => [it._source],
    cat: it => [it.cat], platform: it => it.platforms, audience: it => it.audience, difficulty: it => [String(it.difficulty)],
    status: it => [it._status], year: it => [it._year], license: it => [it._license], lang: it => [it._lang],
  };
  const favs = new Set(JSON.parse(localStorage.getItem('arf:favs') || '[]'));
  const compare = [];

  function matches(it, skip) {
    if (state.goals.size && !it.goals.some(g => state.goals.has(g))) return false;
    if (it.stars < STAR_STEPS[state.minStars]) return false;
    for (const f of FACETS) {
      if (f === skip || !state[f].size) continue;
      if (!facetValue[f](it).some(v => state[f].has(v))) return false;
    }
    return true;
  }

  let curScores = null; // 지금 검색어의 결과 (카드에 'README에서 찾음' 표시용)
  function weakRows() { const out = []; for (const [it, s] of engine.run(state.q).more) if (matches(it)) out.push({ it, s }); return out; }
  function filtered() {
    const scores = curScores = engine.run(state.q);
    const rows = [];
    for (const [it, s] of scores) if (matches(it)) rows.push({ it, s });
    const sort = state.sort;
    const cmp = {
      relevance: (a, b) => b.s - a.s || b.it.stars - a.it.stars,
      stars: (a, b) => b.it.stars - a.it.stars,
      velocity: (a, b) => velocity(b.it) - velocity(a.it),
      created: (a, b) => new Date(b.it.created) - new Date(a.it.created),
      pushed: (a, b) => new Date(b.it.pushed) - new Date(a.it.pushed),
      easy: (a, b) => (a.it.difficulty || 4) - (b.it.difficulty || 4) || b.it.stars - a.it.stars,
      name: (a, b) => a.it.name.localeCompare(b.it.name, 'ko'),
    }[sort] || ((a, b) => b.it.stars - a.it.stars);
    rows.sort(cmp);
    // '근거가 약한 결과 더 보기'를 누르면 기본 결과 뒤에 이어 붙임
    const extra = state.weak ? weakRows().sort(cmp) : [];
    return [...rows, ...extra].map(r => r.it);
  }

  // ── URL 동기화 ──
  function writeHash() {
    const p = new URLSearchParams();
    if (state.q) p.set('q', state.q);
    if (state.goals.size) p.set('goal', [...state.goals].join(','));
    for (const f of FACETS) if (state[f].size) p.set(f, [...state[f]].join(','));
    if (state.minStars) p.set('stars', state.minStars);
    if (state.sortTouched) p.set('sort', state.sort);
    if (state.view !== 'grid') p.set('view', state.view);
    const h = p.toString();
    history.replaceState(null, '', h ? `#${h}` : location.pathname + location.search);
  }
  function readHash() {
    const p = new URLSearchParams(location.hash.slice(1));
    state.q = p.get('q') || '';
    state.goals = new Set((p.get('goal') || '').split(',').filter(Boolean));
    for (const f of FACETS) state[f] = new Set((p.get(f) || '').split(',').filter(Boolean));
    state.minStars = Math.min(6, +p.get('stars') || 0);
    if (p.get('sort')) { state.sort = p.get('sort'); state.sortTouched = true; }
    state.view = p.get('view') === 'table' ? 'table' : 'grid';
  }

  // ── 필터 UI ──
  function facetOptions(f) {
    switch (f) {
      case 'source': return Object.entries(LABELS.source);
      case 'cat': return Object.entries(CATS);
      case 'platform': {
        const c = {}; ITEMS.forEach(it => it.platforms.forEach(p => c[p] = (c[p] || 0) + 1));
        return Object.keys(c).sort((a, b) => c[b] - c[a]).map(p => [p, p]);
      }
      case 'audience': return Object.entries(LABELS.audience);
      case 'difficulty': return ['1', '2', '3', '0'].map(k => [k, LABELS.difficulty[k]]);
      case 'status': return Object.entries(LABELS.status);
      case 'year': return ['2026', '2025', '2024', '2023 이전'].map(y => [y, y === '2023 이전' ? T('2023 이전') : T('{y}년', { y })]);
      case 'license': return Object.entries(LABELS.license);
      case 'lang': {
        const c = {}; ITEMS.forEach(it => c[it._lang] = (c[it._lang] || 0) + 1);
        return Object.keys(c).sort((a, b) => c[b] - c[a]).map(l => [l, l]);
      }
    }
  }
  function renderFilters() {
    const base = [...engine.run(state.q).keys()];
    for (const f of FACETS) {
      const box = $(`#f-${f}`);
      const counts = {};
      for (const it of base) if (matches(it, f)) for (const v of facetValue[f](it)) counts[v] = (counts[v] || 0) + 1;
      box.innerHTML = facetOptions(f).map(([v, label]) => {
        const n = counts[v] || 0, on = state[f].has(v);
        return `<label class="check ${n || on ? '' : 'zero'}"><input type="checkbox" data-f="${f}" value="${esc(v)}" ${on ? 'checked' : ''}><span>${esc(label)}</span><span class="cnt">${n}</span></label>`;
      }).join('');
    }
    // 목적 칩
    const gc = {};
    for (const it of base) {
      if (!matchesExceptGoals(it)) continue;
      it.goals.forEach(g => gc[g] = (gc[g] || 0) + 1);
    }
    $('#goalChips').innerHTML = Object.entries(GOALS).map(([k, v]) =>
      `<button class="chip ${state.goals.has(k) ? 'on' : ''}" data-goal="${k}">${esc(v)}<span class="n">${gc[k] || 0}</span></button>`).join('');
    $('#f-stars').value = state.minStars;
    $('#f-stars-label').textContent = state.minStars ? `${fmtNum(STAR_STEPS[state.minStars])}+` : T('제한 없음');
  }
  function matchesExceptGoals(it) {
    const g = state.goals; state.goals = new Set();
    const r = matches(it); state.goals = g; return r;
  }
  function renderActive() {
    const chips = [];
    if (state.q) chips.push(['q', '', T('검색: {q}', { q: state.q })]);
    state.goals.forEach(g => chips.push(['goal', g, GOALS[g]]));
    for (const f of FACETS) state[f].forEach(v => {
      const lab = (facetOptions(f).find(o => o[0] === v) || [v, v])[1];
      chips.push([f, v, f === 'difficulty' ? T('난이도 {d}', { d: LABELS.diffShort[v] }) : lab]);
    });
    if (state.minStars) chips.push(['stars', '', `★ ${fmtNum(STAR_STEPS[state.minStars])}+`]);
    $('#activeFilters').innerHTML = chips.map(([f, v, l]) => `<button class="af" data-f="${f}" data-v="${esc(v)}">${esc(l)}</button>`).join('');
  }

  // ── 카드 ──
  function badges(it) {
    return `<div class="badges">
      <span class="badge cat">${esc(it.live ? T('GitHub 실시간 검색') : CATS[it.cat])}</span>
      <span class="badge st-${it._status}" title="${esc(LABELS.status[it._status])}">${LABELS.statusShort[it._status]}</span>
      ${isNew(it) ? '<span class="badge new">NEW</span>' : ''}
      ${it.live ? '' : it.auto ? `<span class="badge auto" title="${esc(T('GitHub 토픽으로 자동 수집·분류된 저장소입니다'))}">${esc(T('자동 수집'))}</span>`
        : `<span class="badge auto" title="${esc(T('출처와 하나하나 대조하지 않은 자동 정리 참고 정보입니다'))}">${esc(T('참고 정보'))}</span><span class="badge" title="${esc(T('설치 난이도'))}">${esc(T('난이도 {d}', { d: LABELS.diffShort[it.difficulty] }))}</span>`}
    </div>`;
  }
  // 설명엔 없고 README에만 근거가 있거나, 근거가 약해 '더 보기'로 펼친 결과임을 알려 줌
  function findHint(it) {
    if (!state.q || !curScores) return '';
    const tags = [];
    if (curScores.more.has(it)) tags.push(T('근거가 약한 결과'));
    if (curScores.via.has(it)) tags.push(T('README에서 찾음'));
    return tags.length ? `<div class="find-hint">${tags.map(esc).join(' · ')}</div>` : '';
  }
  function card(it) {
    const fav = favs.has(it.id), inCmp = compare.includes(it.id);
    return `<article class="card ${it.auto ? 'is-auto' : ''}" data-id="${esc(it.id)}">
      <div class="card-head">
        <img class="avatar" src="${esc(avatar(it.id))}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">
        <div class="card-title">
          <h3 data-open="${esc(it.id)}">${esc(it.name)}</h3>
          <a class="repo" href="https://github.com/${esc(it.id)}" target="_blank" rel="noopener">${esc(it.id)}</a>
        </div>
        <button class="fav-btn ${fav ? 'on' : ''}" data-fav="${esc(it.id)}" title="${esc(T('즐겨찾기'))}">${fav ? '★' : '☆'}</button>
      </div>
      ${badges(it)}
      ${findHint(it)}
      <p class="summary" ${it.auto ? 'lang="en"' : ''}>${esc(it.summary)}</p>
      ${it.auto
        ? (it.topics.length ? `<div class="topics">${it.topics.slice(0, 7).map(t => `<span>${esc(t)}</span>`).join('')}</div>` : '')
        : `<ul class="features">${it.features.slice(0, 3).map(f => `<li>${esc(f)}</li>`).join('')}</ul>`}
      ${it.platforms.length ? `<div class="compat">${esc(T('호환:'))} ${it.platforms.slice(0, 5).map(p => `<span>${esc(p)}</span>`).join('')}</div>` : ''}
      <div class="meta">
        <span class="stars" title="${fmtNum(it.stars)}">★ <b>${fmtShort(it.stars)}</b></span>
        <span title="${esc(T('저장소 생성 후 하루 평균 별'))}">🔥 ${esc(T('하루'))} ${fmtNum(Math.round(velocity(it)))}</span>
        <span title="${esc(T('저장소 생성일'))}">${esc(T('출시'))} ${fmtDate(it.created)}</span>
        <span title="${fmtDate(it.pushed)}">${esc(T('업데이트'))} ${ago(it.pushed)}</span>
        ${it.language ? `<span>${esc(it.language)}</span>` : ''}
        <span>${esc(it.license && it.license !== 'NOASSERTION' ? it.license : T('라이선스 확인'))}</span>
      </div>
      <div class="card-actions">
        <button class="btn primary" data-open="${esc(it.id)}">${esc(T('기능·설치·사용법'))}</button>
        ${isCmd(it.install) ? `<button class="btn" data-copy="${esc(copyable(it.install))}" title="${esc(copyable(it.install))}">⧉ ${esc(T('설치 명령'))}</button>`
          : it.auto ? `<button class="btn" data-readme-inline="${esc(it.id)}">${esc(T('설치 명령 찾기'))}</button>` : ''}
        <label class="cmp-check"><input type="checkbox" data-cmp="${esc(it.id)}" ${inCmp ? 'checked' : ''}>${esc(T('비교'))}</label>
      </div>
    </article>`;
  }
  function table(list) {
    const th = (k, l) => `<th data-sort="${k}">${l}${state.sort === k ? ' ▾' : ''}</th>`;
    return `<div class="table-wrap"><table class="tbl"><thead><tr>
      ${th('name', T('이름'))}<th>${T('분류')}</th><th>${T('무엇을 하나요')}</th>${th('stars', T('별'))}${th('velocity', T('하루 별'))}${th('created', T('출시'))}${th('pushed', T('업데이트'))}${th('easy', T('난이도 열'))}<th>${T('라이선스')}</th><th></th>
    </tr></thead><tbody>${list.map(it => `<tr>
      <td><div class="t-name" data-open="${esc(it.id)}">${esc(it.name)}</div><span class="repo">${esc(it.id)}</span></td>
      <td><span class="badge cat">${esc(CATS[it.cat])}</span></td>
      <td class="t-sum">${esc(it.summary)}</td>
      <td class="num">${fmtNum(it.stars)}</td>
      <td class="num">${fmtNum(Math.round(velocity(it)))}</td>
      <td class="num">${fmtDate(it.created)}</td>
      <td class="num"><span class="badge st-${it._status}">${ago(it.pushed)}</span></td>
      <td class="num diff" title="${LABELS.diffShort[it.difficulty]}">${diffDots(it.difficulty)}</td>
      <td>${esc(it.license || '-')}</td>
      <td><button class="fav-btn ${favs.has(it.id) ? 'on' : ''}" data-fav="${esc(it.id)}">${favs.has(it.id) ? '★' : '☆'}</button></td>
    </tr>`).join('')}</tbody></table></div>`;
  }

  const EXAMPLES = LANG === 'ko'
    ? ['AI 티 안나는 글', '토큰 아끼는 플러그인', 'PPT 만들어주는', '회의록 자동으로', '내 컴퓨터에서 무료로', '사이트 정보 긁어오기', '목소리 복제', '코딩 몰라도 앱 만들기']
    : ['meeting notes', 'speech to text', 'PDF question answering', 'run locally free', 'web scraping', 'slide generator', 'image generation', 'voice cloning'];
  function renderInterp() {
    const box = $('#interp');
    if (!state.q) {
      box.innerHTML = `<span class="ip-label">${esc(T('이렇게도 찾아져요:'))}</span>${EXAMPLES.map(e => `<button class="ip-ex" data-example="${esc(e)}">${esc(e)}</button>`).join('')}`;
      return;
    }
    const a = engine.analyze(state.q);
    const parts = [];
    a.intents.forEach(k => parts.push(`<span class="ip-intent">${esc(k)}</span>`));
    a.groups.filter(g => !g.intent).forEach(g => parts.push(`<span class="ip-word">${esc(g.label)}</span>`));
    let html = parts.length ? `<span class="ip-label">${esc(T('이렇게 이해했어요:'))}</span>${parts.join('<span class="ip-plus">+</span>')}` : '';
    if (a.fixes.length) html += `<span class="ip-note">${esc(T('오타 교정:'))} ${a.fixes.map(([f, t]) => `${esc(f)} → <b>${esc(t)}</b>`).join(', ')}</span>`;
    if (a.ignored.length) html += `<span class="ip-note">${esc(T('찾지 못한 말:'))} ${a.ignored.map(esc).join(', ')}</span>`;
    const relaxed = engine.run(state.q).relaxed || [];
    if (relaxed.length) html += `<span class="ip-note">${T('조건을 <b>모두</b> 만족하는 결과는 없어서 <b>{c}</b> 조건은 빼고 보여드려요', { c: relaxed.map(esc).join(', ') })}</span>`;
    if (!a.groups.length && state.q.trim()) html = `<span class="ip-note">${esc(T('구체적인 단어가 없어서 전체를 보여드려요. 예:'))} ${EXAMPLES.slice(0, 3).map(e => `<button class="ip-ex" data-example="${esc(e)}">${esc(e)}</button>`).join('')}</span>`;
    box.innerHTML = html;
  }

  let lastList = [];
  function loadMore() {
    if (state.limit >= lastList.length) return;
    const start = state.limit;
    state.limit += PAGE;
    const chunk = lastList.slice(start, state.limit);
    if (state.view === 'table') { render(true); return; }
    $('#list').insertAdjacentHTML('beforeend', chunk.map(card).join(''));
    const rest = lastList.length - state.limit;
    $('#more').hidden = rest <= 0;
    $('#more').textContent = T('더 보기 ({n}개 남음)', { n: fmtNum(rest) });
    renderWeakMore(rest);
  }
  // 기본 결과를 다 본 뒤에, 숨겨 둔 '근거가 약한 결과'를 펼치는 버튼
  function renderWeakMore(rest) {
    const n = state.q && !state.weak ? weakRows().length : 0;
    const btn = $('#weakMore');
    btn.hidden = !n || rest > 0;
    btn.innerHTML = `${esc(T('근거가 약한 결과 {n}개 더 보기', { n: fmtNum(n) }))} <small>${esc(T('README에서만 언급되거나 흔한 말로만 걸린 저장소'))}</small>`;
  }
  let weakQ = '';
  function render(keepLimit) {
    if (keepLimit !== true) state.limit = PAGE;
    if (state.q !== weakQ) { state.weak = false; weakQ = state.q; }
    if (state.q && !state.sortTouched) state.sort = 'relevance';
    if (!state.q && state.sort === 'relevance') state.sort = 'stars';
    const sel = $('#sort');
    if (!sel.querySelector('option[value=relevance]') && state.q) sel.insertAdjacentHTML('afterbegin', `<option value="relevance">${esc(T('관련도 순'))}</option>`);
    if (!state.q) sel.querySelector('option[value=relevance]')?.remove();
    sel.value = state.sort;

    const list = filtered();
    lastList = list;
    $('#resultCount').innerHTML = T('{n}개 <small>/ 전체 {t}개</small>', { n: fmtNum(list.length), t: fmtNum(ITEMS.length) });
    const shown = list.slice(0, state.limit);
    const box = $('#list');
    box.className = state.view === 'table' ? '' : 'grid';
    box.innerHTML = state.view === 'table' ? (list.length ? table(shown) : '') : shown.map(card).join('');
    const rest = list.length - shown.length;
    $('#more').hidden = rest <= 0;
    $('#more').textContent = T('더 보기 ({n}개 남음)', { n: fmtNum(rest) });
    renderWeakMore(rest);
    $('#empty').hidden = list.length > 0;
    scheduleLiveMore();
    $$('.seg button').forEach(b => b.classList.toggle('active', b.dataset.view === state.view));
    $('#clearQ').hidden = !state.q;
    renderInterp();
    renderFilters();
    renderActive();
    writeHash();
  }

  // ── 즐겨찾기 ──
  function toggleFav(id) {
    favs.has(id) ? favs.delete(id) : favs.add(id);
    localStorage.setItem('arf:favs', JSON.stringify([...favs]));
    $('#favCount').textContent = favs.size;
    $$(`[data-fav="${CSS.escape(id)}"]`).forEach(b => { b.classList.toggle('on', favs.has(id)); b.textContent = favs.has(id) ? '★' : '☆'; });
    if ($('#view-favs').classList.contains('active')) renderFavs();
  }
  function renderFavs() {
    const list = ITEMS.filter(it => favs.has(it.id));
    $('#favList').innerHTML = list.map(card).join('');
    $('#favEmpty').hidden = list.length > 0;
  }

  // ── 비교 ──
  function toggleCompare(id, on) {
    const i = compare.indexOf(id);
    if (on && i < 0) {
      if (compare.length >= 4) { toast(T('최대 4개까지 비교할 수 있어요')); $$(`[data-cmp="${CSS.escape(id)}"]`).forEach(c => c.checked = false); return; }
      compare.push(id);
    } else if (!on && i >= 0) compare.splice(i, 1);
    $$('[data-cmp]').forEach(c => c.checked = compare.includes(c.dataset.cmp));
    renderCompareBar();
  }
  function renderCompareBar() {
    $('#compareBar').hidden = compare.length === 0;
    $('#compareItems').innerHTML = compare.map(id => `<button class="af" data-uncmp="${esc(id)}">${esc(BY_ID.get(id.toLowerCase()).name)}</button>`).join('');
    $('#openCompare').disabled = compare.length < 2;
    $('#openCompare').textContent = compare.length < 2 ? T('2개 이상 선택') : T('{n}개 비교하기', { n: compare.length });
  }
  function openCompare() {
    const its = compare.map(id => BY_ID.get(id.toLowerCase()));
    const row = (label, fn) => `<tr><th>${label}</th>${its.map(it => `<td>${fn(it)}</td>`).join('')}</tr>`;
    const best = (fn, max = true) => { const v = its.map(fn); return max ? Math.max(...v) : Math.min(...v); };
    const topStars = best(it => it.stars), topVel = best(velocity);
    openModal(`<h2 style="margin:0 0 14px">${esc(T('도구 비교'))}</h2><div class="table-wrap"><table class="tbl cmp-table"><tbody>
      ${row(T('이름'), it => `<span class="t-name" data-open="${esc(it.id)}">${esc(it.name)}</span><br><span class="repo">${esc(it.id)}</span>`)}
      ${row(T('분류'), it => esc(CATS[it.cat]))}
      ${row(T('무엇을 하나요'), it => esc(it.summary))}
      ${row(T('주요 기능'), it => `<ul class="features">${it.features.map(f => `<li>${esc(f)}</li>`).join('')}</ul>`)}
      ${row(T('별'), it => `${it.stars === topStars ? '🏆 ' : ''}${fmtNum(it.stars)}`)}
      ${row(T('하루 평균 별'), it => `${velocity(it) === topVel ? '🔥 ' : ''}${fmtNum(Math.round(velocity(it)))}`)}
      ${row(T('출시(생성)'), it => fmtDate(it.created))}
      ${row(T('최근 업데이트'), it => `${fmtDate(it.pushed)} (${ago(it.pushed)})`)}
      ${row(T('상태'), it => LABELS.status[it._status])}
      ${row(T('난이도'), it => `${diffDots(it.difficulty)} ${LABELS.diffShort[it.difficulty]}`)}
      ${row(T('필요 조건'), it => esc(it.requires.join(', ') || T('없음')))}
      ${row(T('호환 도구'), it => esc(it.platforms.join(', ') || '-'))}
      ${row(T('언어'), it => esc(it.language || '-'))}
      ${row(T('라이선스'), it => `${esc(it.license || '-')}<br><small>${LABELS.license[it._license]}</small>`)}
      ${row(T('설치'), it => isCmd(it.install) ? `<code>${esc(copyable(it.install))}</code>` : esc(it.install || '-'))}
    </tbody></table></div>`);
  }

  // ── 상세 ──
  function similar(it) {
    return ITEMS.filter(o => o !== it).map(o => {
      let s = 0;
      if (o.cat === it.cat) s += 3;
      s += o.goals.filter(g => it.goals.includes(g)).length * 2;
      s += o.tags.filter(t => it.tags.includes(t)).length;
      s += o.platforms.filter(p => it.platforms.includes(p)).length * 0.5;
      return { o, s };
    }).filter(x => x.s >= 3).sort((a, b) => b.s - a.s || b.o.stars - a.o.stars).slice(0, 6).map(x => x.o);
  }
  function cmdBlock(text) {
    return isCmd(text)
      ? `<div class="cmd"><code>${esc(copyable(text))}</code><button data-copy="${esc(copyable(text))}">${esc(T('복사'))}</button></div>`
      : `<div class="cmd plain"><code>${esc(text)}</code></div>`;
  }
  function openDetail(id) {
    const it = BY_ID.get(id.toLowerCase()) || LIVE.get(id.toLowerCase());
    if (!it) return;
    const warn = [];
    if (it._status === 'archived') warn.push(T('이 저장소는 보관(archived) 상태라 더 이상 개발되지 않아요. 아래 “비슷한 도구”의 대안을 함께 살펴보세요.'));
    else if (it._status === 'stale') warn.push(T('6개월 넘게 업데이트가 없어요. 최신 모델·도구와 호환되는지 확인하세요.'));
    if (it.goals.includes('security')) warn.push(T('보안 도구입니다. 반드시 본인 소유이거나 서면 허가를 받은 대상에만 사용하세요.'));
    if (/Deep-Live-Cam/.test(it.id)) warn.push(T('얼굴 교체 도구입니다. 당사자 동의 없는 사용은 불법이 될 수 있어요.'));
    if (!it.auto) warn.push(T('한국어 설명·설치법은 자동 정리한 참고 정보이며 출처와 대조하지 않았어요. README로 확인하세요.'));
    if (it.live) warn.push(T('GitHub 전체에서 방금 찾은 저장소예요. 연구소가 확인하지 않았으니 README를 꼭 확인하세요.'));
    else if (it.auto) warn.push(T('GitHub 토픽으로 자동 수집·분류된 저장소예요. 분류가 정확하지 않을 수 있으니 README를 꼭 확인하세요.'));
    const sims = it.live ? [] : similar(it);
    openModal(`
      <div class="d-head">
        <img class="avatar" src="${esc(avatar(it.id, 120))}" alt="">
        <div><h2>${esc(it.name)}</h2><a class="repo" href="https://github.com/${esc(it.id)}" target="_blank" rel="noopener">github.com/${esc(it.id)}</a></div>
      </div>
      <div style="margin-top:12px">${badges(it)}</div>
      <p class="d-sum">${esc(it.summary)}</p>
      ${it.description ? `<p class="d-desc">“${esc(it.description)}”</p>` : ''}
      ${warn.map(w => `<div class="warn-box">⚠ ${esc(w)}</div>`).join('')}
      <div class="d-stats">
        <div class="stat"><small>${esc(T('★ 별'))}</small><b>${fmtNum(it.stars)}</b></div>
        <div class="stat"><small>${esc(T('🔥 하루 평균 별'))}</small><b>${fmtNum(Math.round(velocity(it)))}</b></div>
        <div class="stat"><small>${esc(T('출시 (저장소 생성)'))}</small><b>${fmtDate(it.created)}</b></div>
        <div class="stat"><small>${esc(T('최근 업데이트'))}</small><b>${ago(it.pushed)}</b></div>
        <div class="stat"><small>${esc(T('포크'))}</small><b>${fmtNum(it.forks)}</b></div>
        <div class="stat"><small>${esc(T('언어'))}</small><b>${esc(it.language || '-')}</b></div>
        <div class="stat"><small>${esc(T('라이선스'))}</small><b>${esc(it.license || '-')}</b></div>
      </div>
      <nav class="d-nav">${[['secFeatures', T('기능')], ['secInstall', T('설치')], ['secUsage', T('사용방법')]].map(([k, l]) => `<button type="button" class="btn" data-jump="${k}">${esc(l)} ↓</button>`).join('')}</nav>
      <div class="d-sec" id="secFeatures"><h4>${esc(T('기능 자세히'))}</h4>
        ${it.features.length ? `<p class="rm-label">${esc(T('주요 기능'))}</p><ul>${it.features.map(f => `<li>${esc(f)}</li>`).join('')}</ul>` : ''}
        <div id="rmFeatures"><p class="rm-note">${esc(T('README 읽는 중…'))}</p></div></div>
      ${it.topics.length && it.auto ? `<div class="d-sec"><h4>${esc(T('GitHub 토픽'))}</h4><div class="topics">${it.topics.map(t => `<span>${esc(t)}</span>`).join('')}</div></div>` : ''}
      ${it.goals.length || it.audience.length ? `<div class="d-sec"><h4>${esc(T('이럴 때 추천'))}</h4><div class="badges">
        ${it.goals.map(g => `<span class="badge cat">${esc(GOALS[g])}</span>`).join('')}
        ${it.audience.map(a => `<span class="badge">${esc(LABELS.audience[a])}</span>`).join('')}
      </div></div>` : ''}
      ${it.platforms.length ? `<div class="d-sec"><h4>${esc(T('함께 쓰는 도구'))}</h4><div class="compat">${it.platforms.map(p => `<span>${esc(p)}</span>`).join('')}</div></div>` : ''}
      ${it.auto ? `<div class="d-sec" id="secInstall"><h4>${esc(T('설치'))}</h4>
        <p style="margin:0 0 8px;color:var(--muted)">${esc(T('README의 코드 블록에서 설치 명령을 찾아 보여드려요. 실행 전에 README에서 맥락을 확인하세요.')).replace('README', `<a href="https://github.com/${esc(it.id)}#readme" target="_blank" rel="noopener">README</a>`)}</p>
        <div id="readmeCmds"><button class="btn" data-readme="${esc(it.id)}" data-autoload>${esc(T('README 읽는 중…'))}</button></div></div>`
      : `<div class="d-sec" id="secInstall"><h4>${esc(T('빠른 시작'))}</h4><ol class="steps">
        <li><b>${esc(T('준비물'))}</b> — ${esc(it.requires.join(', ') || T('특별히 없음'))} <small style="color:var(--faint)">(${esc(T('난이도:'))} ${LABELS.difficulty[it.difficulty]})</small></li>
        <li><b>${esc(T('설치'))}</b>${cmdBlock(it.install || T('README 참고'))}</li>
        <li><b>${esc(T('사용법 확인'))}</b> — ${esc(T('아래 ‘사용방법’에서 확인하세요.'))}
          <div id="readmeCmds" style="margin-top:8px"><button class="btn" data-readme="${esc(it.id)}">${esc(T('README에서 다른 설치 명령 찾기'))}</button></div></li>
      </ol>${it.install && isCmd(it.install) ? installGuide(it.id, [copyable(it.install)]) : ''}</div>`}
      <div class="d-sec" id="secUsage"><h4>${esc(T('사용방법'))}</h4>
        <div id="rmUsage"><p class="rm-note">${esc(T('README 읽는 중…'))}</p></div></div>
      ${sims.length ? `<div class="d-sec"><h4>${esc(T('비슷한 도구 · 대안'))}</h4><div class="similar">${sims.map(o =>
        `<button class="sim" data-open="${esc(o.id)}"><b>${esc(o.name)} <span style="color:var(--star);font-weight:600;font-size:12px">★ ${fmtShort(o.stars)}</span></b><small>${esc(o.summary)}</small></button>`).join('')}</div></div>` : ''}
      <div class="d-links">
        <a class="btn primary" href="https://github.com/${esc(it.id)}" target="_blank" rel="noopener">${esc(T('GitHub에서 보기 ↗'))}</a>
        ${it.homepage ? `<a class="btn" href="${esc(it.homepage)}" target="_blank" rel="noopener">${esc(T('공식 사이트 ↗'))}</a>` : ''}
        <a class="btn" href="https://github.com/${esc(it.id)}/issues" target="_blank" rel="noopener">${esc(T('이슈 ({n})', { n: fmtNum(it.issues) }))}</a>
        <a class="btn" href="https://github.com/${esc(it.id)}/releases" target="_blank" rel="noopener">${esc(T('릴리스'))}</a>
        ${it.live ? '' : `<button class="btn" data-fav="${esc(it.id)}">${esc(favs.has(it.id) ? T('★ 즐겨찾기됨') : T('☆ 즐겨찾기'))}</button>`}
      </div>`);
    showReadmeGuide(it);
    const auto = $('#modalBody [data-autoload]');
    if (auto) showReadmeCommands(auto);
  }
  function openModal(html) {
    $('#modalBody').innerHTML = html;
    const m = $('#modal');
    if (!m.open) m.showModal();
    m.scrollTop = 0;
  }

  // ── README에서 설치 명령 추출 ──
  const INSTALL_RE = /^\s*(?:\$\s*)?((?:npm|npx|pnpm|yarn|bun|bunx|pip3?|pipx|uv|uvx|brew|curl|wget|docker|docker-compose|go install|cargo install|git clone|claude (?:mcp|plugin)|\/plugin|irm|winget|ollama)\b.*)$/i;
  const README_NAMES = ['README.md', 'readme.md', 'Readme.md', 'README.MD', 'README.markdown'];
  const readmeCache = new Map(); // 같은 파일은 한 번만 받음
  function fetchRaw(id, path) {
    const key = `${id}/${path}`;
    if (!readmeCache.has(key)) {
      const p = fetch(`https://raw.githubusercontent.com/${id}/HEAD/${path.split('/').map(encodeURIComponent).join('/')}`)
        .then(async res => ({ status: res.status, text: res.ok ? await res.text() : null }));
      p.then(r => { if (r.status !== 200 && r.status !== 404) readmeCache.delete(key); }, () => readmeCache.delete(key));
      readmeCache.set(key, p);
    }
    return readmeCache.get(key);
  }
  async function loadReadme(id) {
    let status = 404;
    for (const name of README_NAMES) {
      const r = await fetchRaw(id, name);
      if (r.text != null) return { name, text: r.text };
      status = r.status;
      if (status !== 404) break;
    }
    throw new Error(T('README를 불러오지 못했어요 ({s})', { s: status }));
  }

  // ── 기능·사용방법 (README 원문에서 고름) ──
  const RG = window.ReadmeGuide;
  async function guideData(id) {
    const main = await loadReadme(id);
    const opt = path => ({ id, dir: path.includes('/') ? path.slice(0, path.lastIndexOf('/') + 1) : '', copyLabel: T('복사') });
    const tag = (r, path, own) => {
      const url = `https://github.com/${id}/blob/HEAD/${path}`;
      for (const x of [...r.features, ...r.usage]) Object.assign(x, { url: x.anchor ? `${url}#${x.anchor}` : url, own });
      return r;
    };
    const res = tag(RG.extract(main.text, opt(main.name)), main.name, false);
    // 저장소가 따로 만든 우리 판 언어 README가 있으면 먼저, 없는데 원문이 한자·가나·한글 위주면 영어판
    let path = LANG === 'en' ? '' : RG.localizedPath(main.text, id, LANG), own = !!path;
    if (!path && RG.cjkShare(main.text) > 0.15) { path = RG.localizedPath(main.text, id, 'en'); own = LANG === 'en' && !!path; }
    if (path) {
      try {
        const other = await fetchRaw(id, path);
        if (other.text != null) {
          const alt = tag(RG.extract(other.text, opt(path)), path, own);
          if (alt.usage.length) res.usage = alt.usage;
          if (alt.features.length && (alt.features[0].title || !res.features[0]?.title)) res.features = alt.features;
          if (alt.docs.length) res.docs = alt.docs;
        }
      } catch { /* 번역본을 못 받으면 원문을 씀 */ }
    }
    return res;
  }
  const outLink = (url, label) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>`;
  function guideBlock(list) {
    const own = list.some(x => x.own);
    const note = own ? T('이 저장소가 한국어로 따로 만든 README에서 가져왔어요. 영어 원문보다 늦게 고쳐졌을 수 있어요.')
      : T('README 원문을 그대로 옮긴 것이에요(대부분 영어). 어려운 문장은 번역기에 붙여 넣어 읽어 보세요.');
    return `<p class="rm-note">${esc(note)}</p>` + list.map(x => `<div class="rm-sec">
      <p class="rm-label">${esc(x.title || T('README의 소개 글'))}</p>
      <div class="rm-body"${!x.own && LANG !== 'en' && RG.cjkShare(x.html) < 0.05 ? ' lang="en"' : ''}>${x.html}</div>
      <p class="rm-src">${x.cut ? `${esc(T('일부만 보여 드려요. 나머지는 원문에서 볼 수 있어요.'))} ` : ''}${outLink(x.url, T('원문에서 보기 ↗'))}</p></div>`).join('');
  }
  async function showReadmeGuide(it) {
    const fBox = $('#rmFeatures'), uBox = $('#rmUsage');
    const readme = `https://github.com/${it.id}#readme`;
    const fallback = [outLink(readme, T('README 원문 ↗')), it.homepage ? outLink(it.homepage, T('공식 사이트 ↗')) : ''].filter(Boolean).join(' · ');
    const none = msg => `<p class="rm-none">${esc(msg)}</p><p>${fallback}</p>`;
    let g;
    try { g = await guideData(it.id); }
    catch (e) { fBox.innerHTML = uBox.innerHTML = none(e.message); return; }
    fBox.innerHTML = g.features.length ? guideBlock(g.features)
      : it.features.length ? `<p>${fallback}</p>` : none(T('README에서 기능을 설명한 부분을 찾지 못했어요. 원문에서 확인해 주세요.'));
    const docs = g.docs.length ? `<p class="rm-label">${esc(T('README에 적힌 문서 링크'))}</p><ul>${g.docs.map(d => `<li>${outLink(d.url, d.label)}</li>`).join('')}</ul>` : '';
    uBox.innerHTML = `<p class="rm-warn">${esc(T('병원 PC에서는 먼저 전산 담당자의 허락을 받으세요. 환자 정보는 절대 넣지 마세요.'))}</p>`
      + (g.usage.length ? guideBlock(g.usage) + docs
        : `<p class="rm-none">${esc(T('README에서 ‘사용방법’ 부분을 찾지 못했어요. 지어내서 적지 않고 원문 링크를 안내해 드려요.'))}</p>${docs}<p>${fallback}</p>`);
  }

  async function readmeCommands(id) {
    const { text } = await loadReadme(id);
    const found = [];
    let inCode = false;
    for (const line of text.split(/\r?\n/)) {
      if (/^\s*```/.test(line)) { inCode = !inCode; continue; }
      if (!inCode) continue;
      const m = line.match(INSTALL_RE);
      if (m) {
        const cmd = m[1].replace(/\s+#.*$/, '').replace(/\\$/, '').trim();
        if (cmd.length > 4 && cmd.length < 220 && !found.includes(cmd)) found.push(cmd);
      }
      if (found.length >= 8) break;
    }
    return found;
  }
  // ── 초보자용 설치 순서 안내 ──
  // 명령 종류만 보고 일반적인 순서를 보여 줍니다. 근거: Claude Code 문서(code.claude.com), skills CLI README(vercel-labs/skills).
  function cmdKind(c) {
    if (/^\/plugin\b/i.test(c)) return 'claude';
    if (/^npx\s+(-y\s+)?skills\b/i.test(c)) return 'skills';
    if (/^(curl|wget|irm)\b/i.test(c)) return 'script';
    if (/^(npm|npx|pnpm|yarn|bun|bunx)\b/i.test(c)) return 'node';
    if (/^(pip3?|pipx|uv|uvx|python3?)\b/i.test(c)) return 'python';
    if (/^git\s+clone\b/i.test(c)) return 'git';
    if (/^docker(-compose)?\b/i.test(c)) return 'docker';
    return 'other';
  }
  function installGuide(id, cmds) {
    if (!cmds.length) return '';
    const cmdRow = c => `<div class="cmd"><code>${esc(c)}</code><button data-copy="${esc(c)}">${esc(T('복사'))}</button></div>`;
    const p = s => `<p>${esc(s)}</p>`;
    const link = (href, label) => `<p><a href="${href}" target="_blank" rel="noopener">${esc(label)}</a></p>`;
    const os = (label, list) => `<p class="os">${label}</p>${list.map(cmdRow).join('')}`;
    const check = c => p(T('설치됐는지 확인: 터미널에 아래를 입력해 버전 번호가 나오면 준비 끝이에요.')) + cmdRow(c);
    const KIND = {
      claude: {
        title: T('Claude Code 플러그인으로 설치'),
        need: p(T('Claude Code가 필요해요. 없으면 터미널에서 아래 명령으로 설치합니다.')) + os('Windows (PowerShell)', ['irm https://claude.ai/install.ps1 | iex']) + os('Mac', ['curl -fsSL https://claude.ai/install.sh | bash']) + p(T('설치가 끝나면 터미널을 닫고 새로 열어 주세요.')) + check('claude --version') + link('https://code.claude.com/docs/en/quickstart', T('Claude Code 공식 설치 안내')),
        run: p(T('만든 폴더에서 claude 를 입력하고 Enter를 누릅니다. 처음이면 로그인 안내가 나와요(계정 필요).')) + cmdRow('claude') + p(T('Claude Code 입력창이 열리면, 아래 명령을 위에서부터 한 줄씩 붙여 넣고 Enter를 누릅니다. PowerShell 창이 아니라 Claude Code 입력창이에요.')),
        after: p(T('설치 범위를 묻는 화면이 나오면, 혼자 쓸 때는 Install for you(사용자 범위)를 고릅니다.')) + p(T('새로 고치라는 안내가 나오면 /reload-plugins 를 입력합니다.')),
        verify: p(T('Claude Code에서 / 를 입력해 설치한 플러그인 이름의 명령이 보이면 성공이에요.')),
        remove: p(T('지울 때는 Claude Code에서 /plugin uninstall 을 입력하고 목록에서 고릅니다.'))
      },
      skills: {
        title: T('스킬 설치 도구(npx skills)로 설치'),
        need: p(T('Node.js 22.20 이상이 필요해요. 아래 사이트에서 LTS 버전을 내려받아 설치합니다.')) + link('https://nodejs.org/', 'nodejs.org') + p(T('설치가 끝나면 터미널을 닫고 새로 열어 주세요.')) + check('node --version') + p(T('Windows에서 이 시스템에서 스크립트를 실행할 수 없다는 오류가 나오면, 명령의 npx 는 npx.cmd 로, npm 은 npm.cmd 로 바꿔 입력하세요.')),
        run: p(T('아래 여러 줄 중 내가 쓰는 도구에 맞는 한 줄만 골라 붙여 넣고 Enter를 누릅니다.')),
        after: p(T('--agent 뒤의 이름은 설치할 AI 도구예요(예: codex, cursor, claude-code). --global 이 붙으면 내 컴퓨터의 모든 프로젝트에, 없으면 지금 폴더에만 설치됩니다.')) + p(T('화면에 질문이 나오면 안내를 읽고 고른 뒤 Enter를 누릅니다.')),
        verify: p(T('설치된 목록을 확인합니다.')) + cmdRow('npx skills list'),
        remove: p(T('지울 때는 아래를 입력합니다.')) + cmdRow('npx skills remove')
      },
      node: {
        title: T('Node.js 도구로 설치 (npm · npx)'),
        need: p(T('Node.js가 필요해요. 아래 사이트에서 LTS 버전을 내려받아 설치합니다.')) + link('https://nodejs.org/', 'nodejs.org') + p(T('설치가 끝나면 터미널을 닫고 새로 열어 주세요.')) + check('node --version') + p(T('Windows에서 이 시스템에서 스크립트를 실행할 수 없다는 오류가 나오면, 명령의 npx 는 npx.cmd 로, npm 은 npm.cmd 로 바꿔 입력하세요.')),
        run: p(T('필요한 명령을 골라 한 줄씩 붙여 넣고 Enter를 누릅니다. 순서는 README를 따르세요.')),
        after: p(T('-g 가 붙은 명령은 내 컴퓨터 전체에 설치합니다.'))
      },
      python: {
        title: T('Python 도구로 설치 (pip · uv)'),
        need: p(T('Python이 필요해요. Windows에서는 설치 첫 화면의 Add python.exe to PATH 를 체크하세요.')) + link('https://www.python.org/downloads/', 'python.org') + check('python --version') + p(T('명령이 uv 로 시작하면 uv도 설치해야 해요.')) + link('https://docs.astral.sh/uv/', 'docs.astral.sh/uv'),
        run: p(T('필요한 명령을 골라 한 줄씩 붙여 넣고 Enter를 누릅니다. 순서는 README를 따르세요.'))
      },
      git: {
        title: T('소스 코드를 내려받기 (git clone)'),
        need: p(T('Git이 필요해요.')) + link('https://git-scm.com/downloads', 'git-scm.com') + check('git --version'),
        run: p(T('아래 명령을 붙여 넣으면 지금 폴더 안에 새 폴더가 생깁니다.')),
        after: p(T('그다음 cd 폴더이름 으로 새 폴더에 들어간 뒤, README의 다음 순서를 따릅니다.'))
      },
      docker: {
        title: T('Docker로 실행'),
        need: p(T('Docker Desktop을 설치하고 실행해 둔 상태여야 해요.')) + link('https://www.docker.com/products/docker-desktop/', 'docker.com') + check('docker --version'),
        run: p(T('필요한 명령을 골라 한 줄씩 붙여 넣고 Enter를 누릅니다. 순서는 README를 따르세요.'))
      },
      script: {
        title: T('설치 스크립트 실행'),
        need: `<p class="warn">${esc(T('인터넷에서 받은 스크립트를 바로 실행하는 명령이에요. 내용을 잘 모르면 실행하지 말고 전산 담당자에게 먼저 확인받으세요.'))}</p>`,
        run: p(T('명령에 bash 나 sh 가 있으면 Mac·Linux용이에요. irm 으로 시작하면 Windows PowerShell용입니다.'))
      },
      other: {
        title: T('그 밖의 방법'),
        need: p(T('명령 맨 앞 단어의 프로그램이 먼저 설치되어 있어야 해요(예: brew는 Mac용 설치 도구). 모르겠으면 README의 준비물을 확인하세요.')),
        run: p(T('필요한 명령을 골라 한 줄씩 붙여 넣고 Enter를 누릅니다. 순서는 README를 따르세요.'))
      }
    };
    const groups = [];
    for (const c of cmds) {
      const k = cmdKind(c);
      let g = groups.find(x => x.k === k);
      if (!g) groups.push(g = { k, list: [] });
      g.list.push(c);
    }
    const step = (title, body) => `<li><b>${esc(title)}</b>${body}</li>`;
    const methods = groups.map((g, i) => {
      const K = KIND[g.k];
      const terminal = p(T('Windows: 시작 버튼을 누르고 PowerShell 을 입력해 Windows PowerShell을 엽니다.')) + p(T('Mac: Command + 스페이스바를 누르고 터미널(Terminal)을 입력해 엽니다.'));
      const folder = p(T('중요한 자료가 없는 연습용 새 폴더에서 해 보세요. 아래를 한 줄씩 입력합니다.'))
        + os('Windows', ['mkdir $HOME\\ai-test', 'cd $HOME\\ai-test'])
        + os('Mac', ['mkdir -p ~/ai-test', 'cd ~/ai-test'])
        + p(T('폴더가 이미 있다는 오류가 나오면 무시하고 cd 줄만 실행하면 됩니다.'));
      const run = K.run + g.list.flatMap(c => c.split(/\s+&&\s+/)).map(cmdRow).join('') + (K.after || '') + p(T('붙여넣기는 Ctrl + V(Mac은 Command + V)이고, PowerShell에서는 마우스 오른쪽 클릭도 돼요.'));
      const verify = K.verify || p(T('오류 없이 끝나면 README의 사용법대로 실행해 보세요. 빨간 글씨의 오류가 나오면 그 내용을 복사해 전산 담당자에게 보여 주세요.'));
      return `<details class="guide-m"${i === 0 ? ' open' : ''}><summary>${esc(K.title)}</summary><ol class="guide-steps">`
        + step(T('준비물 확인'), K.need)
        + step(T('터미널 열기'), terminal)
        + step(T('작업할 폴더 만들고 들어가기'), folder)
        + step(T('설치 명령 실행'), run)
        + step(T('설치 확인'), verify)
        + (K.remove ? step(T('지우는 방법'), K.remove) : '')
        + `</ol></details>`;
    }).join('');
    return `<div class="guide"><h5>${esc(T('처음 쓰는 분을 위한 설치 순서'))}</h5>`
      + `<p class="warn">${esc(T('병원 PC에서는 먼저 전산 담당자의 허락을 받으세요. 환자 정보는 절대 넣지 마세요.'))}</p>`
      + (groups.length > 1 ? p(T('설치 방법이 여러 가지예요. 내가 쓰는 도구에 맞는 것 하나만 따라 하세요.')) : '')
      + methods
      + `<p class="note">${esc(T('명령 종류를 보고 만든 일반적인 순서예요. 저장소마다 다를 수 있으니 README를 함께 확인하세요.'))} <a href="https://github.com/${esc(id)}#readme" target="_blank" rel="noopener">README</a></p></div>`;
  }

  async function showReadmeCommands(btn) {
    const id = btn.dataset.readme, box = btn.parentElement;
    btn.disabled = true; btn.textContent = T('README 읽는 중…');
    try {
      const cmds = await readmeCommands(id);
      if (cmds.length) box.closest('.d-sec')?.querySelector(':scope > .guide')?.remove();
      box.innerHTML = cmds.length
        ? `<small style="color:var(--faint)">${esc(T('README의 코드 블록에서 찾은 명령 (자동 추출 — 실행 전 맥락을 확인하세요)'))}</small>
           <div style="display:flex;flex-direction:column;gap:6px;margin-top:6px">${cmds.map(c => `<div class="cmd"><code>${esc(c)}</code><button data-copy="${esc(c)}">${esc(T('복사'))}</button></div>`).join('')}</div>${installGuide(id, cmds)}`
        : `<small style="color:var(--faint)">${esc(T('README에서 설치 명령을 찾지 못했어요. GitHub에서 직접 확인해 주세요.'))}</small>`;
    } catch (e) { box.innerHTML = `<small style="color:var(--bad)">${esc(e.message)}</small>`; }
  }

  // ── GitHub API ──
  const GH = 'https://api.github.com';
  async function ghSearch(q, sort = 'stars', per = 30) {
    const res = await fetch(`${GH}/search/repositories?q=${encodeURIComponent(q)}&sort=${sort}&order=desc&per_page=${per}`, { headers: { Accept: 'application/vnd.github+json' } });
    if (res.status === 403 || res.status === 429) {
      const reset = +res.headers.get('x-ratelimit-reset');
      const wait = reset ? Math.max(1, Math.ceil(reset - Date.now() / 1000)) : 60;
      const err = new Error(T('GitHub 검색 한도에 걸렸어요. 약 {w}초 뒤에 다시 시도하세요.', { w: wait })); err.wait = wait; throw err;
    }
    if (!res.ok) throw new Error(T('GitHub 응답 오류 ({s})', { s: res.status }));
    return res.json();
  }

  // 카탈로그 별 새로고침 (6개씩 묶어 검색 API 사용)
  async function refreshStars() {
    const btn = $('#refreshStars');
    if (btn.disabled) return;
    btn.disabled = true;
    const ids = ITEMS.filter(it => !it.auto).map(it => it.id);
    let done = 0, updated = 0;
    try {
      for (let i = 0; i < ids.length; i += 6) {
        const batch = ids.slice(i, i + 6);
        btn.textContent = `↻ ${Math.round((done / ids.length) * 100)}%`;
        let json;
        try { json = await ghSearch(batch.map(r => `repo:${r}`).join(' '), 'stars', 100); }
        catch (e) {
          if (e.wait && e.wait < 90) { toast(T('한도 대기 중… {w}초', { w: e.wait })); await new Promise(r => setTimeout(r, (e.wait + 1) * 1000)); i -= 6; continue; }
          throw e;
        }
        for (const r of json.items || []) {
          const it = BY_ID.get(r.full_name.toLowerCase());
          if (!it) continue;
          it.stars = r.stargazers_count; it.forks = r.forks_count; it.pushed = r.pushed_at; it.archived = r.archived; it.issues = r.open_issues_count;
          it._status = statusOf(it); updated++;
        }
        done += batch.length;
        render();
        await new Promise(r => setTimeout(r, 6300));
      }
      const snap = Object.fromEntries(ITEMS.filter(it => !it.auto).map(it => [it.id, [it.stars, it.forks, it.pushed, it.archived, it.issues]]));
      localStorage.setItem('arf:snap', JSON.stringify({ at: new Date().toISOString(), snap }));
      setDateLabels(new Date().toISOString());
      toast(T('{n}개 저장소를 최신 정보로 갱신했어요', { n: updated }));
    } catch (e) { toast(e.message); }
    btn.disabled = false; btn.textContent = T('↻ 별 새로고침');
  }
  function loadSnapshot() {
    try {
      const s = JSON.parse(localStorage.getItem('arf:snap') || 'null');
      if (!s || new Date(s.at) <= new Date(DATA.generated)) return DATA.generated;
      for (const it of ITEMS) {
        const v = s.snap[it.id]; if (!v) continue;
        [it.stars, it.forks, it.pushed, it.archived, it.issues] = v; it._status = statusOf(it);
      }
      return s.at;
    } catch { return DATA.generated; }
  }
  function setDateLabels(iso) {
    const d = new Date(iso);
    const label = `${fmtDate(iso)} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    $('#footDate').textContent = label;
    const curated = ITEMS.length - AUTO.length;
    $('#heroSub').innerHTML = AUTO.length
      ? T('GitHub AI 저장소 <b>{n}개</b> 색인 (큐레이션 {c} + 자동 수집 {a}) · 색인에 없으면 GitHub 전체를 실시간으로 함께 찾아요 · 데이터 {l} 기준', { n: fmtNum(ITEMS.length), c: curated, a: fmtNum(AUTO.length), l: label })
      : T('엄선한 AI 에이전트·플러그인·스킬·MCP·모델 <b>{c}개</b> · GitHub 데이터 {l} 기준', { c: curated, l: label });
  }

  // ── 메인 검색에 붙는 GitHub 실시간 결과 ──
  const liveCache = new Map();
  let liveTimer, liveSeq = 0;
  const toEnglishQuery = q => engine.analyze(q).live;
  function scheduleLiveMore() {
    clearTimeout(liveTimer);
    const box = $('#liveMore');
    const en = state.q.length >= 2 ? toEnglishQuery(state.q) : '';
    if (!en) { box.hidden = true; return; }
    box.hidden = false;
    const key = en;
    if (liveCache.has(key)) { paintLiveMore(key, liveCache.get(key)); return; }
    $('#liveMoreBody').innerHTML = '';
    $('#liveMoreStatus').textContent = T('GitHub 전체에서 찾는 중…');
    liveTimer = setTimeout(async () => {
      const seq = ++liveSeq;
      try {
        const json = await ghSearch(`${en} stars:>=20 archived:false`, 'stars', 30);
        liveCache.set(key, json);
        if (seq === liveSeq) paintLiveMore(key, json);
      } catch (e) { if (seq === liveSeq) $('#liveMoreStatus').innerHTML = `<span class="err">${esc(e.message)}</span>`; }
    }, 1100);
  }
  function paintLiveMore(key, json) {
    const extra = json.items.filter(r => !BY_ID.has(r.full_name.toLowerCase()));
    $('#liveMoreStatus').innerHTML = T('GitHub 전체 검색 “<b>{k}</b>” — {t}개 중 색인에 없는 상위 {e}개', { k: esc(key), t: fmtNum(json.total_count), e: extra.length });
    $('#liveMoreBody').innerHTML = extra.slice(0, 12).map(liveCard).join('');
  }

  // ── 실시간 검색 ──
  const LIVE_TYPES = {
    '': 'ai OR llm OR agent', agent: 'ai agent', coding: 'coding agent', mcp: 'mcp server', skill: 'claude skills',
    llm: 'llm model weights', rag: 'rag', media: 'diffusion OR text-to-speech OR video generation',
  };
  async function liveSearch() {
    const q = $('#lq').value.trim(), type = $('#lType').value, created = $('#lCreated').value, stars = $('#lStars').value, sort = $('#lSort').value;
    const parts = [q || LIVE_TYPES[type], q && type ? LIVE_TYPES[type] : '', `stars:>=${stars}`, 'archived:false'];
    if (created) parts.push(`created:>=${new Date(NOW - created * DAY).toISOString().slice(0, 10)}`);
    const query = parts.filter(Boolean).join(' ');
    const st = $('#liveStatus');
    st.innerHTML = T('검색 중…');
    $('#liveList').innerHTML = '';
    try {
      const json = await ghSearch(query, sort, 30);
      st.innerHTML = `${T('GitHub에서 <b>{t}</b>개 찾음 · 상위 {n}개 표시', { t: fmtNum(json.total_count), n: json.items.length })} <small style="color:var(--faint)">— ${esc(T('검색식:'))} <code>${esc(query)}</code></small>`;
      $('#liveList').innerHTML = json.items.map(liveCard).join('') || '';
      if (!json.items.length) st.innerHTML += '<br>' + esc(T('결과가 없어요. 키워드를 영어로 바꾸거나 기간·최소 별 조건을 넓혀 보세요.'));
    } catch (e) { st.innerHTML = `<span class="err">${esc(e.message)}</span>`; }
  }
  const LIVE = new Map(); // 색인에 없는 실시간 결과 (상세창용)
  function keepLive(r) {
    const it = {
      id: r.full_name, name: r.name, cat: 'other', summary: r.description || T('(설명 없음)'), features: [], tags: [], platforms: [],
      install: null, difficulty: 0, requires: [], goals: [], audience: [], description: '', stars: r.stargazers_count, forks: r.forks_count,
      created: r.created_at, pushed: r.pushed_at, license: r.license?.spdx_id ?? null, language: r.language, topics: r.topics || [],
      homepage: /^https?:\/\//i.test(r.homepage || '') ? r.homepage : '', archived: !!r.archived, issues: r.open_issues_count, auto: true, live: true,
    };
    it._status = statusOf(it);
    LIVE.set(it.id.toLowerCase(), it);
  }
  function liveCard(r) {
    const cat = BY_ID.get(r.full_name.toLowerCase());
    if (!cat) keepLive(r);
    const vel = r.stargazers_count / Math.max(1, days(r.created_at));
    return `<article class="card">
      <div class="card-head">
        <img class="avatar" src="${esc(r.owner?.avatar_url)}&s=80" alt="" loading="lazy">
        <div class="card-title">
          <h3><a href="${esc(r.html_url)}" target="_blank" rel="noopener" style="color:inherit">${esc(r.name)}</a></h3>
          <span class="repo">${esc(r.full_name)}</span>
        </div>
      </div>
      <div class="badges">
        ${cat ? `<span class="badge cat">${esc(T('카탈로그 수록'))} · ${esc(CATS[cat.cat])}</span>` : ''}
        ${days(r.created_at) <= 90 ? '<span class="badge new">NEW</span>' : ''}
        <span class="badge st-${days(r.pushed_at) <= 30 ? 'active' : days(r.pushed_at) <= 180 ? 'slow' : 'stale'}">${esc(T('업데이트'))} ${ago(r.pushed_at)}</span>
      </div>
      <p class="summary" ${cat ? '' : 'lang="en"'}>${cat ? esc(cat.summary) : esc(r.description || T('(설명 없음)'))}</p>
      ${r.topics?.length ? `<div class="topics">${r.topics.slice(0, 8).map(t => `<span>${esc(t)}</span>`).join('')}</div>` : ''}
      <div class="meta">
        <span class="stars">★ <b>${fmtShort(r.stargazers_count)}</b></span>
        <span>🔥 ${esc(T('하루'))} ${fmtNum(Math.round(vel))}</span>
        <span>${esc(T('출시'))} ${fmtDate(r.created_at)}</span>
        ${r.language ? `<span>${esc(r.language)}</span>` : ''}
        <span>${esc(r.license?.spdx_id && r.license.spdx_id !== 'NOASSERTION' ? r.license.spdx_id : T('라이선스 확인'))}</span>
      </div>
      <div class="card-actions">
        <button class="btn primary" data-open="${esc(cat ? cat.id : r.full_name)}">${esc(T('기능·설치·사용법'))}</button>
        ${cat ? '' : `<a class="btn" href="${esc(r.html_url)}" target="_blank" rel="noopener">GitHub ↗</a>`}
        <span data-wrap><button class="btn" data-readme-inline="${esc(r.full_name)}">${esc(T('설치 명령 찾기'))}</button></span>
      </div>
    </article>`;
  }
  async function inlineReadme(btn) {
    const id = btn.dataset.readmeInline;
    btn.disabled = true; btn.textContent = T('읽는 중…');
    try {
      const cmds = await readmeCommands(id);
      const cardEl = btn.closest('.card');
      const box = document.createElement('div');
      box.innerHTML = cmds.length
        ? `<div style="display:flex;flex-direction:column;gap:6px">${cmds.slice(0, 4).map(c => `<div class="cmd"><code>${esc(c)}</code><button data-copy="${esc(c)}">${esc(T('복사'))}</button></div>`).join('')}</div>`
        : `<small style="color:var(--faint)">${esc(T('README에서 설치 명령을 찾지 못했어요.'))}</small>`;
      cardEl.insertBefore(box, cardEl.querySelector('.card-actions'));
      btn.remove();
    } catch (e) { btn.textContent = T('불러오기 실패'); toast(e.message); }
  }

  // ── 탭 ──
  function showTab(name) {
    $$('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
    $$('.view').forEach(v => v.classList.toggle('active', v.id === `view-${name}`));
    if (name === 'favs') renderFavs();
    if (name === 'live' && !$('#liveList').children.length && !$('#liveStatus').textContent) liveSearch();
    window.scrollTo({ top: 0 });
  }

  // ── 이벤트 ──
  let qTimer;
  $('#q').addEventListener('input', e => {
    clearTimeout(qTimer);
    qTimer = setTimeout(() => { state.q = e.target.value.trim(); render(); }, 120);
  });
  $('#clearQ').addEventListener('click', () => { $('#q').value = ''; state.q = ''; render(); $('#q').focus(); });
  $('#sort').addEventListener('change', e => { state.sort = e.target.value; state.sortTouched = true; render(); });
  $$('.seg button').forEach(b => b.addEventListener('click', () => { state.view = b.dataset.view; render(); }));
  $('#f-stars').addEventListener('input', e => { state.minStars = +e.target.value; render(); });
  $('#resetFilters').addEventListener('click', resetAll);
  $('#toggleFilters').addEventListener('click', () => $('#filters').classList.toggle('open'));
  $('#refreshStars').addEventListener('click', refreshStars);
  $('#emptyToLive').addEventListener('click', () => { $('#lq').value = toEnglishQuery(state.q) || state.q; showTab('live'); liveSearch(); });
  $('#liveMoreAll').addEventListener('click', () => { $('#lq').value = toEnglishQuery(state.q); $('#lCreated').value = ''; $('#lStars').value = '10'; showTab('live'); liveSearch(); });
  $('#more').addEventListener('click', loadMore);
  $('#weakMore').addEventListener('click', () => { state.weak = true; state.limit = lastList.length + PAGE; render(true); });
  new IntersectionObserver(es => { if (es[0].isIntersecting && $('#view-catalog').classList.contains('active')) loadMore(); }, { rootMargin: '600px' }).observe($('#more'));
  $$('.tab').forEach(t => t.addEventListener('click', () => showTab(t.dataset.tab)));
  $('#liveForm').addEventListener('submit', e => { e.preventDefault(); liveSearch(); });
  $$('[data-preset]').forEach(b => b.addEventListener('click', () => {
    const p = b.dataset.preset;
    $('#lq').value = '';
    $('#lType').value = p === 'trend' ? '' : p;
    $('#lCreated').value = '30'; $('#lStars').value = p === 'trend' ? '1000' : '100'; $('#lSort').value = 'stars';
    liveSearch();
  }));
  $('#modalClose').addEventListener('click', () => $('#modal').close());
  $('#modal').addEventListener('click', e => { if (e.target.id === 'modal') e.target.close(); });
  $('#openCompare').addEventListener('click', openCompare);
  $('#clearCompare').addEventListener('click', () => { compare.length = 0; $$('[data-cmp]').forEach(c => c.checked = false); renderCompareBar(); });
  document.addEventListener('keydown', e => {
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) {
      e.preventDefault(); showTab('catalog'); $('#q').focus();
    }
  });

  // 위임 클릭
  document.addEventListener('click', e => {
    const t = e.target.closest('[data-open],[data-fav],[data-copy],[data-goal],[data-uncmp],.af,[data-sort],[data-readme],[data-readme-inline],[data-example],[data-jump]');
    if (!t) return;
    if (t.dataset.example) { state.q = t.dataset.example; $('#q').value = state.q; render(); return; }
    if (t.dataset.open) { openDetail(t.dataset.open); return; }
    if (t.dataset.fav) {
      toggleFav(t.dataset.fav);
      if (t.closest('#modalBody') && t.classList.contains('btn')) t.textContent = favs.has(t.dataset.fav) ? T('★ 즐겨찾기됨') : T('☆ 즐겨찾기');
      return;
    }
    if (t.dataset.copy) { copy(t.dataset.copy, t.closest('.rm-code') ? T('복사했어요') : ''); return; }
    if (t.dataset.jump) { $(`#${t.dataset.jump}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    if (t.dataset.goal) { const g = t.dataset.goal; state.goals.has(g) ? state.goals.delete(g) : state.goals.add(g); render(); return; }
    if (t.dataset.uncmp) { toggleCompare(t.dataset.uncmp, false); return; }
    if (t.dataset.readme) { showReadmeCommands(t); return; }
    if (t.dataset.readmeInline) { inlineReadme(t); return; }
    if (t.dataset.sort) {
      const k = t.dataset.sort; state.sort = k; state.sortTouched = true; render(); return;
    }
    if (t.classList.contains('af') && t.closest('#activeFilters')) {
      const f = t.dataset.f, v = t.dataset.v;
      if (f === 'q') { state.q = ''; $('#q').value = ''; }
      else if (f === 'goal') state.goals.delete(v);
      else if (f === 'stars') state.minStars = 0;
      else state[f].delete(v);
      render();
    }
  });
  document.addEventListener('change', e => {
    const t = e.target;
    if (t.dataset.f) { t.checked ? state[t.dataset.f].add(t.value) : state[t.dataset.f].delete(t.value); render(); }
    if (t.dataset.cmp) toggleCompare(t.dataset.cmp, t.checked);
  });

  function resetAll() {
    state.q = ''; $('#q').value = ''; state.goals.clear(); state.minStars = 0; state.sortTouched = false; state.sort = 'stars';
    FACETS.forEach(f => state[f].clear());
    render();
  }

  // ── 시작 ──
  setDateLabels(loadSnapshot());
  readHash();
  $('#q').value = state.q;
  $('#favCount').textContent = favs.size;
  render();

  // README 본문(readme.js, 수 MB)은 첫 화면을 그린 뒤에 받아서 검색 근거에 더함
  const rs = document.createElement('script');
  rs.src = '/ai-tools/readme.js';
  rs.async = true;
  rs.onload = () => {
    const R = window.PORTAL_README || {};
    for (const it of ITEMS) it._hay.readme = R[it.id] || '';
    engine.refresh();
    if (state.q) render(true);
  };
  setTimeout(() => document.body.appendChild(rs), 0);
})();
