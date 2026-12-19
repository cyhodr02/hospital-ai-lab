/* README에서 '기능'과 '사용방법' 절을 골라 화면에 옮기는 모듈.
   - 내용을 새로 쓰지 않습니다. 저장소 README에 있는 글을 그대로 보여 주고, 절이 없으면 없다고 알립니다.
   - 남이 쓴 글이라 모두 이스케이프한 뒤, 정해 둔 모양(문단·목록·표·코드)만 만듭니다. 그림·HTML 태그는 버립니다.
   - 길면 앞부분만 보여 주고 원문 링크로 넘깁니다(저작권).
   globalThis.ReadmeGuide 로 내놓습니다(브라우저·Node 시험 공용). 라이브러리 없음. */
(() => {
  'use strict';

  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ENT = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', mdash: '—', ndash: '–', hellip: '…', rarr: '→', larr: '←', middot: '·', bull: '•', times: '×', copy: '©', reg: '®', trade: '™', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”' };
  const decode = s => s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, k) => {
    if (k[0] === '#') { const n = k[1] === 'x' || k[1] === 'X' ? parseInt(k.slice(2), 16) : +k.slice(1); return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : ''; }
    return Object.prototype.hasOwnProperty.call(ENT, k.toLowerCase()) ? ENT[k.toLowerCase()] : m;
  });

  // ── 절 나누기 ──
  const FENCE = /^\s{0,3}(?:>\s?)?\s*(`{3,}|~{3,})\s*([^`]*)$/;
  // 코드 블록 안에 있는 줄은 true
  function codeMask(lines) {
    const mask = new Array(lines.length).fill(false);
    let open = '';
    for (let i = 0; i < lines.length; i++) {
      const m = lines[i].match(FENCE);
      if (open) { mask[i] = true; if (m && m[1][0] === open[0] && m[1].length >= open.length && !m[2].trim()) open = ''; }
      else if (m) { mask[i] = true; open = m[1]; }
    }
    return mask;
  }
  const plain = s => decode(String(s)
    .replace(/!\[[^\]]*\](\([^)]*\)|\[[^\]]*\])/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\[([^\]]*)\](\([^)]*\)|\[[^\]]*\])/g, '$1')
    .replace(/[*`~]+|__/g, ''));
  // 여러 줄에 걸친 <h2>…</h2> 를 마크다운 제목 한 줄로
  function normalize(md) {
    const lines = String(md).replace(/\r\n?/g, '\n').split('\n');
    const mask = codeMask(lines);
    const out = [];
    let buf = [];
    const flush = () => {
      if (!buf.length) return;
      out.push(...buf.join('\n')
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/<h([1-6])\b[^>]*>([\s\S]*?)<\/h\1>/gi, (m, n, t) => `\n${'#'.repeat(+n)} ${t.replace(/<br\s*\/?>/gi, ' ').replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()}\n`)
        .split('\n'));
      buf = [];
    };
    lines.forEach((l, i) => { if (mask[i]) { flush(); out.push(l); } else buf.push(l); });
    flush();
    return out;
  }
  function headings(lines, mask) {
    const list = [];
    for (let i = 0; i < lines.length; i++) {
      if (mask[i]) continue;
      let m = lines[i].match(/^\s{0,3}(#{1,6})\s+(.*?)(?:\s+#+)?\s*$/);
      if (m) { list.push({ level: m[1].length, raw: plain(m[2]).trim(), start: i, body: i + 1 }); continue; }
      // 밑줄형 제목
      const next = lines[i + 1];
      if (next !== undefined && !mask[i + 1] && /^\s{0,3}(=+|-+)\s*$/.test(next) && next.trim().length >= 3
        && /^\s{0,3}[^\s#>|\-*+<`[!]/.test(lines[i]) && (i === 0 || !lines[i - 1].trim() || /^\s*</.test(lines[i - 1]))) {
        list.push({ level: next.trim()[0] === '=' ? 1 : 2, raw: plain(lines[i]).trim(), start: i, body: i + 2 });
      }
    }
    list.forEach((h, k) => {
      h.end = lines.length;
      for (let j = k + 1; j < list.length; j++) if (list[j].level <= h.level) { h.end = list[j].start; break; }
      h.title = h.raw.replace(/[\p{Extended_Pictographic}️‍]/gu, '').replace(/^[\s\d.)\-–—:|·]+/, '').replace(/[\s:|·\-–—]+$/, '').trim();
    });
    return list;
  }

  // ── 어떤 절을 고를지 ── 앞 규칙일수록 우선
  const USAGE = [
    /^(basic |quick |general |cli )?usage\b|^how to use\b|^how do i use\b|^using (it|the)\b|^(basic |quick )?use$|사용\s*(법|방법)|^사용하기|使用方法|使用说明|使用指南|如何使用|^使用$|用法|使い方|使用法|^utilisation|comment utiliser|использование|как пользоваться|как использовать|^penggunaan|cara (pakai|menggunakan|penggunaan)|paggamit|paano gamitin/i,
    /\busage\b|quick[\s-]?start|how to use|快速开始|快速上手|快速入门|빠른\s*시작|クイックスタート|démarrage rapide|быстрый старт|mulai cepat|mabilis na (simula|pagsisimula)/i,
    /getting started|get started|^examples?\b|\bexamples? (of )?(use|usage)\b|usage examples?|^tutorials?\b|^try it\b|시작하기|^はじめに|开始使用|^示例|prise en main|начало работы|^memulai|pagsisimula/i,
    /\bdemo\b|^cli\b|\bcommands?\b|\bworkflow\b|^try\b|^run(ning)?\b|^how it works|first (steps?|run)/i,
  ];
  const NOT_USAGE = /data usage|usage (policy|limit|guideline|statistic|data|cost)|(token|disk|memory|resource|api|cpu|gpu|vram) usage|used by|who('s| is| uses)|trusted by|acceptable use|licen[cs]|legal|terms of|telemetry|citation|contribut|when (not )?to use|why use|responsible use|commercial use|fair use|security|troubleshoot|faq|\bbuild\b|develop|\btests?\b|\bmake\b|github actions|release|privacy|retention|data collection|feedback|개인정보|데이터 수집/i;
  const FEATURES = [
    /features?\b|capabilit|(주요|핵심)\s*(기능|특징)|^기능|功能|特性|機能|fonctionnalités|функци|возможности|^fitur|mga tampok|katangian/i,
    /highlights|what (can|does|you (can|get)|it (can|does))|what'?s (included|inside)|亮点|特点|特徴|특징|points forts|особенности|keunggulan/i,
    /^why\b|^what is\b|^what'?s\b(?! new)|^overview|^about\b(?! the author)|^introduction|简介|介绍|项目说明|소개|^개요|概要|^présentation|обзор|о проекте|^tentang|pengantar|^tungkol/i,
  ];
  const NOT_FEATURES = /request|roadmap|upcoming|planned|coming soon|contribut|sponsor|feature flag|about (us|me|the (author|team))|license/i;

  function pick(list, rules, deny, max) {
    const found = [];
    for (const rx of rules) {
      for (const h of list) {
        if (found.length >= max) return found;
        if (!h.title || h.title.length > 80 || !rx.test(h.title) || deny.test(h.title)) continue;
        if (found.some(f => !(h.end <= f.start || h.start >= f.end))) continue; // 겹치는 절은 한 번만
        found.push(h);
      }
    }
    return found;
  }

  // 사용방법 절 안의 설치·설정 소제목은 덜어 냄 (설치는 따로 보여 줌). 덜어 내고 남는 게 없으면 그대로 둠
  const SETUP = /^(install(ation|ing)?|set ?up|setting up|configur|prerequisite|requirement|설치|설정|준비|사전 준비|安装|配置|環境構築|インストール|設定)/i;
  function withoutSetup(lines, list, h) {
    const drop = list.filter(c => c.start > h.start && c.start < h.end && c.level > h.level && SETUP.test(c.title) && !/usage|use|run|사용|실행/i.test(c.title));
    const all = lines.slice(h.body, h.end);
    if (!drop.length) return { body: all, dropped: false };
    const body = all.filter((l, i) => !drop.some(c => i + h.body >= c.start && i + h.body < c.end));
    return body.some(l => l.trim() && !/^\s{0,3}#/.test(l)) ? { body, dropped: true } : { body: all, dropped: false };
  }

  // ── 안전한 렌더링 ──
  function resolveUrl(u, ctx) {
    u = decode(String(u || '').trim()).replace(/^<|>$/g, '');
    if (/^https?:\/\//i.test(u)) return u;
    if (!u || /^[a-z][a-z0-9+.-]*:/i.test(u) || u.startsWith('//')) return ''; // javascript:, mailto: 등은 버림
    if (u.startsWith('#')) return `https://github.com/${ctx.id}${u}`;
    try { return new URL(u.replace(/^\//, ''), `https://github.com/${ctx.id}/blob/HEAD/${ctx.dir || ''}`).href; }
    catch { return ''; }
  }
  const anchorTag = (url, label) => `<a href="${esc(url)}" target="_blank" rel="noopener nofollow ugc">${label}</a>`;
  const fmt = s => esc(s)
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/__([^_]+)__/g, '<strong>$1</strong>')
    .replace(/(^|[^*\w])\*([^*\s][^*]*)\*(?![*\w])/g, '$1<em>$2</em>');
  // 마크다운 한 덩어리의 글자 꾸밈 → HTML. 조각을 먼저 빼 두었다가(자리표시) 나머지를 이스케이프
  function inline(src, ctx) {
    const keep = [];
    const hold = html => `\u0000${keep.push(html) - 1}\u0000`;
    let s = String(src).replace(/\u0000/g, '')
      .replace(/(`+)([\s\S]*?[^`])\1(?!`)/g, (m, t, c) => hold(`<code>${esc(c.trim())}</code>`))
      .replace(/<a\s[^>]*?href\s*=\s*["']([^"']*)["'][^>]*>([\s\S]*?)<\/a>/gi, (m, u, t) => `[${t.replace(/<[^>]+>/g, ' ').trim()}](${u.trim().replace(/\s/g, '%20')})`)
      .replace(/\[!\[[^\]]*\](?:\([^)]*\)|\[[^\]]*\])\](?:\([^)]*\)|\[[^\]]*\])/g, '') // 배지
      .replace(/!\[[^\]]*\](?:\([^)]*\)|\[[^\]]*\])?/g, '')
      .replace(/<br\s*\/?>/gi, ' ')
      .replace(/<(https?:\/\/[^>\s]+)>/g, '$1')
      .replace(/<\/?[a-z][^<>]*>/gi, '');
    s = decode(s)
      .replace(/\[((?:[^[\]]|\[[^\]]*\])*)\]\(\s*(<[^>]*>|(?:[^()\s]|\([^()\s]*\))*)(?:\s+"[^"]*")?\s*\)/g, (m, t, u) => {
        const url = resolveUrl(u, ctx);
        if (!t.trim()) return '';
        return hold(url ? anchorTag(url, fmt(t)) : fmt(t));
      })
      .replace(/\[([^\]]+)\]\[([^\]]*)\]/g, (m, t, r) => {
        const url = resolveUrl(ctx.refs[(r || t).toLowerCase()], ctx);
        return hold(url ? anchorTag(url, fmt(t)) : fmt(t));
      })
      .replace(/https?:\/\/[^\s<>()"'`\u0000]+[^\s<>()"'`.,;:!?*_\u0000]/g, u => hold(anchorTag(u, esc(u))))
      .replace(/:(?:[a-z0-9_+-]{2,}):/g, m => (/^:\d+:$/.test(m) ? m : ''));
    s = fmt(s);
    // 자리표시 안에 또 자리표시가 있을 수 있어(링크 글자 속 코드) 없어질 때까지 되돌림
    for (let i = 0; i < 4 && s.includes('\u0000'); i++) s = s.replace(/\u0000(\d+)\u0000/g, (m, n) => keep[+n] ?? '');
    return s.trim();
  }
  const textLen = html => html.replace(/<[^>]+>/g, '').replace(/&[a-z#0-9]+;/g, ' ').replace(/\s+/g, ' ').trim().length;

  const LIST = /^(\s*)([-*+]|\d{1,3}[.)])\s+(.*)$/;
  const TABLE_SEP = /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/;
  const cells = l => l.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map(c => c.replace(/\\\|/g, '|').trim());

  // 줄들 → [{html, len}] 덩어리
  function blocks(lines, ctx, copyLabel) {
    const out = [];
    const push = (html, len = textLen(html), extra = {}) => { if (len) out.push({ html, len, ...extra }); };
    for (let i = 0; i < lines.length;) {
      let line = lines[i];
      const f = line.match(FENCE);
      if (f) {
        const indent = line.match(/^\s*/)[0].length;
        const code = [];
        for (i++; i < lines.length; i++) {
          const c = lines[i].match(FENCE);
          if (c && c[1][0] === f[1][0] && c[1].length >= f[1].length && !c[2].trim()) { i++; break; }
          code.push(lines[i].slice(Math.min(indent, lines[i].match(/^\s*/)[0].length)));
        }
        const cut = code.length > 30;
        const text = code.slice(0, 30).join('\n').replace(/\s+$/, '');
        if (text) push(`<div class="rm-code"><pre><code>${esc(text)}${cut ? '\n…' : ''}</code></pre>${cut ? '' : `<button type="button" data-copy="${esc(text)}">${esc(copyLabel)}</button>`}</div>`, text.length, cut ? { cut: true } : {});
        continue;
      }
      if (!line.trim()) { i++; continue; }
      if (/^\s*\[[^\]]+\]:\s*\S+/.test(line) || /^\s{0,3}([-*_])(\s*\1){2,}\s*$/.test(line)) { i++; continue; }
      const h = line.match(/^\s{0,3}(#{1,6})\s+(.*?)(?:\s+#+)?\s*$/);
      if (h) { const t = inline(h[2], ctx); if (textLen(t)) push(`<h6>${t}</h6>`, textLen(t), { heading: true }); i++; continue; }
      if (lines[i + 1] !== undefined && /^\s{0,3}(=+|-{3,})\s*$/.test(lines[i + 1]) && !LIST.test(line) && !line.includes('|')) {
        const t = inline(line, ctx); if (textLen(t)) push(`<h6>${t}</h6>`, textLen(t), { heading: true }); i += 2; continue;
      }
      if (line.includes('|') && lines[i + 1] !== undefined && lines[i + 1].includes('|') && TABLE_SEP.test(lines[i + 1])) {
        const head = cells(line);
        const rows = [];
        for (i += 2; i < lines.length && lines[i].includes('|') && lines[i].trim(); i++) rows.push(cells(lines[i]));
        const cut = rows.length > 20;
        const tr = (r, tag) => `<tr>${r.map(c => `<${tag}>${inline(c, ctx)}</${tag}>`).join('')}</tr>`;
        push(`<div class="rm-table"><table><thead>${tr(head, 'th')}</thead><tbody>${rows.slice(0, 20).map(r => tr(r, 'td')).join('')}</tbody></table></div>`, undefined, cut ? { cut: true } : {});
        continue;
      }
      if (LIST.test(line)) {
        const items = [];
        for (; i < lines.length; i++) {
          const m = lines[i].match(LIST);
          if (m) { items.push({ indent: m[1].replace(/\t/g, '    ').length, ordered: /\d/.test(m[2]), text: m[3] }); continue; }
          if (FENCE.test(lines[i])) break;
          if (lines[i].trim() && /^\s{2,}/.test(lines[i]) && items.length) { items[items.length - 1].text += ' ' + lines[i].trim(); continue; }
          if (!lines[i].trim() && lines[i + 1] !== undefined && LIST.test(lines[i + 1])) continue;
          break;
        }
        const stack = [];
        let html = '';
        const long = items.length > 30;
        for (const it of items.slice(0, 30)) {
          const tag = it.ordered ? 'ol' : 'ul';
          while (stack.length && it.indent < stack[stack.length - 1].indent) html += `</li></${stack.pop().tag}>`;
          const top = stack[stack.length - 1];
          if (!top || (it.indent > top.indent && stack.length < 4)) { stack.push({ indent: it.indent, tag }); html += `<${tag}>`; }
          else html += '</li>';
          html += `<li>${inline(it.text.replace(/^\[[ xX]\]\s*/, ''), ctx)}`;
        }
        while (stack.length) html += `</li></${stack.pop().tag}>`;
        push(html.replace(/<li><\/li>/g, ''), undefined, long ? { cut: true } : {});
        continue;
      }
      if (/^\s{0,3}>/.test(line)) {
        const q = [];
        for (; i < lines.length && /^\s{0,3}>/.test(lines[i]) && !FENCE.test(lines[i]); i++) q.push(lines[i].replace(/^\s{0,3}>\s?/, '').replace(/^\[!\w+\]\s*/, ''));
        const t = inline(q.join(' '), ctx);
        if (textLen(t)) push(`<blockquote>${t}</blockquote>`);
        continue;
      }
      // 문단 (HTML 표처럼 태그만 있는 줄은 inline에서 지워짐)
      const para = [line];
      for (i++; i < lines.length; i++) {
        const l = lines[i];
        if (!l.trim() || FENCE.test(l) || LIST.test(l) || /^\s{0,3}(#{1,6}\s|>)/.test(l) || (l.includes('|') && TABLE_SEP.test(lines[i + 1] || ''))) break;
        if (/^\s{0,3}(=+|-{3,})\s*$/.test(l)) break;
        para.push(l);
      }
      const t = inline(para.join('\n').replace(/<(summary|\/summary|\/p|\/div|\/li|\/tr)\b[^>]*>/gi, ' ').replace(/\n/g, ' '), ctx);
      if (textLen(t) > 1 && /[\p{L}\p{N}]/u.test(t.replace(/<[^>]+>/g, '')) && !linkMenu(t)) push(`<p>${t}</p>`);
    }
    return out;
  }

  // 'Docs | Blog | Discord', 'English | 中文 | 한국어' 처럼 링크·언어 이름만 늘어선 문단
  const LANG_NAMES = /english|简体中文|繁體中文|繁体中文|中文|한국어|日本語|deutsch|español|français|русский|português|italiano|tiếng việt|العربية|türkçe|bahasa indonesia/gi;
  const linkMenu = html => (html.match(/<a /g) || []).length >= 2
    && html.replace(/<a [^>]*>[\s\S]*?<\/a>|<[^>]+>/g, '').replace(LANG_NAMES, '').replace(/[^\p{L}\p{N}]+/gu, '').length < 12;

  // 길면 덩어리 경계에서 자름
  function limit(list, max) {
    let len = 0, html = '', cut = false, pending = '';
    for (const b of list) {
      if (len >= max || (len && len + b.len > max * 1.5)) { cut = true; break; }
      if (b.heading) { pending += b.html; continue; } // 내용 없는 제목은 남기지 않음
      html += pending + b.html; pending = '';
      len += b.len;
      if (b.cut) cut = true;
    }
    return { html, len, cut };
  }
  const slug = raw => raw.toLowerCase().replace(/[^\p{L}\p{N}\p{M}_\- ]/gu, '').replace(/ /g, '-');

  // README 전체 → { features: [...], usage: [...] }  (절마다 { title, html, cut, anchor })
  function extract(md, { id, dir = '', copyLabel = 'Copy', max = 2200 } = {}) {
    const lines = normalize(md);
    const mask = codeMask(lines);
    const refs = {};
    lines.forEach((l, i) => { const m = !mask[i] && l.match(/^\s{0,3}\[([^\]]+)\]:\s*(\S+)/); if (m) refs[m[1].toLowerCase()] = m[2]; });
    const ctx = { id, dir, refs };
    const list = headings(lines, mask);
    const render = (found, isUsage) => found.map(h => {
      const { body, dropped } = isUsage ? withoutSetup(lines, list, h) : { body: lines.slice(h.body, h.end), dropped: false };
      const r = limit(blocks(body.slice(0, 400), ctx, copyLabel), max);
      return { title: h.title, start: h.start, end: h.end, html: r.html, len: r.len, cut: r.cut || dropped || body.length > 400, anchor: slug(h.raw) };
    }).filter(s => s.len >= 15);
    const usage = render(pick(list, USAGE, NOT_USAGE, 4), true).slice(0, 2);
    // 기능 절로는 사용방법으로 이미 보여 준 절을 다시 쓰지 않음
    const free = list.filter(h => !usage.some(u => h.start >= u.start && h.start < u.end));
    let features = render(pick(free, [FEATURES[0], FEATURES[1]], NOT_FEATURES, 4)).slice(0, 2);
    if (!features.length) features = render(pick(free, [FEATURES[2]], NOT_FEATURES, 3)).slice(0, 1);
    if (!features.length) {
      // 기능 제목이 없으면 설치·기여 절 앞까지의 소개 글
      const stop = list.find(h => /install|^set ?up|usage|getting started|quick[\s-]?start|contribut|licen[cs]|설치|安装|インストール/i.test(h.title));
      const intro = blocks(lines.slice(0, Math.min(stop ? stop.start : lines.length, 200)), ctx, copyLabel)
        .filter(b => !b.heading);
      const r = limit(intro, 1200);
      if (r.len >= 25) features = [{ title: '', html: r.html, len: r.len, cut: r.cut, anchor: '' }];
    }
    // 사용방법 절이 없거나 짧을 때 안내할 문서 링크
    const docs = [];
    const all = lines.filter((l, i) => !mask[i]).join('\n').replace(/!\[[^\]]*\]\([^)]*\)/g, ' ');
    const links = [...all.matchAll(/\[([^\[\]]{2,60})\]\(\s*<?([^)\s>]+)>?[^)]*\)/g)].map(m => [m[1], m[2]])
      .concat([...all.matchAll(/<a\s[^>]*?href\s*=\s*["']([^"']+)["'][^>]*>([^<]{2,60})<\/a>/gi)].map(m => [m[2], m[1]]));
    for (const [label, href] of links) {
      if (docs.length >= 4) break;
      const t = plain(label).replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').replace(/^[^\p{L}\p{N}]+|[\s→↗:|·\-–—]+$/gu, '').trim();
      const url = resolveUrl(href, ctx);
      if (!url || t.length < 2 || docs.some(d => d.url === url || d.label.toLowerCase() === t.toLowerCase())) continue;
      if (!/\b(docs?|documentation|guides?|tutorials?|quick[\s-]?start|getting started|manual|user guide)\b|文档|教程|文件|ドキュメント|문서|가이드/i.test(t)) continue;
      if (/contribut|install|build|develop|style guide|migration|discord|security/i.test(t)) continue;
      docs.push({ label: t, url });
    }
    return { features, usage, docs };
  }

  // ── 저장소가 따로 만든 번역 README 찾기 ──
  const LOCAL = {
    ko: [/(^|[._\-/])(ko|kr|ko[-_]kr)(?=[._\-/])|korean/i, /한국어|korean/i],
    ja: [/(^|[._\-/])(ja|jp|ja[-_]jp)(?=[._\-/])|japanese/i, /日本語|japanese/i],
    tw: [/(^|[._\-/])(zh[-_]?(tw|hant|hk))(?=[._\-/])/i, /繁體|繁体|正體|traditional chinese/i],
    fr: [/(^|[._\-/])(fr|fr[-_]fr)(?=[._\-/])|french/i, /français|french/i],
    ru: [/(^|[._\-/])(ru|ru[-_]ru)(?=[._\-/])|russian/i, /русский|russian/i],
    id: [/(^|[._\-/])(id|id[-_]id)(?=[._\-/])|indonesia/i, /bahasa indonesia|indonesian/i],
    ph: [/(^|[._\-/])(fil|tl|tl[-_]ph)(?=[._\-/])|filipino|tagalog/i, /filipino|tagalog/i],
    en: [/(^|[._\-/])(en|en[-_]us)(?=[._\-/])|english/i, /^english|英文/i],
  };
  // README 안의 언어 전환 링크 중 같은 저장소의 해당 언어 파일 경로를 돌려줌
  function localizedPath(md, id, lang) {
    const rule = LOCAL[lang];
    if (!rule) return '';
    const head = String(md).slice(0, 8000);
    const links = [...head.matchAll(/\[([^\]]*)\]\(\s*<?([^)\s>]+)>?[^)]*\)/g)].map(m => [m[1], m[2]])
      .concat([...head.matchAll(/<a\s[^>]*?href\s*=\s*["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)].map(m => [m[2].replace(/<[^>]+>/g, ''), m[1]]));
    const same = new RegExp(`^https?://(?:github\\.com/${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}/(?:blob|tree)|raw\\.githubusercontent\\.com/${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})/[^/]+/`, 'i');
    for (const [label, href] of links) {
      let p = href.split(/[?#]/)[0];
      if (same.test(p)) p = p.replace(same, '');
      else if (/^[a-z][a-z0-9+.-]*:|^\/\//i.test(p)) continue;
      p = p.replace(/^\.?\//, '');
      if (!/\.(md|markdown)$/i.test(p) || p.includes('..') || /^(docs\/)?(contributing|license|changelog|security)/i.test(p)) continue;
      const file = p.split('/').pop();
      if (!/readme/i.test(p) && !rule[1].test(label.trim())) continue;
      if (rule[0].test(p.replace(/readme/i, '.')) || rule[0].test(file) || rule[1].test(plain(label).trim())) return p;
    }
    return '';
  }
  // 한글·한자·가나 비중
  const cjkShare = s => { const t = String(s).replace(/```[\s\S]*?```/g, '').slice(0, 6000); return (t.match(/[぀-ヿ㐀-鿿가-힣]/g) || []).length / Math.max(1, t.length); };

  globalThis.ReadmeGuide = { extract, localizedPath, cjkShare };
})();
