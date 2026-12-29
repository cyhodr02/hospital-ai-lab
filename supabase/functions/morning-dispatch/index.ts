import { inDeliveryWindow, seoulDate, validateEdition, makeMail } from '../_shared/morning.mjs';
import { db, env, enabled, sendMail } from '../_shared/morning-server.ts';

Deno.serve(async (req: Request) => {
  const secret = Deno.env.get('MORNING_JOB_SECRET');
  if (!secret || req.headers.get('authorization') !== `Bearer ${secret}`) return new Response('Unauthorized', { status: 401 });
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });
  try {
    const now = new Date();
    if (!inDeliveryWindow(now) || !await enabled()) return Response.json({ status: 'disabled_or_outside_window' });
    const day = seoulDate(now);
    const [edition] = await db(`morning_editions?date=eq.${day}&revoked_at=is.null`);
    if (!edition) return Response.json({ status: 'blocked_no_verified_edition' }, { status: 409 });
    const manifest = validateEdition(edition.manifest, now);
    if (edition.pdf_path !== `${day}/${manifest.pdf_sha256}.pdf`) throw new Error('Unexpected object path');
    const key = env('SUPABASE_SERVICE_ROLE_KEY');
    const pdf = await fetch(`${env('SUPABASE_URL')}/storage/v1/object/authenticated/morning-private/${edition.pdf_path}`, {
      headers: { apikey: key, Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(15000),
    });
    if (!pdf.ok) throw new Error('PDF unavailable');
    const bytes = new Uint8Array(await pdf.arrayBuffer());
    if (bytes.length > 8 * 1024 * 1024) throw new Error('PDF too large');
    const hash = Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))).map(b => b.toString(16).padStart(2,'0')).join('');
    if (hash !== manifest.pdf_sha256) throw new Error('PDF checksum mismatch');
    let binary = '';
    for (let i = 0; i < bytes.length; i += 16384) binary += String.fromCharCode(...bytes.subarray(i,i+16384));
    const rows = await db('rpc/morning_claim', { method: 'POST', body: JSON.stringify({ p_day: day }) });
    let sent = 0;
    for (const row of rows) {
      if (!inDeliveryWindow() || !await enabled()) break;
      const [activeEdition] = await db(`morning_editions?date=eq.${day}&revoked_at=is.null&select=date`);
      if (!activeEdition) break;
      const [subscriber] = await db(`morning_subscribers?id=eq.${row.subscriber_id}&confirmed_at=not.is.null&select=id`);
      if (!subscriber) continue;
      // Stable payload and key: retry safely after a timeout or a lost database receipt.
      const id = await sendMail(makeMail(manifest, row, btoa(binary), `${env('SUPABASE_URL')}/functions/v1/morning-subscribe`), `morning/${day}/${row.subscriber_id}`);
      await db(`morning_deliveries?edition_date=eq.${day}&subscriber_id=eq.${row.subscriber_id}`, { method: 'PATCH', body: JSON.stringify({ state: 'sent', provider_id: id, sent_at: new Date().toISOString() }) });
      sent++;
      await new Promise(resolve => setTimeout(resolve, 600)); // below default 2 requests/second
    }
    return Response.json({ status: 'processed', accepted_by_provider: sent });
  } catch {
    console.error('Morning dispatch stopped; verify edition, provider and configuration.');
    return Response.json({ status: 'failed' }, { status: 503 });
  }
});
