export function env(name: string) {
  const value = Deno.env.get(name);
  if (!value) throw new Error(`Missing configuration: ${name}`);
  return value;
}
export async function db(path: string, init: RequestInit = {}) {
  const key = env('SUPABASE_SERVICE_ROLE_KEY');
  const res = await fetch(`${env('SUPABASE_URL')}/rest/v1/${path}`, {
    ...init, signal: AbortSignal.timeout(15000),
    headers: { apikey: key, Authorization: `Bearer ${key}`, 'Content-Type': 'application/json', Prefer: 'return=representation', ...init.headers },
  });
  if (!res.ok) throw new Error(`Database HTTP ${res.status}`); // never log email/token/response bodies
  return res.status === 204 ? null : res.json();
}
export async function sendMail(body: unknown, idempotencyKey: string) {
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST', signal: AbortSignal.timeout(15000),
    headers: { Authorization: `Bearer ${env('RESEND_API_KEY')}`, 'Content-Type': 'application/json', 'Idempotency-Key': idempotencyKey },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Mail HTTP ${res.status}`);
  const result = await res.json();
  if (!result.id) throw new Error('Mail receipt missing');
  return result.id;
}
export async function enabled() {
  const [settings] = await db('morning_settings?id=eq.true&select=enabled');
  return settings?.enabled === true && !!Deno.env.get('RESEND_API_KEY');
}
