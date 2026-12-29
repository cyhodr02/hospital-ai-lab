// Shared by the cloud sender, publisher and Node tests. No network or secrets here.
export const CONSENT_VERSION = 'morning-2026-12-30-v1';
export const SITE = 'https://hospital-ai-lab.com';
export function seoulDate(now = new Date()) {
  return new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);
}
export function inDeliveryWindow(now = new Date()) {
  const h = Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Seoul', hour: '2-digit', hourCycle: 'h23' }).format(now));
  return h === 7; // 07:00 start, retries stop before 08:00; never send yesterday's edition.
}
export function validEmail(value) {
  return typeof value === 'string' && value.length <= 254 && /^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[A-Za-z]{2,}$/.test(value);
}
export function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
const requireValue = (ok, field) => { if (!ok) throw new Error(`검수 누락: ${field}`); };
const text = v => typeof v === 'string' && v.trim().length > 0;
const https = v => { try { const u = new URL(v); return u.protocol === 'https:' && !u.username && !u.password; } catch { return false; } };
const timestamp = v => typeof v === 'string' && /(?:Z|[+-]\d{2}:\d{2})$/.test(v) && Number.isFinite(Date.parse(v));

// This checks evidence completeness, NOT whether a reporter's claims are true.
// The producer must actually open/read sources and review the rendered PDF first.
export function validateEdition(m, now = new Date()) {
  requireValue(m?.date === seoulDate(now), '오늘 한국 날짜');
  requireValue(m.sample === false && m.status === 'ready', '최종본 상태');
  requireValue(m.verification_version === 2 && m.facts_verified === true && m.rights_review_passed === true, '검증 v2');
  requireValue(timestamp(m.verified_at) && Date.parse(m.verified_at) <= +now && +now - Date.parse(m.verified_at) <= 6 * 3600000, '최근 6시간 실제 검수시각');
  requireValue(timestamp(m.cutoff_at) && Date.parse(m.cutoff_at) <= Date.parse(m.verified_at), '기사 마감시각');
  requireValue(m.pages === 2 && m.qa?.pages === 2 && m.qa?.a4 === true, 'A4 두 쪽');
  for (const key of ['text_extracted', 'fonts_embedded', 'links_checked', 'no_overlap', 'no_clipping', 'flower_checked', 'history_checked']) requireValue(m.qa?.[key] === true, `PDF ${key}`);
  requireValue(JSON.stringify(m.qa.rendered_pages) === '[1,2]' && text(m.qa.reviewed_by), '두 페이지 육안 검수');
  requireValue(/^[a-f0-9]{64}$/.test(m.pdf_sha256), 'PDF SHA-256');
  requireValue(m.dedup?.days_checked === 14 && m.dedup?.passed === true, '최근 14일 반복 검사');
  requireValue(Array.isArray(m.articles) && m.articles.length >= 7, '기사 목록');
  const categories = new Set(m.articles.map(a => a.category));
  for (const c of ['sports', 'economy', 'society', 'life', 'world', 'science', 'editorial']) requireValue(categories.has(c), `기사 ${c}`);
  for (const a of m.articles) {
    requireValue(text(a.title) && text(a.body), '기사 제목·본문');
    if (a.category === 'editorial') requireValue(a.opinion === true, '편집 노트 의견 표시');
    requireValue(Array.isArray(a.evidence) && a.evidence.length > 0, `${a.title} 증거`);
    requireValue(timestamp(a.verified_at) && Date.parse(a.verified_at) <= Date.parse(m.verified_at), '기사 확인시각');
    if (a.category !== 'editorial') {
      requireValue(https(a.url) && timestamp(a.published_at), '원문·발행일');
      const age = Date.parse(m.cutoff_at) - Date.parse(a.published_at);
      requireValue(age >= 0 && age <= 72 * 3600000, '72시간 이내 기사');
      requireValue(age <= 24 * 3600000 || text(a.extended_window_reason), '24시간 초과 사유');
    }
    requireValue(a.rights_basis === 'independent_factual_summary' || a.rights_basis === 'original_opinion', '독립 작성');
    requireValue(a.copied_expression === false && a.third_party_media === false, '전재·사진 미사용');
    for (const e of a.evidence) {
      requireValue(https(e.url) && text(e.claim) && text(e.support), '주장별 출처·근거');
      requireValue(e.opened === true && timestamp(e.checked_at) && Date.parse(e.checked_at) <= Date.parse(a.verified_at), '원문 열람시각');
      if (['finance', 'medical', 'legal'].includes(e.risk)) requireValue(e.primary === true, '고위험 정보 원자료');
    }
  }
  requireValue(m.history?.month_day === m.date.slice(5) && Number.isInteger(m.history.year) && text(m.history.title) && text(m.history.body) && text(m.history.source) && https(m.history.url) && text(m.history.evidence), '역사 속 오늘');
  requireValue(m.weather?.provider === '기상청' && https(m.weather.url) && timestamp(m.weather.checked_at) && text(m.weather.evidence), '기상청 날씨');
  requireValue(m.weather.today === m.date && m.weather.tomorrow === seoulDate(new Date(+now + 86400000)), '오늘·내일 날씨');
  requireValue(text(m.small_practice) && text(m.share_text), '작은 실천·메일 본문');
  return m;
}

export function makeMail(m, row, pdfBase64, unsubscribeEndpoint) {
  const stop = `${SITE}/morning/?stop=${row.stop_token}`;
  return {
    from: '아침의 시선 <news@hospital-ai-lab.com>', to: [row.email],
    subject: `${m.date} 아침의 시선 — 데일리뉴스`,
    text: `${m.share_text}\n\n첨부: 오늘의 PDF 2쪽\n수신거부: ${stop}\n문의: choyj80@naver.com\n일반 정보이며 개별 의료·법률·투자 자문이 아닙니다.`,
    html: `<h1>아침의 시선 · ${escapeHtml(m.date)}</h1><p style="white-space:pre-wrap">${escapeHtml(m.share_text)}</p><p>오늘의 PDF 2쪽을 첨부했습니다.</p><p><a href="${stop}">수신거부</a> · 문의: choyj80@naver.com</p><p>일반 정보이며 개별 의료·법률·투자 자문이 아닙니다.</p>`,
    headers: { 'List-Unsubscribe': `<${unsubscribeEndpoint}?stop=${row.stop_token}>`, 'List-Unsubscribe-Post': 'List-Unsubscribe=One-Click' },
    attachments: [{ filename: `${m.date.slice(2).replaceAll('-', '')} 데일리뉴스 일반용.pdf`, content: pdfBase64 }],
  };
}
