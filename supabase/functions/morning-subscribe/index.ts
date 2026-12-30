import { CONSENT_VERSION, SITE, validEmail } from '../_shared/morning.mjs';
import { db, enabled, sendMail } from '../_shared/morning-server.ts';
const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;

Deno.serve(async (req: Request) => {
  const origin = req.headers.get('origin');
  const headers = { 'Access-Control-Allow-Origin': SITE, 'Access-Control-Allow-Headers': 'authorization,apikey,content-type', 'Access-Control-Allow-Methods': 'GET,POST,OPTIONS', 'Content-Type': 'application/json', 'Cache-Control': 'no-store', Vary: 'Origin' };
  const reply = (status: number, value: unknown) => new Response(JSON.stringify(value), { status, headers });
  if (origin && origin !== SITE) return reply(403, { ok: false });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers });
  try {
    if (req.method === 'GET') return reply(200, { enabled: await enabled() });
    if (req.method !== 'POST') return reply(405, { ok: false });
    const raw = await req.text();
    if (raw.length > 2048) return reply(413, { ok: false });
    const stop = new URL(req.url).searchParams.get('stop');
    // RFC 8058: no GET side effects; mailbox providers may POST without browser Origin.
    const oneClick = stop && new URLSearchParams(raw).get('List-Unsubscribe') === 'One-Click';
    const body = oneClick ? { action: 'unsubscribe', token: stop } : JSON.parse(raw);
    if (body.action === 'subscribe') {
      if (!await enabled()) return reply(503, { ok: false });
      if (body.website) return reply(200, { ok: true });
      const email = String(body.email ?? '').trim().toLowerCase();
      if (!validEmail(email) || body.agree !== true || body.transfer !== true || body.version !== CONSENT_VERSION) return reply(400, { ok: false });
      const [row] = await db('rpc/morning_reserve_confirmation', { method: 'POST', body: JSON.stringify({ p_email: email, p_version: CONSENT_VERSION }) });
      if (row) {
        const link = `${SITE}/morning/?confirm=${row.confirm_token}`;
        await sendMail({ from: '아침의 시선 <news@hospital-ai-lab.com>', to: [email], subject: '[아침의 시선] 무료 구독을 확인해 주세요',
          text: `매일 오전 7시(한국시간) 데일리뉴스 PDF 구독 신청입니다.\n확인: ${link}\n신청하지 않았다면 무시하세요. 미확인 주소는 7일 뒤 삭제됩니다.`,
          html: `<div lang="ko" style="font-family:Arial,sans-serif;line-height:1.7;color:#1c1917;max-width:560px;margin:0 auto;padding:24px">
            <h1 style="font-size:24px">무료 뉴스레터 구독 확인</h1>
            <p>매일 오전 7시(한국시간), 데일리뉴스 PDF를 이메일로 받아보는 ‘아침의 시선’입니다.</p>
            <p>아래 버튼을 누른 뒤 열린 페이지에서 구독 확인을 눌러 주세요.</p>
            <p style="margin:28px 0"><a href="${link}" target="_blank" rel="noopener noreferrer" style="display:inline-block;padding:14px 24px;background:#fb923c;color:#1c1917;font-size:18px;font-weight:bold;text-decoration:none;border-radius:8px">구독 확인하기</a></p>
            <p style="font-size:14px;color:#57534e">신청하지 않았다면 이 메일을 무시하세요. 미확인 주소는 7일 뒤 삭제됩니다.</p>
          </div>`,
        }, `morning-confirm/${row.id}/${row.last_confirmation_at}`);
      }
      return reply(200, { ok: true }); // same response for already subscribed addresses
    }
    const token = String(body.token ?? '');
    if (!UUID.test(token)) return reply(400, { ok: false });
    if (body.action === 'unsubscribe') {
      await db(`morning_subscribers?stop_token=eq.${token}`, { method: 'DELETE' });
      return reply(200, { ok: true }); // remains available when sending is disabled
    }
    if (body.action === 'confirm') {
      const after = new Date(Date.now() - 7 * 86400000).toISOString();
      const rows = await db(`morning_subscribers?confirm_token=eq.${token}&consented_at=gte.${after}&confirmed_at=is.null`, { method: 'PATCH', body: JSON.stringify({ confirmed_at: new Date().toISOString() }) });
      return reply(rows.length ? 200 : 400, { ok: rows.length > 0 });
    }
    return reply(400, { ok: false });
  } catch {
    console.error('Morning subscription failed; inspect configuration and provider status.');
    return reply(503, { ok: false });
  }
});
