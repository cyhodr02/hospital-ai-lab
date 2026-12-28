// 이메일 구독 함수 — Supabase Edge Function 이름: subscribe
// 구독 신청(확인 메일 발송) · 확인 · 수신거부를 처리한다. 설치: supabase/NEWSLETTER-GUIDE.md
// 필요한 설정: Edge Functions → Secrets 에 RESEND_API_KEY
// (SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY는 Supabase가 자동으로 넣어 준다)

const SITE = 'https://hospital-ai-lab.com';
const FROM = '병원 AI 연구소 <news@hospital-ai-lab.com>';
const ALLOWED = /^(https:\/\/(www\.)?hospital-ai-lab\.com|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;
const RESEND_AFTER_MS = 10 * 60_000; // 같은 주소에는 10분 안에 다시 보내지 않는다
const DAILY_CONFIRM_LIMIT = 30; // 확인 메일 하루 상한(무료 하루 100통을 장난 신청이 다 쓰지 않게)
const PENDING_DAYS = 7; // 확인하지 않은 신청은 7일 뒤 삭제

const EMAIL = /^[^\s@<>(),;:"]+@[^\s@<>(),;:"]+\.[A-Za-z]{2,}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function db(path: string, init: RequestInit = {}) {
  const key = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
  return fetch(`${Deno.env.get('SUPABASE_URL')}/rest/v1/newsletter_subscribers${path}`, {
    ...init,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
      ...(init.headers ?? {}),
    },
  }).then(async (res) => {
    if (!res.ok) throw new Error(`db ${res.status} ${await res.text()}`);
    return res.json();
  });
}

async function sendConfirm(email: string, token: string) {
  const link = `${SITE}/newsletter/?confirm=${token}`;
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { Authorization: `Bearer ${Deno.env.get('RESEND_API_KEY')}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: FROM,
      to: [email],
      subject: '[병원 AI 연구소] 새 글 알림 구독을 확인해 주세요',
      html: `<p>병원 AI 연구소 새 글 알림을 신청하셨습니다.</p>
<p><a href="${link}">구독 확인하기</a></p>
<p style="color:#888;font-size:13px">신청하신 적이 없다면 이 메일은 무시해 주세요. 확인하지 않으면 메일을 더 보내지 않고, 주소는 ${PENDING_DAYS}일이 지난 뒤 삭제합니다.</p>`,
    }),
  });
  if (!res.ok) throw new Error(`resend ${res.status} ${await res.text()}`);
}

async function subscribe(email: string) {
  const now = Date.now();
  const iso = (ms: number) => new Date(ms).toISOString();
  await db(`?confirmed_at=is.null&consented_at=lt.${iso(now - PENDING_DAYS * 86_400_000)}`, { method: 'DELETE' });

  const [row] = await db(`?email=eq.${encodeURIComponent(email)}&select=*`);
  if (row?.confirmed_at) return; // 이미 구독 중 — 화면에는 같은 안내를 보여 준다
  if (row?.mail_sent_at && now - Date.parse(row.mail_sent_at) < RESEND_AFTER_MS) return;

  const recent = await db(`?mail_sent_at=gt.${iso(now - 86_400_000)}&select=id`);
  if (recent.length >= DAILY_CONFIRM_LIMIT) throw new Error('daily limit');

  const saved = row ?? (await db('', { method: 'POST', body: JSON.stringify({ email }) }))[0];
  await sendConfirm(email, saved.token);
  await db(`?id=eq.${saved.id}`, { method: 'PATCH', body: JSON.stringify({ mail_sent_at: iso(now) }) });
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get('origin') ?? '';
  const cors: Record<string, string> = {
    'Access-Control-Allow-Origin': ALLOWED.test(origin) ? origin : SITE,
    'Access-Control-Allow-Headers': 'authorization, apikey, content-type',
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    Vary: 'Origin',
  };
  const reply = (status: number, body: unknown) =>
    new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'POST') return reply(405, { ok: false });

  try {
    const body = await req.json();
    if (body.action === 'subscribe') {
      if (body.website) return reply(200, { ok: true }); // 자동 입력 봇이 채우는 숨김 칸
      const email = String(body.email ?? '').trim().toLowerCase();
      if (email.length > 254 || !EMAIL.test(email) || body.agree !== true) return reply(400, { ok: false });
      await subscribe(email);
      return reply(200, { ok: true });
    }
    const token = String(body.token ?? '');
    if (!UUID.test(token)) return reply(400, { ok: false });
    if (body.action === 'confirm') {
      const [row] = await db(`?token=eq.${token}&select=id,confirmed_at`);
      if (!row) return reply(404, { ok: false });
      if (!row.confirmed_at) {
        await db(`?id=eq.${row.id}`, { method: 'PATCH', body: JSON.stringify({ confirmed_at: new Date().toISOString() }) });
      }
      return reply(200, { ok: true });
    }
    if (body.action === 'unsubscribe') {
      await db(`?token=eq.${token}`, { method: 'DELETE' }); // 주소를 바로 삭제
      return reply(200, { ok: true });
    }
    return reply(400, { ok: false });
  } catch (e) {
    console.error(e);
    return reply(500, { ok: false });
  }
});
