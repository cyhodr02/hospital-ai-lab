# 아침의 시선 — 클라우드 구독·발송 설치

현재 코드만으로 운영이 시작되지는 않습니다. Supabase와 Resend 설정, 제작 작업의 비공개 파일 전달 연결, 본인 메일 시험을 마친 뒤 켭니다. 기존 회원이나 새 글 알림 구독자를 일간 구독자로 옮기지 않습니다.

## 1. Supabase 저장소

기존 프로젝트 `qasjbbkegjqilrqylvdb`가 Healthy인지 확인합니다. SQL Editor → New query에서 [`supabase/morning.sql`](../supabase/morning.sql)을 실행합니다. 기존 회원 테이블은 수정하지 않습니다. 새 테이블에는 RLS를 켜고 공개 사용자 접근을 차단합니다. `morning-private` 버킷은 비공개입니다. `morning_settings.enabled`는 false로 시작합니다.

구독자 정보를 넣기 전에 프로젝트의 실제 저장 지역과 위탁 계약을 확인합니다. 운영 지역·업체 정책이 달라지면 구독 페이지 안내와 `CONSENT_VERSION`을 함께 고칩니다. 실제 도입 조건에 대한 개인정보·이메일 규정 검토는 별도로 필요하며, 이 코드는 무위법 보증이 아닙니다.

## 2. Resend 발신 도메인

https://resend.com/domains 에서 기존 도메인 등록 여부를 확인합니다. `hospital-ai-lab.com`을 추가하고 표시되는 SPF/DKIM 레코드를 가비아 DNS에 **추가**합니다. 기존 홈페이지·메일 DNS 레코드를 덮어쓰지 않습니다. 도메인이 Verified가 된 뒤 발송용 API 키를 만듭니다. 키는 채팅·GitHub 파일·페이지 코드에 넣지 않습니다.

발신 주소는 `news@hospital-ai-lab.com`, 답변·문의 주소는 `choyj80@naver.com`입니다. Resend 무료/유료 한도와 기존 블로그 알림 발송량을 합산해 확인합니다. 독자에게 무료인 것과 운영자의 발송 비용은 별개입니다. 기본 확인 메일 상한은 하루 20통이며 일간 발송량은 구독자 수만큼 필요합니다. 기존 알림을 켜기 위해 GitHub Secrets에 키를 추가하면 별도 블로그 알림도 활성화될 수 있으므로, 일간 뉴스만 설치할 때는 **Supabase Secrets에만** 등록합니다.

## 3. 함수 배포

대시보드로 설치할 때는 **Edge Functions → Deploy a new function → Via Editor**에서 다음 단일 파일을 각각 index.ts에 붙여 넣습니다. 이 파일은 공유 코드를 포함한 자동 생성본이므로 다른 파일을 추가할 필요가 없습니다.

| 함수 이름 | 붙여 넣을 파일 |
| --- | --- |
| `morning-subscribe` | [morning-subscribe.ts](../supabase/editor/morning-subscribe.ts) |
| `morning-dispatch` | [morning-dispatch.ts](../supabase/editor/morning-dispatch.ts) |

배포 설정의 **Verify JWT**는 이 두 함수만 끕니다. 일간 발송 함수는 별도의 MORNING_JOB_SECRET 검증을 수행합니다. 기존 회원 함수의 설정은 바꾸지 않습니다. 원본 코드 수정 시 `bash scripts/morning/bundle.sh`로 단일 파일도 다시 만듭니다.

Supabase 클라우드 CLI/연결된 개발 환경에서 다음 두 함수를 배포합니다(사용자 PC 상시 실행 불필요).

```sh
supabase functions deploy morning-subscribe --project-ref qasjbbkegjqilrqylvdb --no-verify-jwt
supabase functions deploy morning-dispatch --project-ref qasjbbkegjqilrqylvdb --no-verify-jwt
```

공개 구독 함수는 이메일 확인·명시적 동의·총량 제한으로 접수를 제어합니다. 발송 함수는 자체 `MORNING_JOB_SECRET` Bearer 인증을 반드시 검사합니다. CLI를 쓰면 `_shared` 파일도 함께 배포됩니다.

Edge Functions → Secrets:

