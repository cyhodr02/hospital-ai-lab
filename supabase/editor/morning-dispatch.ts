// @ts-nocheck
// Generated from checked source files. Regenerate with scripts/morning/bundle.sh.

// supabase/functions/_shared/morning.mjs
var SITE = "https://hospital-ai-lab.com";
function seoulDate(now = /* @__PURE__ */ new Date()) {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Seoul", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}
function inDeliveryWindow(now = /* @__PURE__ */ new Date()) {
  const h = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Seoul", hour: "2-digit", hourCycle: "h23" }).format(now));
  return h === 7;
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}
var requireValue = (ok, field) => {
  if (!ok) throw new Error(`\uAC80\uC218 \uB204\uB77D: ${field}`);
};
var text = (v) => typeof v === "string" && v.trim().length > 0;
var https = (v) => {
  try {
    const u = new URL(v);
    return u.protocol === "https:" && !u.username && !u.password;
  } catch {
    return false;
  }
};
var timestamp = (v) => typeof v === "string" && /(?:Z|[+-]\d{2}:\d{2})$/.test(v) && Number.isFinite(Date.parse(v));
function validateEdition(m, now = /* @__PURE__ */ new Date()) {
  requireValue(m?.date === seoulDate(now), "\uC624\uB298 \uD55C\uAD6D \uB0A0\uC9DC");
  requireValue(m.sample === false && m.status === "ready", "\uCD5C\uC885\uBCF8 \uC0C1\uD0DC");
  requireValue(m.verification_version === 2 && m.facts_verified === true && m.rights_review_passed === true, "\uAC80\uC99D v2");
  requireValue(timestamp(m.verified_at) && Date.parse(m.verified_at) <= +now && +now - Date.parse(m.verified_at) <= 6 * 36e5, "\uCD5C\uADFC 6\uC2DC\uAC04 \uC2E4\uC81C \uAC80\uC218\uC2DC\uAC01");
  requireValue(timestamp(m.cutoff_at) && Date.parse(m.cutoff_at) <= Date.parse(m.verified_at), "\uAE30\uC0AC \uB9C8\uAC10\uC2DC\uAC01");
  requireValue(m.pages === 2 && m.qa?.pages === 2 && m.qa?.a4 === true, "A4 \uB450 \uCABD");
  for (const key of ["text_extracted", "fonts_embedded", "links_checked", "no_overlap", "no_clipping", "flower_checked", "history_checked"]) requireValue(m.qa?.[key] === true, `PDF ${key}`);
  requireValue(JSON.stringify(m.qa.rendered_pages) === "[1,2]" && text(m.qa.reviewed_by), "\uB450 \uD398\uC774\uC9C0 \uC721\uC548 \uAC80\uC218");
  requireValue(/^[a-f0-9]{64}$/.test(m.pdf_sha256), "PDF SHA-256");
  requireValue(m.dedup?.days_checked === 14 && m.dedup?.passed === true, "\uCD5C\uADFC 14\uC77C \uBC18\uBCF5 \uAC80\uC0AC");
  requireValue(Array.isArray(m.articles) && m.articles.length >= 7, "\uAE30\uC0AC \uBAA9\uB85D");
  const categories = new Set(m.articles.map((a) => a.category));
  for (const c of ["sports", "economy", "society", "life", "world", "science", "editorial"]) requireValue(categories.has(c), `\uAE30\uC0AC ${c}`);
  for (const a of m.articles) {
    requireValue(text(a.title) && text(a.body), "\uAE30\uC0AC \uC81C\uBAA9\xB7\uBCF8\uBB38");
    if (a.category === "editorial") requireValue(a.opinion === true, "\uD3B8\uC9D1 \uB178\uD2B8 \uC758\uACAC \uD45C\uC2DC");
    requireValue(Array.isArray(a.evidence) && a.evidence.length > 0, `${a.title} \uC99D\uAC70`);
    requireValue(timestamp(a.verified_at) && Date.parse(a.verified_at) <= Date.parse(m.verified_at), "\uAE30\uC0AC \uD655\uC778\uC2DC\uAC01");
    if (a.category !== "editorial") {
      requireValue(https(a.url) && timestamp(a.published_at), "\uC6D0\uBB38\xB7\uBC1C\uD589\uC77C");
      const age = Date.parse(m.cutoff_at) - Date.parse(a.published_at);
      requireValue(age >= 0 && age <= 72 * 36e5, "72\uC2DC\uAC04 \uC774\uB0B4 \uAE30\uC0AC");
      requireValue(age <= 24 * 36e5 || text(a.extended_window_reason), "24\uC2DC\uAC04 \uCD08\uACFC \uC0AC\uC720");
    }
    requireValue(a.rights_basis === "independent_factual_summary" || a.rights_basis === "original_opinion", "\uB3C5\uB9BD \uC791\uC131");
    requireValue(a.copied_expression === false && a.third_party_media === false, "\uC804\uC7AC\xB7\uC0AC\uC9C4 \uBBF8\uC0AC\uC6A9");
    for (const e of a.evidence) {
      requireValue(https(e.url) && text(e.claim) && text(e.support), "\uC8FC\uC7A5\uBCC4 \uCD9C\uCC98\xB7\uADFC\uAC70");
      requireValue(e.opened === true && timestamp(e.checked_at) && Date.parse(e.checked_at) <= Date.parse(a.verified_at), "\uC6D0\uBB38 \uC5F4\uB78C\uC2DC\uAC01");
      if (["finance", "medical", "legal"].includes(e.risk)) requireValue(e.primary === true, "\uACE0\uC704\uD5D8 \uC815\uBCF4 \uC6D0\uC790\uB8CC");
    }
  }
  requireValue(m.history?.month_day === m.date.slice(5) && Number.isInteger(m.history.year) && text(m.history.title) && text(m.history.body) && text(m.history.source) && https(m.history.url) && text(m.history.evidence), "\uC5ED\uC0AC \uC18D \uC624\uB298");
  requireValue(m.weather?.provider === "\uAE30\uC0C1\uCCAD" && https(m.weather.url) && timestamp(m.weather.checked_at) && text(m.weather.evidence), "\uAE30\uC0C1\uCCAD \uB0A0\uC528");
  requireValue(m.weather.today === m.date && m.weather.tomorrow === seoulDate(/* @__PURE__ */ new Date(+now + 864e5)), "\uC624\uB298\xB7\uB0B4\uC77C \uB0A0\uC528");
  requireValue(text(m.small_practice) && text(m.share_text), "\uC791\uC740 \uC2E4\uCC9C\xB7\uBA54\uC77C \uBCF8\uBB38");
  return m;
}
function makeMail(m, row, pdfBase64, unsubscribeEndpoint) {
  const stop = `${SITE}/morning/?stop=${row.stop_token}`;
  return {
    from: "\uC544\uCE68\uC758 \uC2DC\uC120 <news@hospital-ai-lab.com>",
    to: [row.email],
    subject: `${m.date} \uC544\uCE68\uC758 \uC2DC\uC120 \u2014 \uB370\uC77C\uB9AC\uB274\uC2A4`,
    text: `${m.share_text}

\uCCA8\uBD80: \uC624\uB298\uC758 PDF 2\uCABD
\uC218\uC2E0\uAC70\uBD80: ${stop}
\uBB38\uC758: choyj80@naver.com
\uC77C\uBC18 \uC815\uBCF4\uC774\uBA70 \uAC1C\uBCC4 \uC758\uB8CC\xB7\uBC95\uB960\xB7\uD22C\uC790 \uC790\uBB38\uC774 \uC544\uB2D9\uB2C8\uB2E4.`,
    html: `<h1>\uC544\uCE68\uC758 \uC2DC\uC120 \xB7 ${escapeHtml(m.date)}</h1><p style="white-space:pre-wrap">${escapeHtml(m.share_text)}</p><p>\uC624\uB298\uC758 PDF 2\uCABD\uC744 \uCCA8\uBD80\uD588\uC2B5\uB2C8\uB2E4.</p><p><a href="${stop}">\uC218\uC2E0\uAC70\uBD80</a> \xB7 \uBB38\uC758: choyj80@naver.com</p><p>\uC77C\uBC18 \uC815\uBCF4\uC774\uBA70 \uAC1C\uBCC4 \uC758\uB8CC\xB7\uBC95\uB960\xB7\uD22C\uC790 \uC790\uBB38\uC774 \uC544\uB2D9\uB2C8\uB2E4.</p>`,
    headers: { "List-Unsubscribe": `<${unsubscribeEndpoint}?stop=${row.stop_token}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
    attachments: [{ filename: `${m.date.slice(2).replaceAll("-", "")} \uB370\uC77C\uB9AC\uB274\uC2A4 \uC77C\uBC18\uC6A9.pdf`, content: pdfBase64 }]
  };
}

// supabase/functions/_shared/morning-server.ts
function env(name) {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`Missing configuration: ${name}`);
  return value;
}
async function db(path, init = {}) {
  const key = env("SUPABASE_SERVICE_ROLE_KEY");
  const res = await fetch(`${env("SUPABASE_URL")}/rest/v1/${path}`, {
    ...init,
    signal: AbortSignal.timeout(15e3),
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": "application/json", Prefer: "return=representation", ...init.headers }
  });
  if (!res.ok) throw new Error(`Database HTTP ${res.status}`);
  return res.status === 204 ? null : res.json();
}
async function sendMail(body, idempotencyKey) {
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(15e3),
    headers: { Authorization: `Bearer ${env("RESEND_API_KEY")}`, "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
    body: JSON.stringify(body)
  });
  if (!res.ok) throw new Error(`Mail HTTP ${res.status}`);
  const result = await res.json();
  if (!result.id) throw new Error("Mail receipt missing");
  return result.id;
}
async function enabled() {
  const [settings] = await db("morning_settings?id=eq.true&select=enabled");
  return settings?.enabled === true && !!Deno.env.get("RESEND_API_KEY");
}

// supabase/functions/morning-dispatch/index.ts
Deno.serve(async (req) => {
  const secret = Deno.env.get("MORNING_JOB_SECRET");
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) return new Response("Unauthorized", { status: 401 });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  try {
    const now = /* @__PURE__ */ new Date();
    if (!inDeliveryWindow(now) || !await enabled()) return Response.json({ status: "disabled_or_outside_window" });
    const day = seoulDate(now);
    const [edition] = await db(`morning_editions?date=eq.${day}&revoked_at=is.null`);
    if (!edition) return Response.json({ status: "blocked_no_verified_edition" }, { status: 409 });
    const manifest = validateEdition(edition.manifest, now);
    if (edition.pdf_path !== `${day}/${manifest.pdf_sha256}.pdf`) throw new Error("Unexpected object path");
    const key = env("SUPABASE_SERVICE_ROLE_KEY");
    const pdf = await fetch(`${env("SUPABASE_URL")}/storage/v1/object/authenticated/morning-private/${edition.pdf_path}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(15e3)
    });
    if (!pdf.ok) throw new Error("PDF unavailable");
    const bytes = new Uint8Array(await pdf.arrayBuffer());
    if (bytes.length > 8 * 1024 * 1024) throw new Error("PDF too large");
    const hash = Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes))).map((b) => b.toString(16).padStart(2, "0")).join("");
    if (hash !== manifest.pdf_sha256) throw new Error("PDF checksum mismatch");
    let binary = "";
    for (let i = 0; i < bytes.length; i += 16384) binary += String.fromCharCode(...bytes.subarray(i, i + 16384));
    const rows = await db("rpc/morning_claim", { method: "POST", body: JSON.stringify({ p_day: day }) });
    let sent = 0;
    for (const row of rows) {
      if (!inDeliveryWindow() || !await enabled()) break;
      const [activeEdition] = await db(`morning_editions?date=eq.${day}&revoked_at=is.null&select=date`);
      if (!activeEdition) break;
      const [subscriber] = await db(`morning_subscribers?id=eq.${row.subscriber_id}&confirmed_at=not.is.null&select=id`);
      if (!subscriber) continue;
      const id = await sendMail(makeMail(manifest, row, btoa(binary), `${env("SUPABASE_URL")}/functions/v1/morning-subscribe`), `morning/${day}/${row.subscriber_id}`);
      await db(`morning_deliveries?edition_date=eq.${day}&subscriber_id=eq.${row.subscriber_id}`, { method: "PATCH", body: JSON.stringify({ state: "sent", provider_id: id, sent_at: (/* @__PURE__ */ new Date()).toISOString() }) });
      sent++;
      await new Promise((resolve) => setTimeout(resolve, 600));
    }
    return Response.json({ status: "processed", accepted_by_provider: sent });
  } catch {
    console.error("Morning dispatch stopped; verify edition, provider and configuration.");
    return Response.json({ status: "failed" }, { status: 503 });
  }
});
