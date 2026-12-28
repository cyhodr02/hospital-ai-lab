# 비행기 지도 실시간 연결 설치 (한 번만, 약 5분)

비행기 지도(/flights/)는 `flights`라는 Supabase Edge Function이 있어야 위치가 나옵니다.
이미 쓰는 Supabase 프로젝트에 설치합니다.

## 1. 함수 만들기

1. https://supabase.com/dashboard 에 로그인 → 홈페이지 프로젝트 선택
2. 왼쪽 메뉴 **Edge Functions** → **Deploy a new function** → **Via Editor**
3. 함수 이름을 **flights** 로 적습니다(반드시 이 이름).
4. 편집창의 예시 코드를 모두 지우고, `supabase/functions/flights/index.ts` 내용 전체를 붙여 넣습니다.
5. **Deploy function** 을 누릅니다.

"Verify JWT" 설정은 기본값 그대로 둡니다(홈페이지가 공개용 anon 키를 함께 보냅니다).

## 2. (선택) 무료 키로 호출 한도 늘리기

키가 없으면 adsb.lol의 한도는 IP당 하루 500번이고, Supabase의 IP는 다른 이용자와 함께 쓰므로
"위치를 받지 못했습니다"가 자주 보일 수 있습니다. 그럴 때만 하세요.

1. https://www.adsb.lol/mmb 에서 무료 키(adhoc, 하루 1,000번)를 신청합니다.
2. Supabase → **Edge Functions** → **Secrets** 에서 이름 `ADSB_LOL_KEY`, 값에 받은 키를 넣고 저장합니다.
3. 키는 여기에만 넣습니다. 저장소(깃허브)나 채팅에 붙여 넣지 마세요.

## 노선 자료 갱신

`node scripts/build-flight-data.mjs` 를 실행하면 `public/flights/routes.json`과
`src/data/flight-map-land.json`이 새로 만들어집니다. 몇 달에 한 번이면 충분합니다.