| 이름 | 값 |
| --- | --- |
| `RESEND_API_KEY` | 도메인 인증 후 발급한 발송용 키 |
| `MORNING_JOB_SECRET` | 비밀번호 관리자로 만든 충분히 긴 무작위 값 |

`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`는 Supabase가 함수에 제공합니다. 브라우저에는 anon 키만 사용합니다. 발송/해지 요청 본문과 이메일 주소는 로그에 남기지 않습니다.

## 4. 기존 PDF 제작 작업 연결 — 필수

Google Drive 원본 PDF·TXT·원고·완료 파일은 계속 소유자 전용으로 유지합니다. **Drive의 ready 파일만 생성해서는 이메일이 발송되지 않습니다.** 제작 클라우드 작업이 검수 후 아래 게시 명령을 실행하여, 같은 PDF를 Supabase 비공개 발송 버킷에도 저장해야 합니다. 이 연결은 설치할 때 실제로 확인합니다.

제작 클라우드의 비밀 환경 변수에 `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`를 저장합니다. 저장 기능이 없는 실행 환경이면 연결이 끝난 것이 아닙니다. 키를 예약 프롬프트나 Drive 원고에 적는 것으로 대체하지 않습니다. 원본 제작 JSON을 바꾸지 않고 아래 전용 검수 manifest를 추가합니다.

```sh
# 승인된 제작 패키지의 pypdf가 설치된 Python을 사용
node scripts/morning/publish.mjs private/manifest.json private/final.pdf
```

명령은 오늘 날짜·검수 기록을 검사하고 PDF 실제 구조(2쪽, A4, 텍스트, 링크 10개 이상, Pretendard 두 굵기 임베딩)를 검사합니다. 업로드 뒤 PDF 바이트를 다시 읽어 SHA-256을 비교한 다음에만 발송 대상 행을 만듭니다. 같은 날짜는 덮어쓰지 않습니다. 파일·검수 자료를 public/ 또는 GitHub에 올리지 않습니다.

### manifest 계약

원고 페이지 배열과 별개인 발송 검수 파일입니다. `validateEdition`의 규칙과 실제 원고를 모두 충족해야 합니다.

- `date`: 한국 날짜. `sample:false`, `status:"ready"`, `verification_version:2`, `facts_verified:true`, `rights_review_passed:true`
- `verified_at`, `cutoff_at`: 실제 시각 및 시간대. 검수 완료 후 6시간 이내만 허용
- `pages:2`, 실제 PDF의 `pdf_sha256`, `share_text`, `small_practice`
- `qa`: `pages:2`, `a4:true`, `text_extracted`, `fonts_embedded`, `links_checked`, `no_overlap`, `no_clipping`, `flower_checked`, `history_checked` 모두 true. `rendered_pages:[1,2]`, 실제 검수자 `reviewed_by`
- `dedup:{days_checked:14,passed:true}`: Drive 최근 14일 원고를 읽은 뒤에만 표시
- `articles`: `category`는 sports, economy, society, life, world, science, editorial을 포함. 각각 `title`, `body`, `url`, `published_at`, `verified_at`, `evidence` 필요. 의견은 `opinion:true`. 24시간을 넘으면 `extended_window_reason`. 72시간 초과나 발행일 확인 불가는 제외
- 기사 `rights_basis`: `independent_factual_summary` 또는 `original_opinion`. `copied_expression:false`, `third_party_media:false`
- 각 `evidence`: `url`, `claim`, `support`(직접 작성한 근거 설명), `opened:true`, 실제 `checked_at`, `risk`(finance/medical/legal/ordinary), `primary`. 고위험 정보는 `primary:true` 원자료 필수
- `history`: `month_day`, `year`, `title`, 두 문장의 `body`, `source`, `url`, 실제 열람 근거 `evidence`
- `weather`: `provider:"기상청"`, `url`, `checked_at`, `evidence`, `today`, `tomorrow`

**이 검사는 증거 필드의 완전성을 확인할 뿐 뉴스의 진위를 자동 판정하지 않습니다.** 원문을 직접 읽어 주장·숫자·시각을 대조하고 두 페이지를 실제 렌더링해 눈으로 봐야 합니다. 검사 통과를 위해 값을 만들어 넣지 않습니다. 모르면 게시하지 않습니다.

