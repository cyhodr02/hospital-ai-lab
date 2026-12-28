# 이메일 구독 켜기 (처음 한 번, 약 20분)

화면 이름은 서비스 쪽에서 바뀔 수 있습니다. 키 값은 채팅에 붙여 넣지 마세요.

## 1. Resend 가입과 도메인 확인
1. https://resend.com 가입(이미 했으면 로그인)
2. **Domains** 에서 `hospital-ai-lab.com` 이 **Verified** 인지 확인. 없으면 **Add Domain** 후,
   화면에 나오는 DNS 레코드를 가비아 DNS 설정에 추가(기존 레코드는 지우지 않습니다)
3. **API Keys → Create API Key**. 만든 키(`re_`로 시작)를 잠깐 복사해 둡니다

## 2. Supabase에 저장 표 만들기
**SQL Editor → New query** 에 `supabase/newsletter.sql` 내용을 모두 붙여넣고 **Run**

## 3. Supabase에 함수 설치
1. **Edge Functions → Deploy a new function → Via Editor**
2. 함수 이름: `subscribe` (정확히 이 이름)
3. `supabase/functions/subscribe/index.ts` 내용을 모두 붙여넣고 **Deploy**
4. **Edge Functions → Secrets** 에 이름 `RESEND_API_KEY`, 값은 1번의 키

## 4. GitHub에 발송용 키 등록
저장소 **Settings → Secrets and variables → Actions → New repository secret**
- `RESEND_API_KEY`: 1번의 키
- `SUPABASE_SERVICE_ROLE_KEY`: Supabase **Project Settings → API Keys** 의 `service_role` 키.
  이 키는 GitHub Secrets 말고는 어디에도 넣지 않습니다

## 5. 알려 주기
"설정했어요"라고 말하면 구독칸을 켜고(`NEWSLETTER_FORM_LIVE`), 본인 메일로 시험합니다.

## 운영 메모
- 구독자 확인: Supabase **Table Editor → newsletter_subscribers**
- 삭제 요청: 그 표에서 해당 줄을 지우면 끝
- 무료 한도는 하루 100통(2026-12 확인). 구독자가 80명쯤 되면 유료 요금제를 검토합니다
- 발송은 배포 때 자동: 최근 3일 안의 새 글만, 한 사람에게 한 통으로 묶어 보냅니다
