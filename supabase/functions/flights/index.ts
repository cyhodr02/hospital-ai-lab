// 비행기 지도(/flights/) 중계 함수 — Supabase Edge Function 이름: flights
// adsb.lol(ODbL 1.0)은 브라우저의 직접 호출을 허용하지 않아, 여기서 한 번 받아 필요한 값만 넘긴다.
// 방문자 정보는 읽지도 저장하지도 않는다. 설치 방법: supabase/FLIGHTS-GUIDE.md
// 선택 설정: Edge Functions → Secrets 에 ADSB_LOL_KEY (무료 키, 하루 호출 한도가 늘어남)

const SOURCE = 'https://api.adsb.lol/v2/lat/36/lon/128/dist/250';
const CACHE_MS = 90_000; // 같은 값을 90초 동안 다시 쓴다(계속 열려 있어도 하루 960번 이하).
const ALLOWED = /^(https:\/\/(www\.)?hospital-ai-lab\.com|http:\/\/(localhost|127\.0\.0\.1)(:\d+)?)$/;

type Cached = { at: number; body: string };
let cache: Cached | null = null;
let pending: Promise<Cached> | null = null;
let retryAfter = 0;

async function load(): Promise<Cached> {
  const headers: Record<string, string> = {};
  const key = Deno.env.get('ADSB_LOL_KEY');
  if (key) headers['x-api-key'] = key;
  const res = await fetch(SOURCE, { headers, signal: AbortSignal.timeout(10_000) });
  if (!res.ok) throw new Error(`adsb.lol ${res.status}`);
  const json = await res.json();
  const planes = (json.ac ?? [])
    .filter((a: any) => a.flight && typeof a.lat === 'number' && typeof a.lon === 'number' && (a.seen_pos ?? 0) < 60)
    .map((a: any) => ({
      c: String(a.flight).trim(),
      lat: a.lat,
      lon: a.lon,
      alt: a.alt_baro ?? null,
      gs: a.gs ?? null,
      trk: a.track ?? a.true_heading ?? null,
      type: a.t ?? null,
    }));
  return { at: Date.now(), body: JSON.stringify({ at: Date.now(), planes }) };
}

Deno.serve(async (req: Request) => {
  const origin = req.headers.get('origin') ?? '';
  const cors: Record<string, string> = {
    'Access-Control-Allow-Origin': ALLOWED.test(origin) ? origin : 'https://hospital-ai-lab.com',
    'Access-Control-Allow-Headers': 'authorization, apikey',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    Vary: 'Origin',
  };
  if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
  if (req.method !== 'GET') return new Response(null, { status: 405, headers: cors });

  const now = Date.now();
  if ((!cache || now - cache.at >= CACHE_MS) && now >= retryAfter) {
    try {
      pending ??= load().finally(() => (pending = null));
      cache = await pending;
    } catch (e) {
      console.error(String(e));
      retryAfter = Date.now() + CACHE_MS; // 실패·한도 초과 때 연달아 부르지 않는다.
    }
  }
  // 너무 오래된 값은 실시간처럼 보이지 않도록 내보내지 않는다.
  if (!cache || Date.now() - cache.at > 10 * 60_000) {
    return new Response('{"error":"source unavailable"}', { status: 503, headers: { ...cors, 'Content-Type': 'application/json' } });
  }
  return new Response(cache.body, { headers: { ...cors, 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });
});