## 5. 본인 메일 시험

스케줄은 아직 설치하지 않습니다. `morning_settings` 한 행의 enabled를 true로 바꾸어 본인 주소 하나로 신청·동의·확인·해지를 시험합니다. 두 동의를 선택하지 않으면 접수되지 않아야 합니다. 확인 전에는 발송 대상이 아니어야 합니다. 원문 열람·PDF 검수까지 마친 실제 오늘 자료로 발송을 시험합니다. 발송 창은 한국시간 07:00–07:59이며 시험을 위해 임의로 우회하지 않습니다. 운영 스케줄 등록 전 본인 주소만 있는지 확인합니다. 같은 날 재호출해 중복되지 않는지, 다른 날짜·검수 실패 파일이 거절되는지 확인합니다.

API 접수 성공은 받은편지함 도착과 다릅니다. 실제 본인 메일 수신 및 첨부 파일 열기를 확인하고 Resend 발송 상태·반송도 확인합니다. 시험이 끝나기 전에는 홈페이지 서비스를 켰다고 보고하지 않습니다.

## 6. 매일 7시 클라우드 예약

Supabase Vault에 `project_url`(프로젝트 HTTPS 주소), `morning_job_secret`(함수의 MORNING_JOB_SECRET과 같은 값)을 저장합니다. [`supabase/morning-cron.sql`](../supabase/morning-cron.sql)을 실행합니다. pg_cron의 UTC 기준 `* 22 * * *`는 한국시간 07:00–07:59입니다. 7시부터 20명씩 매분 처리하고 실패 예약은 5분 뒤 다시 가져옵니다. 이메일 제공업체의 같은 날짜·구독자 키로 재시도하여 중복을 방지합니다. 클라우드 장애나 대량 발송은 지연될 수 있어 정확히 07:00 도착을 보증하지 않습니다.

확인되지 않은 신청 삭제도 매시간 별도 실행합니다. 매일 Supabase Cron 실행 기록뿐 아니라 `net._http_response`의 상태와 `morning_deliveries`의 접수 건수를 확인합니다. HTTP 요청을 큐에 넣은 성공과 이메일 발송 성공은 다릅니다. 07:59까지 남은 미발송 건은 운영자가 확인하며, 전날 것을 다음 날 자동 대체 발송하지 않습니다. Resend 반송·스팸 신고 주소는 발송 목록에서 제외합니다. 대량 서비스 전에는 제공업체 webhook 기반 자동 제외와 용량 조정이 필요합니다.

## 중지·정정

`update public.morning_settings set enabled=false where id=true;`로 신규 접수·발송을 중지해도 해지는 가능합니다. 잘못된 판은 해당 `morning_editions.revoked_at`에 현재 시각을 기록하면 이후 발송을 멈춥니다. 이미 받은 메일은 회수할 수 없습니다. 정정 통지는 범위와 내용을 확인한 뒤 별도로 처리합니다.

## 검증·저작권 근거 (2026-12-30 원문 확인)

- 개인정보 보호법 제15조: https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1029334879
- 개인정보 보호법 제28조의8: https://www.law.go.kr/lsLinkCommonInfo.do?lsJoLnkSeq=1029332483
- 저작권법 제7조: https://www.law.go.kr/lsLinkCommonInfo.do?chrClsCd=010202&lsJoLnkSeq=1029423769
- 저작권침해금지등 판결: https://www.law.go.kr/LSW/precInfoP.do?precSeq=227899
- Supabase 예약 함수: https://supabase.com/docs/guides/functions/schedule-functions
- Resend 재시도 중복 방지: https://resend.com/changelog/idempotency-keys
- Resend 운영 법인·연락처: https://resend.com/legal/privacy-policy
- Resend 저장 국가·보존 기간: https://resend.com/security/gdpr

사실을 활용할 수 있다는 것과 기사를 전재할 수 있다는 것은 다릅니다. 출처 표시나 무료 배포만으로 복제 허락이 생기지 않습니다. 사진·표·기사 문장·특징적 구성 및 단순 번역을 옮기지 않고 사실에 기초해 독립 작성합니다. 외부 자료를 꼭 써야 하면 별도 허락과 이용 조건을 확인한 뒤 제작 규칙과 검사기를 함께 검토합니다.
