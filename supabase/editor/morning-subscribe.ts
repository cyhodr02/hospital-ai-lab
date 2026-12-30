// @ts-nocheck
// Generated from checked source files. Regenerate with scripts/morning/bundle.sh.

// supabase/functions/_shared/morning.mjs
var CONSENT_VERSION = "morning-2026-12-30-v1";
var SITE = "https://hospital-ai-lab.com";
function validEmail(value) {
  return typeof value === "string" && value.length <= 254 && /^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[A-Za-z]{2,}$/.test(value);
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

// supabase/functions/morning-subscribe/index.ts
var UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  const headers = { "Access-Control-Allow-Origin": SITE, "Access-Control-Allow-Headers": "authorization,apikey,content-type", "Access-Control-Allow-Methods": "GET,POST,OPTIONS", "Content-Type": "application/json", "Cache-Control": "no-store", Vary: "Origin" };
  const reply = (status, value) => new Response(JSON.stringify(value), { status, headers });
  if (origin && origin !== SITE) return reply(403, { ok: false });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers });
  try {
    if (req.method === "GET") return reply(200, { enabled: await enabled() });
    if (req.method !== "POST") return reply(405, { ok: false });
    const raw = await req.text();
    if (raw.length > 2048) return reply(413, { ok: false });
    const stop = new URL(req.url).searchParams.get("stop");
    const oneClick = stop && new URLSearchParams(raw).get("List-Unsubscribe") === "One-Click";
    const body = oneClick ? { action: "unsubscribe", token: stop } : JSON.parse(raw);
    if (body.action === "subscribe") {
      if (!await enabled()) return reply(503, { ok: false });
      if (body.website) return reply(200, { ok: true });
      const email = String(body.email ?? "").trim().toLowerCase();
      if (!validEmail(email) || body.agree !== true || body.transfer !== true || body.version !== CONSENT_VERSION) return reply(400, { ok: false });
      const [row] = await db("rpc/morning_reserve_confirmation", { method: "POST", body: JSON.stringify({ p_email: email, p_version: CONSENT_VERSION }) });
      if (row) {
        const link = `${SITE}/morning/?confirm=${row.confirm_token}`;
        await sendMail({
          from: "\uC544\uCE68\uC758 \uC2DC\uC120 <news@hospital-ai-lab.com>",
          to: [email],
          subject: "[\uC544\uCE68\uC758 \uC2DC\uC120] \uBB34\uB8CC \uAD6C\uB3C5\uC744 \uD655\uC778\uD574 \uC8FC\uC138\uC694",
          text: `\uB9E4\uC77C \uC624\uC804 7\uC2DC(\uD55C\uAD6D\uC2DC\uAC04) \uB370\uC77C\uB9AC\uB274\uC2A4 PDF \uAD6C\uB3C5 \uC2E0\uCCAD\uC785\uB2C8\uB2E4.
\uD655\uC778: ${link}
\uC2E0\uCCAD\uD558\uC9C0 \uC54A\uC558\uB2E4\uBA74 \uBB34\uC2DC\uD558\uC138\uC694. \uBBF8\uD655\uC778 \uC8FC\uC18C\uB294 7\uC77C \uB4A4 \uC0AD\uC81C\uB429\uB2C8\uB2E4.`,
          html: `<div lang="ko" style="font-family:Arial,sans-serif;line-height:1.7;color:#1c1917;max-width:560px;margin:0 auto;padding:24px">
            <h1 style="font-size:24px">\uBB34\uB8CC \uB274\uC2A4\uB808\uD130 \uAD6C\uB3C5 \uD655\uC778</h1>
            <p>\uB9E4\uC77C \uC624\uC804 7\uC2DC(\uD55C\uAD6D\uC2DC\uAC04), \uB370\uC77C\uB9AC\uB274\uC2A4 PDF\uB97C \uC774\uBA54\uC77C\uB85C \uBC1B\uC544\uBCF4\uB294 \u2018\uC544\uCE68\uC758 \uC2DC\uC120\u2019\uC785\uB2C8\uB2E4.</p>
            <p>\uC544\uB798 \uBC84\uD2BC\uC744 \uB204\uB978 \uB4A4 \uC5F4\uB9B0 \uD398\uC774\uC9C0\uC5D0\uC11C \uAD6C\uB3C5 \uD655\uC778\uC744 \uB20C\uB7EC \uC8FC\uC138\uC694.</p>
            <p style="margin:28px 0"><a href="${link}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:14px 24px;background:#fb923c;color:#1c1917;font-size:18px;font-weight:bold;text-decoration:none;border-radius:8px">\uAD6C\uB3C5 \uD655\uC778\uD558\uAE30</a></p>
            <p style="font-size:14px;color:#57534e">\uC2E0\uCCAD\uD558\uC9C0 \uC54A\uC558\uB2E4\uBA74 \uC774 \uBA54\uC77C\uC744 \uBB34\uC2DC\uD558\uC138\uC694. \uBBF8\uD655\uC778 \uC8FC\uC18C\uB294 7\uC77C \uB4A4 \uC0AD\uC81C\uB429\uB2C8\uB2E4.</p>
          </div>`
        }, `morning-confirm/${row.id}/${row.last_confirmation_at}`);
      }
      return reply(200, { ok: true });
    }
    const token = String(body.token ?? "");
    if (!UUID.test(token)) return reply(400, { ok: false });
    if (body.action === "unsubscribe") {
      await db(`morning_subscribers?stop_token=eq.${token}`, { method: "DELETE" });
      return reply(200, { ok: true });
    }
    if (body.action === "confirm") {
      const after = new Date(Date.now() - 7 * 864e5).toISOString();
      const rows = await db(`morning_subscribers?confirm_token=eq.${token}&consented_at=gte.${after}&confirmed_at=is.null`, { method: "PATCH", body: JSON.stringify({ confirmed_at: (/* @__PURE__ */ new Date()).toISOString() }) });
      return reply(rows.length ? 200 : 400, { ok: rows.length > 0 });
    }
    return reply(400, { ok: false });
  } catch {
    console.error("Morning subscription failed; inspect configuration and provider status.");
    return reply(503, { ok: false });
  }
});
