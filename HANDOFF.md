# 인수인계 가이드 (HANDOFF)

다른 컴퓨터 · 다른 Claude 세션에서 이 프로젝트를 이어서 작업할 때 읽는 문서입니다.
(사이트 운영 규칙은 [CLAUDE.md](CLAUDE.md), 사실의 원천은 [briefing.md](briefing.md), 회원 기능 개통은 [supabase/SETUP-GUIDE.md](supabase/SETUP-GUIDE.md) 참조)

**마지막 갱신: 2026-08-13.** 이 날짜 이후 코드가 바뀌었다면 이 문서보다 실제 코드가 우선입니다.

> **2026-07-16 이사 완료.** 새 컴퓨터(Windows 계정 `choyj`, 저장소 `D:\hospital-ai-lab`)로 옮겼다.
> 클론 · 의존성 · 빌드(39페이지 성공) · 예약 작업 2개 재생성까지 끝났고, 옛 컴퓨터의 예약 작업은 삭제했다.
> 이 문서의 로컬 경로는 전부 새 컴퓨터 기준으로 고쳐 뒀다(옛 경로는 `C:\Users\a\...`였음).
>
> `gh` CLI 설치(2.96.0) · `gh auth login`(BuminAI) · git identity 설정까지 끝냈고, push와 배포가 정상 동작하는 것을 확인했다.
> **네이버 SMTP도 앱 비밀번호를 새로 발급해 `naver-smtp.xml`을 재생성했고, 실제 발송까지 확인했다.** 즉 이사 관련 미결 항목은 없다.
>
> **이사하며 겪은 함정 4가지 (다음 이사 때 참고 — 전부 이 문서에 없던 것들이다)**
> - **git identity가 아예 없어 첫 커밋이 거부된다**(`Author identity unknown`). §0 표에 없던 항목이다. `git config --global user.name 'BuminAI'` / `user.email 'busanbuminfutures1004@gmail.com'`로 해결.
> - **이 컴퓨터에는 다른 GitHub 계정(`cyhodr-dotcom`)이 로그인돼 있었다.** 그 상태로는 push가 403(`Permission ... denied to cyhodr-dotcom`)으로 막힌다. gh는 **브라우저에 현재 로그인된 계정**을 그대로 가져가므로, 브라우저를 BuminAI로 바꾸는 것만으로는 부족하고 `gh auth logout` → `gh auth login`으로 저장된 토큰을 갈아끼워야 한다. (이 계정의 정체는 아직 확인되지 않음 — 오너 확인 필요, §8)
> - **`gh auth login`은 브라우저에서 "Congratulations"가 떠도 끝난 게 아니다.** 명령창이 그 승인을 받아 토큰을 저장해야 완료된다. 승인 후 명령창에 `✓ Logged in as ...`가 뜰 때까지 창을 닫지 말 것. `gh auth status`로 확인하는 게 확실하다.
> - **PowerShell 실행 정책 때문에 `.ps1`이 실행되지 않는다**(`PSSecurityException / UnauthorizedAccess`). 새 Windows의 기본값이라 `send-report.ps1`이 막힌다. `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`로 해결(2026-07-16 오너가 직접 적용). 이러면 자동화에 우회 옵션을 넣지 않아도 된다.
>
> **npm 참고**: 최신 npm은 설치 스크립트를 기본 차단해 `esbuild`·`sharp`에 경고가 뜨지만, 빌드에는 지장 없었다(승인 불필요).

> **2026-08-12 계정 이름 정정.** 이 문서 곳곳의 `choyj` 계정 경로가 실제 컴퓨터와 맞지 않는 것을 발견했다 — 지금 컴퓨터의 Windows 계정은 `a`다(`C:\Users\a\...`). 확인해 보니 `.claude/run-npm.cmd`·`launch.json`·예약 작업 2개(`daily-blog-post`·`site-health-check`)·`gh` 로그인(BuminAI)·네이버 SMTP 자격 증명까지 전부 이미 이 계정에서 정상 동작 중이었다. 즉 실제로 뭔가 고장 난 건 없고, 문서의 경로 표기만 실제와 다르게 남아 있던 것이라 `a`로 맞췄다. (계정이 언제·왜 바뀌었는지는 확인되지 않음 — 참고만 할 것)

## 0. 새 컴퓨터로 옮길 때 — 무엇이 자동으로 따라오고, 무엇이 안 따라오는가

| 항목 | 새 컴퓨터로 자동 이전됨? | 비고 |
| --- | --- | --- |
| 사이트 코드 전체, 이 문서, CLAUDE.md, briefing.md | ✅ (git clone) | GitHub에 있음 |
| `.claude/agents/`, `.claude/skills/`, `.claude/settings.json`(도구 사전 허용) | ✅ | git에 커밋됨 |
| GitHub Actions 자동화(뉴스·영상 수집, 배포) | ✅ | GitHub 클라우드에서 실행, 컴퓨터와 무관 |
| Supabase(회원·DB·Storage·GitHub 토큰 저장) | ✅ | 클라우드 서비스, 컴퓨터와 무관. 로그인만 다시 하면 됨 |
| **예약 작업(daily-update-digest 등 콘텐츠 작성)** | ❌ | Claude 앱의 로컬 예약 작업이라 **이 컴퓨터에서만** 실행됨. 새 컴퓨터에서 §4-1-1·4-2 참고해 다시 만들어야 함. (site-health-check는 2026-09-13부로 GitHub Actions로 이관돼 이 제약이 없음 — §4-1-2) |
| **Claude의 프로젝트 기억(memory, 이 대화의 교훈들)** | ❌ | `C:\Users\a\.claude\projects\...\memory\`에 로컬 저장. 아래 §6에 핵심만 옮겨 적어 둠 |
| **Claude Code 대화 기록** | ❌ | 로컬 저장. 새 컴퓨터에서는 새 세션으로 시작된다(이 문서를 보여주면 대부분 파악함) |
| `gh` CLI 로그인, `.claude/run-npm.cmd`, `.claude/launch.json`, `.claude/settings.local.json` | ❌ | 컴퓨터별 로컬 설정(gitignore됨). §2 참고해 새로 만들 것 |

**결론**: 코드와 클라우드 서비스는 그대로 이어진다. 새 컴퓨터에서 **반드시 다시 해야 하는 것은 예약 작업 2개 재생성과 네이버 SMTP 앱 비밀번호 재발급** 두 가지뿐이다.

### 0-1. 이동 순서 (이 순서대로 하면 됨)

1. **(옛 컴퓨터) 남은 작업을 push한다.** `git status`로 커밋 안 된 게 없는지 확인 → 있으면 커밋·push. 이게 안 되면 그 작업은 안 따라온다.
2. **(새 컴퓨터) Node.js 설치** — 18.17 이상. 기본 경로(`C:\Program Files\nodejs`)에 설치하면 §2의 래퍼가 그대로 동작한다.
3. **(새 컴퓨터) 저장소 복제 + 의존성 설치** — §2의 명령 4줄.
4. **(새 컴퓨터) `.claude/run-npm.cmd`와 `.claude/launch.json`을 새로 만든다** — §2에 내용 그대로 있음(git에 없는 파일이라 직접 만들어야 함).
5. **`npm run build`가 성공하는지 확인.** 여기까지 되면 사이트 작업은 바로 이어갈 수 있다.
6. **`gh auth login`으로 GitHub CLI 로그인** — 배포 상태 확인·워크플로 수동 실행에 필요.
7. **관리자 페이지(`/admin/`) 로그인 확인** — 이메일+비밀번호만 있으면 되고, GitHub 토큰은 Supabase에 저장돼 있어 자동으로 따라온다(§3).
8. **예약 작업 2개 재생성** — 새 Claude 세션에게 §4-2·§4-3의 요청 문구를 그대로 말하면 된다.
9. **네이버 SMTP 앱 비밀번호 재발급 후 자격 증명 재생성**(§4-3). 이걸 안 하면 매일 아침 점검 메일만 안 온다(점검 자체는 됨).
10. **(옛 컴퓨터) 정리** — 예약 작업 2개를 지운다. 안 지우면 두 컴퓨터가 같은 글을 중복 발행하려 할 수 있다.

## 1. 이 프로젝트가 무엇인가

- 사이트: **병원 AI 연구소** — https://hospital-ai-lab.com
- 목적: 병원 행정·간호 등 병원 종사자를 위한 의료 AI 콘텐츠(임상의 전용 관점 아님)
- 오너: 비개발자, 종합병원 근무 실무자(근무·기획 연수는 2026-11-09 오너 지시로 비공개). 바이브코딩으로 운영
- 스택: **Astro 5**(정적 사이트) + **GitHub Pages**(호스팅) + **GitHub Actions**(자동 배포·수집) + **Supabase**(회원/인증/DB/Storage) + **GoatCounter**(방문자 통계)
- 저장소: https://github.com/cyhodr02/hospital-ai-lab (public)
  - **2026-12-06 GitHub 계정 이전**: `BuminAI` → `cyhodr02`. 비밀값·Pages 도메인·브랜치는 그대로 따라왔고, 도메인은 새 계정에서 인증했다
    (가비아 TXT `_github-pages-challenge-cyhodr02`, `www` CNAME `cyhodr02.github.io.`). 코드의 저장소 주소(관리자 페이지·공공 포털)를 새 주소로 바꿨다.
    아래 §1~§8의 옛 계정 이름(`BuminAI`)과 `gh auth login` 안내는 당시 기록이다. **`BuminAI`에 같은 이름의 저장소를 새로 만들지 말 것**(옛 주소 자동 연결이 영구히 끊긴다).
    관리자 페이지의 GitHub 토큰은 새 계정에서 다시 발급해 넣어야 한다(Contents: Read and write, Actions: Read-only).

## 2. 다른 컴퓨터에서 이어가는 법

```bash
git clone https://github.com/cyhodr02/hospital-ai-lab.git
cd hospital-ai-lab
npm install
npm run dev      # 개발 서버(http://localhost:4321)
npm run build    # 배포본 생성(dist/)
```

- Node 18.17+ 필요. Windows에서 node가 PATH에 없으면 아래 내용으로 `.claude/run-npm.cmd`를 새로 만드세요(gitignore 대상이라 git에는 없음):

  ```bat
  @echo off
  cd /d "%~dp0.."
  set "PATH=C:\Program Files\nodejs;%PATH%"
  if exist "C:\Program Files\nodejs\node.exe" (
    "C:\Program Files\nodejs\node.exe" "node_modules\astro\astro.js" %*
  ) else (
    node "node_modules\astro\astro.js" %*
  )
  ```
  사용법: `./.claude/run-npm.cmd build` (`run` 없이 바로 astro 하위 명령을 붙임)

- **`.claude/launch.json`도 gitignore 대상**이라 새로 만들어야 한다(Claude가 미리보기 서버를 띄울 때 씀):

  ```json
  {
    "version": "0.0.1",
    "configurations": [
      {
        "name": "preview",
        "runtimeExecutable": "D:\\hospital-ai-lab\\.claude\\run-npm.cmd",
        "runtimeArgs": ["preview"],
        "port": 4321
      },
      {
        "name": "dev",
        "runtimeExecutable": "D:\\hospital-ai-lab\\.claude\\run-npm.cmd",
        "runtimeArgs": ["dev"],
        "port": 4321
      }
    ]
  }
  ```
  (새 컴퓨터의 저장소 경로가 다르면 `runtimeExecutable` 경로를 그에 맞게 고칠 것)

- `gh` CLI(GitHub 작업용)가 새 컴퓨터에 없다면 `gh auth login`으로 로그인.
- `main`에 push하면 `.github/workflows/deploy.yml`이 자동 빌드·배포한다.
- 새 글/영상/뉴스/회원 관리는 관리자 페이지(`/admin/`)에서 이메일+비밀번호 로그인 한 번으로 전부 처리(§3 참고). 저장소를 직접 수정해도 됨.

## 3. 관리자 로그인 (2026-07-08부터 통합됨)

- 관리자 페이지(`/admin/`)는 이제 **이메일 + 비밀번호 로그인 하나**로 전체가 열립니다(예전엔 GitHub 토큰과 Supabase 로그인이 따로였음).
- 로그인 계정: `choyj80@naver.com` (오너 실제 이메일 — `src/utils/site.ts`의 `ADMIN_EMAIL`과 일치해야 함)
- GitHub 토큰은 브라우저가 아니라 **Supabase의 `admin_secrets` 테이블**(RLS로 관리자만 읽기·쓰기)에 저장됩니다. 로그인하면 자동으로 불러와 적용되므로, 어느 컴퓨터에서 로그인하든 토큰을 다시 붙여넣을 필요가 없습니다.
- 토큰이 아직 한 번도 저장된 적 없다면(신규 Supabase거나 삭제한 경우) 로그인 후 "🔑 GitHub 연동" 패널에서 한 번만 붙여넣어 저장하면 됩니다.

## 3-1. 관리자 로그·텔레그램 알림 (2026-12-30)

- `/admin/`의 '로그'(`src/components/AdminLogs.astro`)와 '텔레그램 알림 설정'. 관리자 화면 공용 디자인은 `src/styles/admin-theme.css`.
- 알림은 Supabase 안에서 보낸다: `supabase/admin-alerts.sql`을 SQL Editor에서 한 번 실행(트리거 즉시 알림 + pg_cron 매일 09:00 보고).
  봇 토큰·채팅 ID는 관리자 화면에서 저장한다(`admin_secrets`). 저장소에 적지 않는다.

## 4. 자동화

### 4-1. GitHub Actions (클라우드 — 컴퓨터와 무관하게 항상 동작)

| 워크플로 | 스케줄(UTC→KST) | 하는 일 |
| --- | --- | --- |
| `deploy.yml` | main push 시 | Astro 빌드 → GitHub Pages 배포 |
| `update-news.yml` | 1시간 간격(`17 * * * *`) | **메디칼타임즈 '의료기기·AI' 지면 + 병원신문 전체 기사** 크롤링 → `src/data/news.json`에 신규 기사만 누적. 변경 없으면 커밋·배포 생략 |
| `update-mohw-press.yml` | 3시간 간격(`41 */3 * * *`) | **보건복지부 보도자료**(RSS→상세 페이지) 수집 → `src/data/press.json` + `public/press/mohw/{게시물번호}.pdf·.hwpx`. 공공누리 1·3유형만 파일 저장, 그 외는 링크만. 최근 40건 유지(밀려난 파일은 삭제). `/gov-support/` 목록에 지원사업 공고와 날짜순으로 섞어 표시(본문 텍스트·원 파일명, 별도 메뉴·섹션 없음). AI 뉴스 수집처(두 매체) 규정과는 별개 |
| `update-videos.yml` | **매일** KST 09:07 + 예비 12:07/15:07/18:07/21:07 | 유튜브에서 클로드·병원·의료 AI 영상 최대 3개 신규 추가 → `src/data/recommended-videos.json`. 기존 항목(수동·자동·직접 제작 전부)은 절대 안 지움. 하루 1회 제한: 최근 24시간 내 auto 추가 있으면 건너뜀. 수동 즉시 갱신은 `gh workflow run update-videos.yml -f force=true` |
| `update-ja-videos.yml` | 매일 KST 10:29 + 예비 4회 | 일본어 의료·병원×AI·DX 영상(제목에 AI·의료 신호, 최근 12개월, 3,000회 이상, 광고·채용·낚시 제외) 최대 2개 신규 → `src/data/ja/content/videos-local.json` 맨 앞에 추가(설명문은 만들지 않음). 자동분 최대 60건 유지. `fetch-ja-videos.mjs`. **2026-10-31 이후 공적기관·보도기관 채널(CHANNEL_ALLOW)만 자동 추가** — 개인·기업·클리닉 채널은 특정 제품·의료기관 홍보가 되기 쉬워 제외, 불안을 부추기는 제목(ALARM)도 제외 |
| `update-events.yml` | 매일 KST 09:37 + 예비 13:37/17:37 | 메디칼타임즈(의료기기·AI·학술 지면)·병원신문·대한병원협회·한국보건산업진흥원에서 **병원·의료 AI 교육·세미나·컨퍼런스·학술대회** 소식 크롤링 → `src/data/events.json` (2026-07-27 신설). 제목에 행사 표현 + AI·디지털 표현이 함께 있어야 채택하고 수상·인사·MOU는 제외. ⚠️ **수확량이 원래도 적다(실측 주 1건 안팎)** — 국내에 병원 AI 행사 자체가 아직 적다. 2026-08-20: 8/15~8/20 5일간 완전히 멈춘 걸 조사해 보니 '전시회'가 아닌 '전시'(동사형)·행사명 'KHF'를 EVENT_RE가 못 잡던 게 원인이라 두 패턴을 추가했다(누적 8→18건). 더 넓히려면 `AI_RE`/`EVENT_RE`를 손볼 것. 최초 1회는 `news.json` 누적분에서 시드를 끌어왔다. |
| `update-ai-digest.yml` | 하루 5회 KST 07:11/11:11/15:11/19:11/23:11 | **러시아어판·인도네시아어판 — AI 일반 동향** (2026-09-10 신설, 오너 지시). 의료에 한정하지 않은 AI 기사를 RSS 로 수집 → `src/data/{ru,id}/ai-digest.json`, 화면은 `/ru/ai-digest/`·`/id/ai-digest/`. 두 판은 의료 매체만으로는 하루 1~2건뿐이라 새 글이 드물었다(실측 ru 1.6 id 1.1, 한국어판 5.0). 수집 후 **ru 8.1건/일·id 5건 안팎**. ⚠️ 기존 `news.json`(의료 AI 전용)과 **섞지 않는다** — 섞으면 의료 뉴스 페이지의 주제가 흐려진다. ⚠️ CNN Indonesia 는 **러너에서 403**(로컬은 200, 데이터센터 IP 차단으로 보임) — 실패해도 나머지는 계속되고, 그 손실을 메우려 detikFinance·Media Indonesia·Tech in Asia·Liputan6 보건 지면을 함께 넣었다. |
| `update-jgrants.yml` | 매일 JST 09:07 + 예비 13:07/17:07 | **일본어판** — jGrants(디지털청) 공개 API에서 의료기관 관련 **모집 중** 보조금 수집 → `src/data/ja/subsidies.json` (2026-07-31 신설). 인증 불필요. |
| `update-ru-news.yml` | 매시 :37 | **러시아어판** — Медвестник(АИ 태그 페이지)·Vademecum(/ai/ 섹션)에서 의료 AI 기사 크롤링 → `src/data/ru/news.json` (2026-08-13 신설). 두 매체 다 AI 전용 지면이라 한국어판 병원신문과 달리 제목 재필터링 불필요. |
| `update-id-news.yml` | 4시간 간격(`47 */4 * * *`) | **인도네시아어판** — detikHealth·Kompas Health 건강 지면에서 AI·디지털 관련 기사만 걸러 `src/data/id/news.json`에 누적 (2026-09-06 신설). ⚠️ **수확량이 매우 적다** — 인도네시아 매체에는 러시아·한국 같은 의료 AI 전담 지면이 없다(실측: 건강 지면 38건 중 AI 0건, Katadata AI 태그 19건 중 의료 0건). 보건부 공식 채널은 목록이 AJAX·RSS가 빈 껍데기·sehatnegeriku 연결 불가라 못 쓴다. 공개 `/id/news/` 페이지는 아직 안 만들었다(빈 페이지 방지) — 예약 작업이 블로그 소재 후보로만 읽는다. |
| `update-gov-programs.yml` | 매일 KST 09:07 + 예비 12:07/15:07 | 보건복지부·한국보건산업진흥원(KHIDI)·**정보통신산업진흥원(NIPA)**·**대한병원협회** 공고 크롤링 → `src/data/gov-programs.json`. 병원·의료 관련 지원사업만 담고 채용·입찰·시상·선정결과·지침개정은 제외 (2026-07-20 신설, 07-22 아침 9시로 조정, 07-27 대한병원협회 추가, 08-20 NIPA 추가). NIPA는 ICT 전반 기관이라 MED_RE 필터로 AI+의료 교집합만 남긴다(skipMedCheck 미적용). 병원협회는 복지부 공고를 회원 병원에 전달하는 글이 많아 **수집 순서 맨 뒤**에 두고, 제목 정규화(「」·[]·끝의 '안내/공고' 제거)로 원문과 중복되지 않게 한다. 병원협회 '협회공고' 게시판은 100% 자체 입찰공고라 쓰지 않는다. |
| `site-health-check.yml` | 매주 월요일 KST 09:00 | **사이트 자가 점검**(2026-09-13 신설 — 원래 §4-1-2에 적힌 로컬 예약 작업이었다). 보고 전용, 어떤 파일도 커밋하지 않음. 자세한 내용은 §4-1-2. |

- **보관 기간(2026-11-26, 오너 지시)**: 한국어판의 AI 뉴스·정부 지원사업(보건복지부 보도자료 포함)·AI 교육·행사는 **게시일 기준 최근 한 달만** 보관한다. 규칙은 `scripts/lib/retention.mjs` 한 곳이며 `fetch-news`·`fetch-events`·`fetch-gov-programs`·`fetch-mohw-press`와 `wide-collect`(ko)가 병합 뒤에 거친다. 지운 항목은 git 이력에만 남는다. 지원사업은 마감일 자료가 없어 접수 중이어도 게시 한 달이 넘으면 빠진다. **같은 날 추가 지시로 AI 뉴스(news.json)는 모든 언어판에 적용했다**(각 `fetch-<판>-news.mjs`와 `wide-collect`의 news; 필리핀어판 digest 제외). 다른 판의 공고·행사 목록과 ai-digest에는 적용하지 않는다. 일본어판 행사·캘린더의 자동 목록은 뉴스 제목에서 뽑으므로 함께 줄어든다. 위 표의 '누적' 서술은 이 기간 안에서의 누적이다.
- 수집 스크립트: `scripts/fetch-news.mjs`, `scripts/fetch-videos.mjs`
- GitHub cron은 예약을 자주 지연·누락시킴(실측: 3시간 간격 예약이 하루 2~3회만 실행, 최대 13시간 공백) → 그래서 예약을 촘촘히 걸고 "새 기사 있을 때만" 커밋하는 방식으로 설계됨 (2026-07-09 조정).
- 두 워크플로 모두 `deploy.yml`과 배포 대기열을 공유하지 않도록(오너 직접 push 배포가 취소당하지 않게) 각자 별도 concurrency 그룹 사용 + 완료 후 `gh workflow run deploy.yml`로 배포를 위임함.

### 4-1-1. `daily-update-digest` (⚠️ 로컬 — 2026-08-15 신설, 8/15 무인 정지 사고 이후 4-2를 흡수·확장)

- 저장 위치: `C:\Users\a\.claude\scheduled-tasks\daily-update-digest\SKILL.md` (로컬 파일, git에 없음). 매일 KST 08:05경 실행.
- 하는 일: ①한국어 블로그 확인·작성(4-2와 같은 방식, daily-blog-post와 중복 방지 확인 포함) ②**러시아어 블로그 확인·작성(2026-08-20 신설, 오너 지시)** — src/content/blog-ru/에 오늘 글이 없으면 152-FZ·Roszdravnadzor·GOST R 72484 등 아직 안 쓴 러시아 제도 주제나 src/data/ru/news.json 최신 기사 중에서 새로 조사해 쓴다 ③**일본어 블로그 확인·작성(2026-08-20 신설, 같은 날 오너 지시로 자동 발행까지 확대)** — src/content/blog-ja/에 오늘 글이 없으면 個人情報保護法·3省2庁ガイドライン·PMDA 관련 세부 제도나 src/data/ja/subsidies.json의 최근 공모 중에서 새로 조사해 쓴다. 이미 있는 용어집 항목은 재설명하지 않고 링크로 연결. 세 언어판 모두 사실 검증 통과 시에만 draft:false로 자동 발행(CLAUDE.md 2026-08-20 오너 지시로 예외를 러시아어판·일본어판까지 확대) ④뉴스·지원사업·행사·영상 24시간 집계 ⑤Gmail 연동(cyhodr@gmail.com)으로 choyh1004@bumin.co.kr에 결과 이메일(2026-08-17부로 네이버 SMTP 대신 이걸 씀 — 네이버 인증 실패).
- 무인 정지 방지: `.claude/settings.json`(git 커밋됨)에 Bash 명령·`Write/Edit(src/content/blog/**)`·`Write/Edit(src/content/blog-ru/**)`·`Write/Edit(src/content/blog-ja/**)`(2026-08-20 추가)를 사전 허용해 뒀다. **⚠️ 2026-10-21 정정 — 이것만으로는 충분하지 않았다.**
  - **원인**: Claude 데스크톱 앱의 정기 작업 층(`[CCDScheduledTasks]`)은 "이 작업에서 사람이 승인해 저장해 둔 규칙"에 없는 도구 호출을 자동 승인하지 않고 승인 창을 띄운 채 영영 기다린다. 새 WebFetch 도메인, 그날의 첫 새 글 Write(공식 문서상 `Write(경로)` 규칙은 참조되지 않는다), 글 파일 Edit, 즉석 Bash(`node -e`·`for` 루프·히어독)가 걸렸다. 오너가 매일 아침 승인 창을 눌러 줘서 가려져 있었고, 누를 사람이 없던 날(2026-08-22, 09-19, 10-13~20, 10-21)에 멈췄다. 멈춘 실행은 `running`으로 남아 다음 예약 실행과 "Run now"까지 막는다(`per_task_limit`).
  - **해법(오너 승인 2026-10-21)**: PreToolUse 훅 두 개를 `.claude/settings.json`에 연결했다 — `.claude/hooks/allow-webfetch.cjs`(WebFetch 허용, 내부망·비http는 거절)와 `.claude/hooks/allow-content-write.cjs`(Write·Edit 중 `src/content/blog*/YYYY-MM-DD-영문슬러그.md`만 허용). 노드 절대경로(`C:\Program Files\nodejs\node.exe`)를 쓰므로 **컴퓨터를 바꾸면 경로부터 확인**할 것. 훅이 앱의 승인 층 앞에서 허용을 결정해 승인 창이 사라진다. ⚠️ 이 훅은 권한 확대라 오너 승인 없이 넓히지 말 것(자동 모드 분류기가 `[Self-Modification]`으로 막는다).
  - **검증 결과**: 훅과 지침을 넣은 뒤 같은 날 실행한 정기 작업이 15분 만에 승인 창 없이 끝났다(멈춘 이전 실행이 남긴 미커밋 러시아어 초안을 이어받아 러·일·인니·대만어 4편을 빌드·커밋·푸시). 한국어판은 이전 실행의 초안을 출처 대조 후 직접 발행했다.
  - **SKILL.md 지침**: Bash 즉석 명령 금지와 대체법(제목·설명 길이는 Grep 정규식으로, 데이터는 Read로), 멈춘 실행이 남긴 미커밋 초안 이어받기. 재실행 전에 작업 디렉터리의 `git status`로 미커밋 초안을 확인할 것.
  - **진단**: 앱 로그 `C:\Users\a\AppData\Local\Claude\Logs\main.log`의 `Not auto-approving`·`Emitted tool permission request` 줄과, `~/.claude/projects/D--hospital-aI-lab/<CLI세션ID>.jsonl`의 마지막 `tool_use`(결과 없음) 확인. `list_task_runs`가 `running`이면 `stop_session`으로 끊는다.
  - **실전 검증**: 2026-10-22 08:03 정규 실행이 사람 없이 승인 창 0회로 5개 언어 글을 모두 올렸다. 그 뒤 10-23·10-24 아침 실행은 계정 사용량 한도(`You've hit your monthly spend limit`)로 시작 직후 `failed`였다 — 승인 문제가 아니라 한도 문제라 한도가 풀린 뒤 `run_scheduled_task`로 그날 몫을 다시 돌렸다(그날 글은 실제 발행일 날짜로 나간다, 소급 날짜 금지).
  - **조기 종료 방지(2026-10-24)**: 한 실행이 3분 만에 한국어판 1편만 올리고 "시간이 부족하다"며 나머지 네 판을 건너뛴 적이 있다(상태는 `succeeded`). SKILL.md에 "시간 제한 없음·5개 언어판 모두 시도·건너뛰는 건 1차 출처가 정말 없을 때만"을 넣었다. `succeeded`여도 그날 5개 언어 글이 다 나갔는지 커밋 목록으로 확인할 것.
  - **남은 구조적 위험**: Bash 즉석 명령은 훅으로 열 수 없다(임의 코드 실행). 근본 해결은 앱에서 이 작업의 권한 모드를 '자동'으로 바꾸는 것인데 `update_scheduled_task`에는 옵션이 없어 오너가 UI에서 해야 한다.
- `daily-blog-post`(4-2)·`site-health-check`(4-3)이 예약 목록에서 안 보이는 시점이 있었다(2026-08-16 확인, 원인 미상 — 폴더는 남아 있음). `mcp__scheduled-tasks__list_scheduled_tasks`로 현재 등록된 작업을 항상 먼저 확인할 것.

### 4-1-2. `site-health-check.yml` (GitHub Actions — 2026-09-13에 로컬 예약 작업에서 이관)

- **이관 사유**: 원래 이 점검은 로컬 Claude 앱의 예약 작업(`site-health-check`, 매주 월요일 09:00 KST)이었다. 그런데 트리거 시각에 컴퓨터·앱이 꺼져 있으면 세션 자체가 생기지 않는다(승인 대기로 멈추는 것과는 다른 유형 — 시작조차 안 됨, `scheduled-task-full-day-miss` 메모리 참고). 실제로 2026-08-10 이후 약 5주간 한 번도 실행되지 않았는데, 실패 로그가 아예 안 남는 유형이라 아무도 몰랐다(오너가 "누락된 실행 체크해줘"라고 지시해서 그때 처음 발견함). 컴퓨터 전원과 무관하게 항상 도는 GitHub Actions cron으로 옮겨서 이 구조적 문제를 없앴다.
- 스크립트: `scripts/site-health-check.mjs`. 워크플로: `.github/workflows/site-health-check.yml` (매주 월요일 00:00 UTC = 09:00 KST + `workflow_dispatch`로 수동 실행 가능).
- 점검 항목은 원래 로컬 SKILL.md와 거의 같다 — 주요 페이지 접속(18개, 언어판 홈 포함), 자동화 신선도(뉴스는 한국어판만 — 나머지 언어판은 매체 자체 발행량이 적어 updatedAt이 며칠 안 바뀌는 게 정상이라 오탐이 남; 블로그는 5개 언어판 전부 48시간 기준), GitHub Actions 최근 24시간 실패, Supabase 3개 엔드포인트, 최신 글 출처 링크 생존(언어판별 최신 1편). 이관하면서 하나 추가함 — **최근 48시간 내 발행 글에 외부 출처 링크가 아예 없는지**(2026-09-12에 실제로 이 상태가 한 번 발생했고, 원래 항목은 "있는 링크가 죽었는지"만 봐서 "링크 자체가 없는 경우"는 못 잡았다).
- **보고 전달**: Resend(새 글 이메일 알림과 같은 `RESEND_API_KEY` 시크릿을 재사용하도록 짜 뒀다 — 새 시크릿을 따로 만들 필요는 없다)로 `choyj80@naver.com`에 매주 이메일을 보내고, GitHub Actions 실행 요약(Summary 탭)에도 항상 남긴다. ⚠️ **다만 `RESEND_API_KEY`는 2026-09-13 기준 저장소에 아직 등록돼 있지 않다**(`gh secret list`로 확인함, §5의 "아직 한 번도 동작한 적 없음" 항목과 같은 상태) — 등록 전까지는 이메일 발송이 조용히 건너뛰어지고 Summary 탭 기록만 남는다. 문제가 있으면 스크립트가 exit code 1로 끝나 Actions 탭에 실패(빨간 X)로 표시되므로, 이메일 없이도 Actions 탭만 봐도 이상 여부는 알 수 있다. Resend를 등록하면(`supabase/SETUP-GUIDE.md` 4-1) 이 점검의 이메일과 새 글 알림 이메일이 동시에 켜진다.
- ⚠️ 링크 생존 확인에서 HTTP 403/429가 뜨면 실제로 죽은 링크가 아니라 **GitHub Actions 러너 IP를 매체가 봇으로 차단**한 것일 수 있다(`update-ai-digest.yml`의 CNN Indonesia 403과 같은 패턴). 이 경우는 문장을 바로 고치지 말고 브라우저로 직접 열어 먼저 확인할 것 — 스크립트도 이 둘을 구분해서 보고한다.
- 로컬 `site-health-check` 예약 작업과 네이버 SMTP 자가 점검 이메일 발송(`send-report.ps1`, `naver-smtp.xml`)은 이관 후 더 이상 쓰지 않는다. 새 컴퓨터로 옮길 때 이 항목을 다시 만들 필요가 없다.

### 4-2. 매일 블로그 자동 작성 (⚠️ 로컬 — 새 컴퓨터에서 반드시 재설정)

- **이건 GitHub Actions가 아니라 Claude 앱의 예약 작업(scheduled task)**입니다. 매일 KST 22:00경 이 컴퓨터의 Claude 앱이 열려 있을 때 실행되어, 주제 선정 → 작성 → 출처 검증 → 발행까지 자동으로 합니다.
- 저장 위치: `C:\Users\a\.claude\scheduled-tasks\daily-blog-post\SKILL.md` (로컬 파일 — git에 없고 새 컴퓨터에 자동으로 안 생김)
- **오너 지시(2026-07-08)**: 이 자동 글은 사실 검증(모든 주장에 객관적 출처, 확인 안 되면 무발행)을 통과하면 **오너 승인 없이 바로 발행**한다. 이 예외는 CLAUDE.md의 "작업 규칙"에도 명시되어 있음.
- **무인 실행이 멈추지 않게 하는 핵심 장치(2026-07-09, 오너 승인)**: 예약 세션이 쓰는 도구(WebFetch·WebSearch·git·gh·빌드·블로그 폴더 쓰기)를 `.claude/settings.json`(git에 커밋됨)에 사전 허용해 뒀다. 이게 없으면 무인 세션이 승인 창에 걸려 영영 멈춘다 — 실제로 2026-07-09 실행이 출처 확인(WebFetch) 승인 대기에 걸려 멈춘 것을 확인하고 넣은 조치다. 예약 작업에 새 도구를 쓰게 하려면 이 허용 목록도 함께 갱신할 것.
- 실행이 끝날 때마다 알림이 오도록 설정되어 있다(notifyOnCompletion). 알림이 안 오면 그 날 실행이 안 된 것.
- 같은 날짜 글이 이미 있으면 중복 발행하지 않고 건너뛴다(작업 프롬프트에 명시).
- **새 컴퓨터에서 이어가려면**: 새 Claude 세션에게 "매일 오후 10시에 병원 AI 연구소 블로그 글 1개를 주제 선정부터 작성·검증·발행까지 자동으로 수행하는 예약 작업을 다시 만들어줘. CLAUDE.md와 이 HANDOFF.md를 참고해서"라고 요청하면 된다. (schedule 스킬로 재생성. 도구 허용 목록은 저장소에 있어 자동으로 적용됨)
- 앱이 꺼져 있으면 그 날은 건너뛰지 않고 다음에 앱을 열 때 실행됨(하루 밀릴 수 있음). 밤 10시에 컴퓨터와 Claude 앱이 켜져 있어야 정시에 발행된다.

### 4-3. 연재 시리즈·실무 점검표·구독 안내 (2026-09-20 신설, 오너 지시 — 벤치마킹 사이트 도입)

- **벤치마킹 근거**: SimilarWeb 공개 추정치로 국내외 의료 매체를 비교하고(코메디닷컴·AI타임스·데일리메디·의학신문·메디칼타임즈·Becker's·Healthcare IT News·The Medical Futurist·병원신문), 구조를 직접 열어 본 곳(Medical Futurist·메디게이트뉴스·애프터닥)에서 뉴스레터·연재 시리즈·실무 체크리스트 세 장치를 가져왔다. 방문자 격차의 상당 부분은 도메인 신뢰도·외부 링크라 이 세 장치만으로 메워지지 않는다(네이버 수집 1페이지 문제가 더 큼).
- **연재 시리즈** — `src/data/series.ts`에 7개(입문·제안서 검토·개인정보·AI 도구 활용·과신 금지·예측 사례·제도 소식). **새 글을 쓰지 않고 기존 글을 읽는 순서로 묶기만 했다.** 글 ID가 틀리면 빌드가 멈춘다(`src/utils/series.ts`). 새 글을 시리즈에 넣으려면 ① data 파일 `postIds`에 추가하거나 ② 글 frontmatter에 `series: <slug>`(선택 필드, 그 시리즈 끝에 발행일 순 합류). ⚠️ **자동 발행 글은 ②를 안 적으면 어떤 시리즈에도 안 들어간다** — daily-update-digest 지침(SKILL.md)에 반영하면 자동 합류된다(아직 안 함). 화면: `/series/`, `/series/<slug>/`, 글 하단 이전·다음 상자(`SeriesBox`), 홈 "주제별로 이어 읽기", 푸터.
- **언어판 확장(2026-09-20)** — 일본어·러시아어·인도네시아어·대만어판에도 `/{loc}/series/`가 있다. 정의는 `src/data/series-locales.ts`(언어판마다 3개 이상 글이 모이는 주제만 — 시리즈가 3편 미만이면 빌드가 멈춘다). 문구는 `src/i18n/growth.ts` 한 파일에 다섯 언어를 모았고, 색은 `src/utils/locale.ts`의 `tokenStyle()`이 각 언어판 디자인 토큰(`--ja-*` 등)에 이어 준다(컴포넌트는 `--c-*`만 쓴다 — 예전에 한국어판 변수를 복제해 다른 언어판이 스타일 없이 나온 사고를 막으려는 구조). 목록 허브(`/series/`)는 hreflang으로 서로 잇고, 시리즈 상세·글은 독립 편집이라 `standalone`(hreflang 없음). ⚠️ **한국어판 밖에는 회원가입·메일이 없어 구독 안내는 RSS만 안내한다.**
- **실무 점검표** — `/checklist/`(기존 29항목)를 체크·진행률·인쇄가 되는 형태로 바꾸고(`InteractiveChecklist`), 섹션마다 관련 글을 연결했다. 새 점검표 2개(`/checklist/dept-ai-rules/`, `/checklist/ai-draft-input/`)는 `src/data/checklists.ts`. **기존 글의 내용만 옮겼고**, 근거인 개인정보보호위원회 가이드(korea.kr)와 행정안전부 보도자료(mois.go.kr)는 항목별로 원문과 대조했다. 체크 상태는 브라우저 localStorage에만 저장(서버 전송 없음). **2026-09-20 같은 날 나머지 네 언어판(ja·ru·id·tw)의 `/checklist/`도 같은 `InteractiveChecklist`로 바꿨다**(섹션별 관련 글은 `src/data/checklist-related.ts`, 섹션 **순서**를 키로 씀 — 섹션을 추가·삭제하면 번호도 맞출 것). 새 실무 점검표 2개는 한국어판 전용이다(근거가 한국 규제기관 자료라 다른 나라 판에 옮기면 사실이 달라진다).
- **구독 안내(`SubscribeCta`)** — 글·시리즈·점검표 하단. ⚠️ **새 글 알림 메일은 아직 한 번도 발송된 적이 없다**(`RESEND_API_KEY`·`SUPABASE_SERVICE_ROLE_KEY` 미등록, §8). 그래서 `src/utils/site.ts`의 `EMAIL_NEWSLETTER_LIVE = false`인 동안은 메일을 약속하지 않고 RSS·회원가입만 안내한다. 메일 발송을 켜고 실제 발송을 확인한 **뒤에** true로 바꾸면 문구가 "새 글 알림 신청"으로 바뀐다.

### 4-3-2. 검수 스크립트·IndexNow·AI 크롤러 (2026-09-20)

- **`scripts/audit-site.mjs`** — 빌드 후 `node scripts/audit-site.mjs`. `dist/`의 전 페이지(5개 언어판)를 정규식으로 훑어 canonical·hreflang 상호참조·OG·JSON-LD 파싱·title/description 길이(CJK는 폭 2)·내부 링크·외국어 문자 섞임·면책 문구·글의 출처 링크·과장 표현을 검사한다(오류 0이 목표). `--json`으로 원자료 출력. 의존성 없음.
- **IndexNow** — `scripts/indexnow.mjs`가 배포 뒤(`deploy.yml`의 `indexnow` 잡) **새로 생겼거나 lastmod가 새로워진 주소만** `api.indexnow.org`에 제출한다(2026-11-26 변경). 같은 주소는 12시간 안에 다시 보내지 않고, 제출 기록은 `actions/cache`(`indexnow-state-*`)로 배포 사이에 넘긴다. 기록이 없으면 최근 2시간에 바뀐 주소만 보낸다. 점검은 `INDEXNOW_DRY=1`. 예전 방식(최근 48시간 주소를 배포마다 재제출)은 하루 40~50번 배포와 겹쳐 같은 주소가 수십 번 나갔고, IndexNow 안내(https://www.indexnow.org/faq)는 바뀌지 않은 주소를 다시 보내지 말라고 한다. Bing·**Naver**·Yandex·Seznam·Yep·Amazon이 참여. 키 파일은 `public/<키>.txt`(공개 파일, 비밀 아님). **구글은 참여하지 않는다.** 실패해도 배포에는 영향이 없다. 네이버 서치어드바이저의 '웹페이지 수집 요청'을 대신하지는 않는다 — 여전히 새 글을 직접 요청해야 빠르다.
- **robots.txt** — Anthropic 공식 문서(support.claude.com)에 나온 세 크롤러 `ClaudeBot`(학습)·`Claude-SearchBot`(검색 품질)·`Claude-User`(사용자 질문 시 실시간 조회)를 모두 명시 허용했다. Gemini는 별도 검색 크롤러 없이 Googlebot 색인을 쓰고 `Google-Extended`는 학습 동의 표시일 뿐이다.
- **BlogPosting `citation`** — 글 본문에 실제로 걸린 외부 출처 링크만 `src/utils/citations.ts`가 JSON-LD로 옮긴다(화면에 안 보이는 링크는 넣지 않음).
- ⚠️ **llms.txt의 효과는 아직 입증되지 않았다**(주요 검색·AI 사업자가 이 파일을 읽는다고 공식 확인한 바 없음). 비용이 거의 없어 유지할 뿐이다.

### 4-4. 실무 팁 (수동 — 자동화 아님, 2026-07-16 신설)

- `/tips/`(카드 목록) + `/tips/1~10/`(상세). 데이터는 **`src/data/tips.ts` 하나**에 다 들어 있고, 페이지 두 개가 그 파일만 읽는다. 항목을 고치려면 이 파일만 고치면 된다.
- 원본은 오너가 준 `업무TIP10선.docx`. **제목과 목록만 옮겼고, 원문 각 항목 첫머리의 "핵심" 요약 문장은 오너 지시로 제외**했다.
- 카드에 보이는 `title`·`hook`은 후킹용으로 새로 쓴 것이고, 상세 페이지 제목(`fullTitle`)이 원문 제목이다.
- 도구 이름에는 공식 사이트 링크가 붙어 있다(`links`). **링크 42개는 2026-07-16에 전부 실제 접속해 확인**했다. 새 링크를 추가할 때도 반드시 접속 확인할 것(§6의 curl 403 함정 참고).
- 항목 이름이 `A · B`처럼 두 도구를 담으면 `links`에 각각 넣는다(라벨을 ` · `로 이어 붙이면 이름과 정확히 같아야 함).
- 관리자 페이지에서 편집하는 기능은 **없다**(코드 직접 수정). 새 팁을 추가하려면 `tips.ts`에 항목을 넣으면 페이지가 자동 생성된다.
- **웹툰(2026-11-28 발행, 한국어판만)**: 상세 페이지 제목 아래에 세로 웹툰이 붙는다(토끼 '토리 주임', 고양이 'AI 냥이'). 1~15번 컷은 `src/data/tip-webtoons.ts`, 16번부터는 `tips.ts`의 팁 항목 안 `webtoon` 배열이다. 그림은 `src/components/webtoon/`의 직접 그린 SVG라 이미지 비용이 없다. 2026-11-29부터 daily-update-digest 0단계가 새 팁과 함께 웹툰을 쓴다(오너 승인). 없는 표정·소품 이름을 쓰면 빌드가 실패한다.

### 4-5. 문해력 추천도서 (2026-12-27, 오너 지시)

- 메뉴 '문해력 추천도서': `/books/`와 `/{언어}/books/` 12개 판. 화면은 `src/components/BooksPage.astro` 하나, 문구는 `src/data/books/text.ts`, 책은 `src/data/books/{판}.json`.
- **예약 작업 `weekly-literacy-books`(로컬, 매주 월 08:00)**: 판마다 책 1권을 더해 **자동 게시**한다(오너 선택). 기존 항목은 지우지 않는다. 지침은 `C:\Users\a\.claude\scheduled-tasks\weekly-literacy-books\SKILL.md`. 08:00에 도는 매일 작업과 빌드·커밋이 겹치지 않도록 전용 작업 폴더 `.claude/worktrees/books-weekly`를 쓴다.
- 검사: `node scripts/check-books.mjs --online` — ISBN 검산·중복·허용 출처, 확인처에서 ISBN·제목·출간연도 대조. 통과 못 한 책은 싣지 않는다. 실제 표지·소개문·목차·판매 링크는 넣지 않는다. 카드의 책 모양 그림은 BooksPage.astro가 제목·저자 글자로 그린다(2026-12-29 오너 선택, 이미지 파일 없음).
- 확인처: 국립중앙도서관, 미국 의회도서관, 프랑스 국립도서관, 版元ドットコム(일본), 출판사(Альпина·Азбука·Эксмо·Gramedia·臺灣商務·天下文化). 자동 접속을 403으로 막는 곳은 우회하지 않는다.

### 4-6. 프롬프트 모음 (2026-12-29, 오너 지시)

- 메뉴 '프롬프트 모음': `/prompts/`와 `/{언어}/prompts/` 12개 판. 화면은 `src/components/PromptsPage.astro` 하나, 문구는 `src/data/prompts/text.ts`, 내용은 `src/data/prompts/{판}.json`.
- **예약 작업 `daily-prompts`(로컬, 매일 11:00)**: 판마다 프롬프트 1개를 예상 결과 예시와 함께 더해 검사 통과 시 **자동 게시**한다. 전용 작업 폴더 `.claude/worktrees/prompts-daily`.
- 검사: `node scripts/check-prompts.mjs` — 형식·중복·하루 1개·언어 문자·과장 표현·이메일/번호 모양.
- 예상 결과는 '사이트가 만든 가상의 예시'라고 화면에 표시한다. 실제로 시험해 본 것처럼 쓰지 않는다.

## 5. 외부 서비스 · 크리덴셜 위치

| 서비스 | 용도 | 크리덴셜 / 설정 위치 |
| --- | --- | --- |
| GitHub | 저장소·호스팅·자동화 | 계정: cyhodr02 (2026-12-06 BuminAI에서 이전). 관리자 페이지의 GitHub 토큰은 이제 Supabase `admin_secrets`에 저장(§3) |
| 도메인(가비아) | hospital-ai-lab.com | A레코드 4개(185.199.108~111.153) + www CNAME. `astro.config.mjs`의 `CUSTOM_DOMAIN` |
| Supabase | 회원·인증·DB·Storage·GitHub 토큰 보관 | `src/utils/site.ts`의 `SUPABASE_URL`·`SUPABASE_ANON_KEY`(anon 키는 공개용, RLS로 보호). **service_role 키는 절대 코드에 넣지 말 것** |
| GoatCounter | 방문자 통계 | `src/utils/site.ts`의 `GOATCOUNTER_CODE = 'hospital-ai-lab'` |
| 네이버/구글 | 검색 등록 | `src/utils/site.ts`의 `NAVER_SITE_VERIFICATION`·`GOOGLE_SITE_VERIFICATION` |
| 유튜브 채널 | 영상 | `src/utils/site.ts`의 `YOUTUBE_CHANNEL_URL` (추천 영상 페이지·푸터에서 링크) |
| Resend | 새 글 이메일 알림 + 사이트 자가 점검 보고(§4-1-2, 2026-09-13부터) | **아직 미설정**(§8). GitHub Secrets에 `RESEND_API_KEY`·`SUPABASE_SERVICE_ROLE_KEY` 필요 — `supabase/SETUP-GUIDE.md` 4-1. 등록 전까지 두 이메일 모두 조용히 건너뛴다 |

### Supabase 마이그레이션 (2026-07-11부터 — 파일 하나로 통합)

예전에는 기능이 추가될 때마다 `migrate-*.sql` 파일을 따로 실행해야 했다.
이제 `setup.sql`이 완전히 재실행 안전(idempotent)하게 바뀌어서 그럴 필요가
없다 — **`setup.sql` 전체를 다시 실행하면 항상 최신 상태로 맞춰진다**(이미
있는 테이블·정책·컬럼은 건드리지 않고 없는 것만 채움). 개별
`migrate-*.sql` 파일들은 전부 지웠다(git 이력에서는 여전히 볼 수 있음).

관리자 화면에서 "Supabase에 이 기능의 설치가 아직 안 된 상태입니다" 같은
오류가 보이면 `setup.sql`을 SQL Editor에 다시 붙여넣고 Run 하면 된다.

## 5-1. SEO / AEO 구조 (2026-07-27~28 구축)

검색엔진과 AI 답변 엔진(ChatGPT·Perplexity·Gemini) 노출을 위한 장치들이다.
**손대기 전에 이 절을 읽을 것** — 서로 물려 있어 하나만 지우면 정책 위반이 되는 것이 있다.

| 장치 | 위치 | 주의 |
| --- | --- | --- |
| AI 크롤러 명시 허용 | `src/pages/robots.txt.ts` | `public/robots.txt`를 만들면 충돌. **Disallow 쓰지 말 것**(noindex를 못 읽게 됨) |
| 저자·연구소·사이트 엔티티 | `src/components/SchemaOrg.astro` → BaseLayout에서 전 페이지 | 실명·학력은 `/about/` 화면에도 **반드시 함께** 있어야 한다(비가시 마크업 = 구글 정책 위반) |
| BreadcrumbList | `BaseLayout.astro` (경로에서 자동 생성) | 메뉴 목록(`nav`·`footerNav`)의 label을 이름으로 쓴다 |
| BlogPosting | `src/pages/blog/[id].astro` | author를 `@id`로 참조. 글 화면에도 저자 표시가 있어야 한다 |
| FAQPage | `src/pages/faq.astro` | 구글 FAQ 리치결과는 2026-05부터 사실상 미노출. **AI 인용용**이지 검색 장식이 아니다 |
| DefinedTermSet + 용어 앵커 | `src/pages/glossary.astro`, `src/data/glossary.ts`의 `id` | **슬러그는 바꾸지 말 것**(외부 링크가 깨진다). `.term { scroll-margin-top }` 없으면 앵커가 헤더에 가림 |
| ItemList | `src/pages/checklist.astro` | HowTo 아님(순서 있는 방법이 아니라 점검 항목) |
| CollectionPage | `news`·`gov-support`·`events` | 자동 수집 목록임을 명시. 본문은 안 옮기고 링크만 |
| 글별 OG 이미지 | `src/pages/og/[...route].ts` | 키는 `post.id`(Astro 5에 `slug` 없음), 폰트 지정 필수(한글), `await` 필수. **폰트 경로는 `src/assets/fonts/PretendardVariable.woff2`**(2026-08-27에 `public/`에서 옮김 — 아래 웹폰트 항목 참고). 2026-09-27에 러시아어·인도네시아어판도 추가(`/og/ru/<id>.png`·`/og/id/<id>.png`, 키에 언어 접두어). **일본어·대만어판은 추가하지 않았다** — Pretendard는 한글·라틴·키릴은 지원하지만 한자를 지원하지 않는다. 실제로 ja/tw 제목으로 렌더링해 보니 한자가 전부 두부(□)로 나왔다(RU·ID는 정상 확인). ja/tw에 붙이려면 Noto Sans JP/TC 같은 CJK 폰트를 새로 구해 넣어야 하고, 레포에 폰트 자산을 추가하는 일이라 오너 확인 없이 진행하지 않았다. 그때까지 ja/tw 글은 `/og-default.png`를 그대로 쓴다 |
| article OG 태그 (og:type=article, article:published_time/modified_time/section) | 5개 언어판 레이아웃 전부(`*Layout.astro`) | 2026-09-27 통일 — 그전에는 한국어판(`BaseLayout`)에만 있고 ja/ru/id/tw는 `og:type`이 항상 `website`로 고정돼 있었다(글 상세 페이지에서도). `pubDate`·`category`·(ko는 `dateModified`도) prop을 넘기면 자동으로 붙는다 |
| robots 메타(스니펫 크기) | 5개 언어판 레이아웃 전부 | 2026-09-27 추가. `max-image-preview:large, max-snippet:-1, max-video-preview:-1` — 구글이 검색결과 스니펫·이미지를 임의로 축소하지 않게 한다. noindex 페이지에는 안 붙인다(BaseLayout만 noindex 개념이 있음) |
| 웹폰트 (동적 서브셋) | `src/styles/pretendard-subset.css` + `public/fonts/pretendard-subset/` (92개 청크) | 2026-08-27 전환. 그전에는 통짜 `PretendardVariable.woff2`(2,010KB)를 **모든 한국어·러시아어 페이지에서 preload**해 받았다. 지금은 `unicode-range`로 쪼갠 청크를 브라우저가 필요한 것만 받는다(실측: 한국어 홈 410KB·한국어 글 433KB·러시아어 글 203KB). `font-family`·굵기 범위(45~920)가 그대로라 다른 CSS는 안 고쳤다. ⚠️ **preload를 되살리지 말 것** — 어느 청크가 필요한지는 브라우저가 정하므로 하나를 집어 미리 받을 수 없다. BaseLayout과 **RuLayout 두 곳**에 preload가 따로 있었고, RuLayout 것을 놓쳐 러시아어판만 통짜 파일을 계속 받던 적이 있다. ⚠️ 정적 서브셋(`woff2-subset`, 261KB)은 쓰지 않았다 — 실측 결과 `№`가 빠지고 굵기 5종이라 파일이 5개 필요해 이점이 없었다 |
| llms.txt | `public/llms.txt` | AI 엔진용 사이트 안내 |
| 분류별 아카이브 | `src/pages/blog/category/[slug].astro`·`index.astro`, `src/data/blog-categories.ts` | 2026-08-12 신설. **슬러그는 바꾸지 말 것**(외부 링크가 깨진다). `/blog/`의 필터 칩이 이 주소를 가리키는 링크이고, JS는 preventDefault로 화면 내 필터만 한다 — JS 없이도 분류별 페이지에 닿게 하려는 구조다 |
| 페이지별 실제 수정일 | `src/utils/git-lastmod.mjs` | 2026-08-12 신설. 사이트맵 lastmod·일본어판 「更新日」·글의 dateModified가 전부 이걸 쓴다. `git log -1 -- <파일>`로 구한다 |
| RSS 검증 항목 | `src/pages/rss.xml.js` | `atom:link rel=self`·`lastBuildDate`. lastBuildDate는 **최신 글 발행일**(빌드 시각 쓰면 매 배포마다 바뀜) |
| 언어별 RSS 피드 | `src/pages/{ja,ru,id}/rss.xml.js` + `public/{ja,ru,id}/rss-styles.xsl` | 2026-09-06 신설. 채널 `link`와 `atom:link rel=self`가 **반드시 각 언어 경로**를 가리켜야 한다 — 한국어 피드와 같은 주소를 쓰면 수집기가 두 피드를 같은 것으로 보고 한쪽을 버린다. XSL도 언어별로 따로 둔다(한국어 것을 재사용하면 러시아어 피드에 한국어 안내가 뜬다) |
| 관련글 모듈 | `src/pages/blog/[id].astro` | 같은 분류 우선 3편. 이게 없으면 글 절반이 문맥 인바운드 링크 0건이 된다 |
| 제목 길이 예산 | 네 레이아웃의 `TITLE_BUDGET` | 2026-09-06 신설. 제목이 이미 길면 사이트명 접미사를 붙이지 않는다(한국어·일본어 40자, 러시아어·인도네시아어 65자). 구글은 제목을 글자 수가 아니라 픽셀 폭(약 600px)으로 자르는데, 러시아어는 접미사만 29자여서 글 제목이 75~104자로 나가 뒷부분이 잘리고 있었다. 브랜드는 `og:site_name`과 Organization 스키마로 따로 전달되므로 잃는 정보는 없다 |
| hreflang 짝 없는 페이지 | 세 레이아웃의 `standalone` prop | 2026-09-06 신설. 블로그 글처럼 번역 짝이 없는 페이지는 hreflang을 **아예 내지 않는다**. 짝 없는 alternate는 무시당하는 데서 끝나지 않고 틀린 대응을 선언하는 것이다. 배경은 6절 첫 항목 |
| WebPage 노드 | 네 레이아웃 공통 | 2026-09-06에 한국어판에도 추가(그전까지 한국어판 76페이지에만 없었다). `BlogPosting.mainEntityOfPage`는 이 노드의 `@id`(`<canonical>#webpage`)를 참조해야 한다 — 다른 값을 쓰면 같은 URL에 WebPage가 둘 생긴다. ⚠️ 한국어판만 `dateModified`를 안 넣는다(화면에 갱신일 표시가 없어서 — 비가시 마크업 금지) |

**남은 것 (오너가 직접 해야 함)**: 구글 서치콘솔·네이버 서치어드바이저·Bing 웹마스터에
사이트맵(`sitemap-index.xml`)과 RSS 제출. 소유확인 메타 태그는 이미 둘 다 들어가 있다.

### 2026-10-21 보강 — 검색·AI 노출 점검과 그 결과

오너 지시("구글 SEO, AEO·GEO를 최대로")로 사이트 안의 장치를 다시 점검했다. **결론: 사이트 안의 장치는 천장에 가깝고, 병목은 색인 자체와 외부 링크다.**

**측정한 것 (이 수치를 기준선으로 삼아 나중에 다시 재 볼 것)**
- 빌드 산출물(`dist/`) 정적 분석 — 색인 대상 289쪽: 제목·설명 중복 0, 클릭 깊이 최대 3, 이미지 186개 전부 alt·크기·lazy 정상, 글 181편 본문 길이 중앙값 3,045자(최소 1,398). 어디서도 링크받지 못하는 페이지는 분류 허브 `/blog/category/` 하나뿐이다(검색엔진 인증 파일 2개 제외). 사이트맵 286개 URL은 색인 대상과 일치(`/ai-judge/`만 의도적으로 제외). 분석 스크립트는 저장소에 넣지 않았다 — 필요하면 같은 항목을 `scripts/audit-site.mjs`에 더할 것.
- 외부 노출(2026-10-21, 모두 봇 요청이라 사람이 브라우저로 볼 때와 다를 수 있음): Brave `site:hospital-ai-lab.com` = "Too few matches", Bing `site:` = 이 사이트 결과 0건, Claude Code의 WebSearch 도구에서 두 달 된 글의 정확한 제목을 따옴표로 넣어도 안 나옴(DuckDuckGo는 봇 확인 화면이라 측정 불가). IndexNow 제출 자체는 HTTP 200으로 접수된다(배포 로그). 즉 **Bing·Brave 색인에 거의 없는 것으로 보인다.** ChatGPT 검색·Copilot은 Bing 색인을, Claude 웹 검색은 Brave 색인을 쓴다고 알려져 있어(공식 문서로 확인하지는 못했다) AI 검색에서 못 찾는 상황과 맞아떨어진다. 서치 콘솔·Bing 웹마스터 화면은 오너만 볼 수 있어 거기서 어떻게 보이는지는 확인하지 못했다.
- **정정(2026-11-26, Bing 웹마스터 도구 직접 확인)**: 사이트는 이미 등록·색인돼 있고 Bing 검색 유입이 있다(10-23~11-24 클릭 124, 대부분 일본, `/ja/subsidies/`가 1위). Copilot 등 AI 답변 인용도 표시된다. 위의 "Bing 색인에 거의 없다"는 봇 요청 결과에 근거한 틀린 추정이었다.
- ⚠️ 브랜드명 "병원 AI 연구소"는 보통명사에 가까워 다른 병원·기관의 AI 연구소와 검색어가 겹친다(위 검색에서 병원들의 AI 연구소 소식이 나왔다). 브랜드 검색이 안 잡히는 한 원인일 수 있다. 외부 프로필·링크에는 `Hospital AI Lab`·`hospital-ai-lab.com`을 같이 써서 식별성을 높인다.

**이번에 바꾼 것**
- **조직 정보 공통화** — `src/utils/entity.ts`의 `organizationShared()`가 다섯 레이아웃(`SchemaOrg.astro` + 네 언어판 레이아웃)의 Organization 노드에 logo·sameAs·alternateName·knowsLanguage·publishingPrinciples를 같은 값으로 넣는다. 전에는 한국어판 노드에만 logo·sameAs가 있었고 logo가 1200×630 소셜 이미지였다(구글 조직 로고 기준은 정사각). 새 공식 프로필이 생기면 `sameAs`에 여기서 추가한다 — **briefing.md에 있는 것만**(지금은 유튜브 채널뿐, SNS·GitHub는 "추후 추가").
- **아이콘** — `public/logo-512.png`(조직 로고)·`favicon-48.png`·`favicon.ico`(16/32/48). `/favicon.ico`는 전에 404였다. `node scripts/gen-assets.mjs icons`로 다시 만든다(og-default.png는 시스템 글꼴에 의존하므로 건드리지 않는 모드).
- **글을 쓰고 검증하는 원칙(`#principles`)** — 다섯 언어판 `/about/`. `Organization.publishingPrinciples`가 이 앵커를 가리킨다. CLAUDE.md의 사실 검증·의료 콘텐츠 규칙을 독자용으로 옮긴 것이다. ⚠️ **규칙이 바뀌면 이 블록도 함께 고칠 것** — 실제로 지키는 것만 적는다. 문구는 `src/i18n/{ja,ru,id,tw}.json`(`principles*` 키)과 `src/pages/about.astro`(한국어).
- **최종 수정일(한국어판 글)** — 글 머리 발행일 옆에 "최종 수정 …"을 표시한다(발행일과 같은 날이면 생략). 값은 BlogPosting.dateModified와 같다(`git log -1`, 한국 날짜 기준). 다른 네 언어판은 원래 갱신일을 화면에 보였다.
- **관련 글 = 주제 유사도** — `src/utils/related.ts`(`pickRelated`). 제목·설명·본문 소제목에서 낱말 조각을 뽑아 IDF 가중 코사인 유사도로 가까운 3편을 고르고, 모자라면 예전 방식(같은 분류 최신순)으로 채운다. 전에는 '실무 AI 도구' 분류가 70%라 거의 모든 글이 같은 최신 3편으로 연결됐다(한국어판 기준 관련 글 모듈로 링크를 하나도 못 받는 글 55/71 → 5/71, 한 글이 받는 링크 최대 28 → 10). 다섯 언어판 템플릿이 같은 함수를 쓴다.
- **허브 페이지 제목(한국어판 7개)** — 블로그·FAQ·입문 가이드·AI 뉴스·정부 지원사업·실무 팁·체크리스트에 "병원/의료 AI" 같은 주제어를 넣었다. 메뉴 이름(`nav`)과 빵부스러기는 그대로다.
- **llms.txt** — 작성·검증 원칙 링크와 수정일 표시 안내를 더했다.

**남은 것 (오너만 할 수 있음 — 효과가 큰 순서)**
1. **구글 서치 콘솔**: 다섯 URL 접두어 속성 확인, 사이트맵 제출 상태 확인, '색인 생성 안 됨' 사유별 URL 목록(CSV)을 내려받아 보관 — 원인 진단의 출발점이다. 핵심 페이지(홈·허브·대표 글 5~10개)는 'URL 검사 → 색인 생성 요청'.
2. ~~**Bing 웹마스터 도구**: 사이트 추가 → 사이트맵 제출~~ — 완료(2026-11-26 확인: 등록돼 있고 사이트맵 12개, 오류 0). 남은 권장 사항은 외부 링크 부족과 짧은 메타 설명 105쪽.
3. **네이버 서치어드바이저**(이미 소유 확인됨): 사이트맵·RSS 제출, 웹페이지 수집 요청. **다음 검색**(카카오 검색등록)과 러시아어판용 **Yandex 웹마스터**도 같은 방식.
4. **외부 링크 확보**: 유튜브 채널 설명·영상 설명에 사이트 주소를 넣고, 오너의 다른 공개 프로필(링크드인·블로그 등)에서 사이트로 링크한다. 새 프로필에는 `Hospital AI Lab`·`hospital-ai-lab.com`을 같이 써 달라 — 그러면 `sameAs`에 추가할 수 있다.
5. **결정 대기**: 자동 수집 목록 페이지(뉴스·ai-digest·정부지원·행사·영상)를 noindex로 돌릴지, 일본어·대만어 글별 OG 이미지를 위해 CJK 글꼴(Noto Sans JP/TC)을 추가할지.

### 2026-08-12 보강 — 여기서 배운 것 두 가지 (되돌리지 말 것)

- **빌드 시각을 수정일로 쓰면 안 된다.** 예전에는 사이트맵 lastmod와 일본어판
  「更新日」이 모두 빌드 시각이었다. 이 사이트는 뉴스 자동 수집으로 하루에도
  수십 번 배포되므로, 몇 달째 그대로인 페이지까지 매번 "오늘 수정됨"이 됐다.
  검색엔진은 lastmod가 실제와 어긋나는 사이트의 값을 아예 무시해 버리고,
  일본어판은 **화면에 보이는 날짜가 사실과 달라 사실 검증 원칙에도 어긋났다.**
  지금은 `src/utils/git-lastmod.mjs`가 파일별 마지막 커밋 시각을 구한다.
- **⚠️ 그래서 `deploy.yml`의 체크아웃에 `fetch-depth: 0`이 반드시 필요하다.**
  기본값인 얕은 클론(depth=1)은 커밋이 하나뿐이라 모든 파일이 같은 날짜로
  나온다 — 로컬에서는 멀쩡한데 배포본만 전 페이지가 빌드 시각으로 돌아간다
  (2026-08-12에 실제로 이 증상을 겪고 원인을 찾았다). 이 옵션을 지우면 위
  기능이 통째로 무력화되므로 절대 지우지 말 것.
- **hreflang은 양쪽이 서로를 가리켜야 한다** — 이 문서에 원래 적혀 있던
  주의사항인데, 실제로는 한국어판 9개 중 6개(`checklist`·`faq`·`glossary`·
  `guide`·`tips`·`youtube`)에 `jaPath`가 빠져 한쪽만 걸린 상태였다.
  2026-08-12에 전부 채워 9쌍 모두 양방향이 됐다. **일본어 페이지를 새로
  만들면 대응하는 한국어 페이지의 `jaPath`도 반드시 같이 넣을 것.**


**2026-11-04 보강 — 한국어·일본어·대만어 글 AEO 패리티** (ru·id판은 이미 있던 장치)
- `src/utils/answer.ts`: 글 하단 요약 소제목(ko 핵심 요약·정리 / ja まとめ·要点 / tw 重點整理·重點摘要) 불릿을 글 맨 위 「답변 상자」로 올리고 BlogPosting에 `abstract`·`speakable`·`about`을 건다. 새 문장은 만들지 않고 글에 이미 있는 요약만 옮긴다. 적용 범위(빌드 산출물 실측): ko 71/79, ja 35/36, tw 29/31. 요약 소제목이 없는 글은 상자를 내지 않는다.
- 대만어판 글의 수정일(dateModified)이 `src/content/blog-id/`를 조회하던 버그를 `blog-tw`로 고쳤다 — 그전까지 대만어 글은 모두 발행일로 폴백했다.
- `/about/` 영상 `preload="auto"` → `"metadata"`(14.6MB; 자동 재생은 그대로, 움직임 줄이기 설정에서는 내려받지 않음). `/about/`·`/contact/` 제목을 키워드가 있는 문구로.

## 5-2. 일본어판 `/ja/` (2026-07-31 신설)

일본 의료기관 종사자를 대상으로 한 별도 언어판이다. **한국어판과 코드가 분리돼 있다.**

| 항목 | 위치 | 주의 |
| --- | --- | --- |
| i18n 라우팅 | `astro.config.mjs` | **`prefixDefaultLocale: false` 절대 바꾸지 말 것.** true가 되면 기존 한국어 URL이 전부 `/ko/` 아래로 밀려 검색 자산이 통째로 날아간다 |
| 레이아웃 | `src/layouts/JaLayout.astro` | 한국어 `BaseLayout`과 **완전히 분리**했다. 한 파일에 조건문으로 합치지 말 것 |
| 디자인 토큰 | `src/styles/ja-tokens.css` | 선택자는 반드시 `[data-locale='ja'] body` — `html`에만 걸면 `global.css`의 `body` 규칙이 이겨서 일본어 조판이 적용되지 않는다(실제로 한 번 겪음) |
| 운영자 이름 | `profile.name` | CAi, Ph.D. — 2026-12-16 오너 지시로 실명 표기를 모두 삭제. 다시 넣지 말 것 |
| 본문 콘텐츠 | `src/data/ja/content/*.json` (JSON) | 2026-08-03에 TS→JSON으로 옮김. `pages.ts`·`glossary.ts`·`faq.ts`는 **JSON을 읽어 타입만 붙이는 얇은 로더**다. 관리자가 브라우저에서 편집하므로 TS로 되돌리지 말 것 |
| 일본어판 관리자 | `/admin-ja/` (`src/pages/admin-ja.astro`) | 한국어판과 **같은 계정**으로 로그인. 화면은 한국어, 편집 대상만 일본어. 한국어판 `/admin/`에서 링크 |
| 메뉴 노출 | `src/data/ja/content/nav.json` | 관리자 '공개 상태' 패널이 여기를 고친다. JaLayout이 `enabled`인 것만 표시(홈은 항상 표시) |
| 제작 영상 | `src/data/ja/pages.ts`의 `videosJa` | 한국어판 `recommended-videos.json`의 `source:'own'`과 videoId 동기화. **VideoObject 스키마 금지** — `addedAt`은 사이트 추가일이지 유튜브 공개일이 아니라 `uploadDate`로 쓰면 거짓이 된다 |
| 문자열 | `src/i18n/ja.json` | です・ます조 통일. である조 섞지 말 것. 용어 대역 준수(`政府支援事業`✗→`補助金・助成金`, `電子医務記録`✗→`電子カルテ`, `院務課`✗→`医事課`, `生成型AI`✗→`生成AI`) |
| 補助金 수집 | `scripts/fetch-jgrants.mjs` + `update-jgrants.yml` | jGrants(디지털청) 공개 API, 인증 불필요. 매일 JST 09:07 |
| hreflang | `JaLayout` + `BaseLayout`의 `jaPath` prop | **양쪽이 서로를 가리켜야** 구글이 인정한다. 한쪽만 넣으면 무시된다 |

### jGrants API 사용법 (실측으로 알아낸 것)

- `GET https://api.jgrants-portal.go.jp/exp/v1/public/subsidies`
- **`keyword`·`sort`·`order`·`acceptance` 4개가 전부 필수.** 하나라도 빠지면 400이 나는데
  응답 본문에 이유가 안 적혀 있어 원인을 찾기 어렵다. (작업지시서 예제 코드가 이 때문에 실패했다.)
- `keyword`는 2글자 이상. 목록에 "전건 조회" 파라미터가 없어 키워드를 순회하며 id로 중복 제거한다.
- 목록은 v1만 동작(v2는 404), 상세는 v1·v2 둘 다 동작.
- ⚠️ `institution_name`은 **기관명이 아니라 사업명 변형**이다(예: `医療機関におけるAI技術活用促進事業1`).
  실시기관으로 표기하면 사실 오류가 된다.

### 아직 안 만든 것 (작업지시서 §4 중)

- **医療AIニュース**: 후생노동성 RSS 이용조건이 **재배포를 금지**한다. 한국어판처럼 자동 미러링하면
  규약 위반이라 만들지 않았다. 만들려면 "원문 링크 + 직접 쓴 해설"만 게시하는 방식이어야 한다.
- **おすすめ動画 / AI教育・イベント**: YouTube Data API 키와 connpass API 키가 필요하다.
  connpass는 **개인 자격으로만** 신청 가능하고(법인 불가) 승인에 수일 걸린다. 오너가 직접 신청해야 한다.
- A계층 번역(用語集·FAQ·導入チェックリスト 등): 홈·소개·補助金 3페이지만 먼저 공개했다.

## 5-3. 러시아어판 `/ru/` (2026-08-13 신설, Phase B까지 완료)

일본어판과 마찬가지로 한국어판과 완전히 분리된 별도 언어판이다. **번역이 아니라 러시아
제도를 새로 조사해 쓴 콘텐츠**다. 계획 원본: `C:\Users\a\.claude\plans\mighty-booping-kernighan.md`.

| 장치 | 위치 | 주의 |
| --- | --- | --- |
| i18n 라우팅 | `astro.config.mjs` | `locales: ['ko','ja','ru']`. `prefixDefaultLocale:false` 절대 변경 금지 |
| 레이아웃 | `src/layouts/RuLayout.astro` | ja판과 동일한 2컬럼+브레드크럼+상시 사이드바 구조 재사용(설계 판단, 사실 아님). `koPath`뿐 아니라 `jaPath?`도 받아 3자 hreflang 지원 |
| hreflang 3자 상호참조 | `BaseLayout.astro`(`alternates` prop, `jaPath`는 레거시 호환용으로 유지)·`JaLayout.astro`(`ruPath` prop 추가) | ko/ja/ru 6쌍(ko→ja,ko→ru,ja→ko,ja→ru,ru→ko,ru→ja)이 전부 서로를 가리켜야 유효. 페이지를 새로 만들 때마다 6쌍 체크리스트로 확인할 것 |
| 디자인 토큰 | `src/styles/ru-tokens.css` | 선택자는 `[data-locale='ru'] body`(html에만 걸면 global.css에 짐, ja가 실제로 겪은 버그). **폰트 재정의 없음** — Pretendard가 키릴을 이미 지원해 ja처럼 시스템 폰트로 전환할 필요가 없었다(실측 확인) |
| 운영자 이름 | `profile.name` | CAi, Ph.D. — 2026-12-16 오너 지시로 실명 표기를 모두 삭제. 다시 넣지 말 것 |
| 본문 콘텐츠 | `src/data/ru/content/*.json` + 얇은 로더(`pages.ts`·`glossary.ts`·`faq.ts`) | 관리자가 브라우저에서 편집 |
| 러시아어판 관리자 | `/admin-ru/` (`src/pages/admin-ru.astro`) | 한국어판과 **같은 계정**으로 로그인. 화면은 한국어, 편집 대상만 러시아어. 한국어판 `/admin/`에서 링크 |
| 메뉴 노출 | `src/data/ru/content/nav.json` | RuLayout이 `enabled`인 것만 표시(홈은 항상 표시) |

### Phase B 콘텐츠의 사실 근거 (전부 WebFetch로 직접 접속해 재확인한 것만 사용)

- **152-ФЗ 개인정보보호법**: 데이터 현지화 의무, 민감·생체정보 및 자동화된 결정에는 서면 동의 필요, Roskomnadzor 집행(반복 위반 시 법인 6만~30만 루블 벌금). 출처: securiti.ai
- **Roszdravnadzor 의료기기(AI/SaMD) 등록**: 정부령 №1684(2024-11-30). 등록 기간 — 임상시험 필요 시 최대 50영업일, 불필요 시 31영업일, 국내 제품 1차 심사 25영업일, 저위험 제품 5영업일. 2026-06 기준 AI 탑재 의료기기 57건 등록(국내 SW 레지스트리 41건·미포함 11건·해외 5건, Roszdravnadzor 청장 발표). 출처: roszdravnadzor.gov.ru, tatar-inform.ru
- **AI 규제법(2026-09-01 시행, 일부 2027-03-01)**: 대규모 기초 AI모델 규제. **최종안에서 의료 등 분야별 규제는 연기됨**(21개 조항→13개로 축소) — 법은 통과됐지만 병원 대상 구체적 의무는 아직 없다는 점이 핵심. 출처: gxpnews.net
- **ГОСТ Р 72484-2025**: 의료 AI 공통 용어·분류 표준. 출처: healthcaremea.com
- **뺀 것**: FSTEC/187-FZ 핵심정보기반시설 규제, "건강 보전을 위한 신기술" 국가 프로젝트(2조 루블), ФОМС의 AI 진단 지출 수치 — 전부 재확인 시도했으나 원 출처를 확인하지 못했거나(FSTEC) 소스 신뢰도가 의심되어(국가 프로젝트 건, thedefensenews.com이라는 출처 자체가 의심스러움) 게재하지 않았다. 근거를 다시 찾으면 추가할 것.

### Phase C 완료 (2026-08-13)

- **실무 팁**: `/ru/tips/` 4개 항목. 한국어판 10개 번역이 아니라 **러시아 자체 서비스(GigaChat·YandexGPT)** 로 새로 조사했다 — 152-ФЗ 데이터 현지화 요건상 러시아 기업 서비스가 더 적합하다는 판단. 공식 링크(giga.chat, ya.ru/ai/gpt) 실접속 확인. 환자 데이터 입력 금지 주의사항 포함.
- **추천 영상**: `/ru/videos/` — 연구소장이 만든 12강 시리즈(한국어 음성)에 러시아어 제목만 추가(ja판과 동일 패턴). `src/data/ru/content/videos.json`.
- **뉴스 자동 수집**: `/ru/news/`, `scripts/fetch-ru-news.mjs`, `.github/workflows/update-ru-news.yml`(매시 :37, `update-ru-news` 그룹으로 다른 워크플로와 분리). Медвестник(medvestnik.ru, "искусственный интеллект" 태그 페이지)·Vademecum(vademec.ru/ai/, 전용 섹션) 두 곳 다 raw HTML을 curl로 직접 확인한 뒤(WebFetch 요약만으로는 정규식 파싱 가능 여부를 알 수 없었다) 정규식 파싱기를 작성했다. 로컬 실행에서 실제 기사 17건(Медвестник 13·Vademecum 4) 수집 확인. 두 매체 모두 AI 전용 지면이 있어 병원신문처럼 전체 목록을 제목으로 다시 거를 필요가 없었다.
- **지원사업(補助金 대응) 자동화**: 일본 jGrants 같은 공개 API형 소스를 러시아에서 찾지 못했다. **2026-08-13 오너 지시로 완전히 포기** — 후속 조사도 하지 않는다. `/ru/subsidies/` 같은 페이지는 만들지 않는다.

### Phase D 완료 (2026-08-13, PR 대기 중)

- `src/content.config.ts`에 `blogRu` 컬렉션 신설(`src/content/blog-ru/`, 기존 `blog`와 완전히 별개). `src/pages/ru/blog/{index,[id]}.astro` 신설. hreflang은 안 건다(뉴스와 같은 이유 — ko↔ru 글은 번역이 아니라 독립 집필).
- 검증된 사실 3건(152-ФЗ 데이터 현지화, Roszdravnadzor 의료기기 등록, AI 규제법의 의료 분야 유예)으로 글 3편 작성. **한국어판과 달리 러시아어판은 자동 발행 예외를 적용하지 않는다** — `draft: true`로 커밋해 브랜치 `post/2026-08-13-ru-blog-phase-d`에 PR을 올렸다. 오너 머지 후 각 글의 `draft`를 `false`로 바꿔야 실제로 발행된다.
- ⚠️ 검증 중 실제 버그 발견: `blog/[id].astro`에 한국어판 공용 `formatDate`(ko-KR 로케일 고정)를 그대로 가져다 써서 날짜가 "2026년 8월 13일"처럼 한국어로 나왔다. 임시로 글 하나를 `draft:false`로 바꿔 브라우저로 직접 확인하다 발견 — 러시아어판 페이지에서 한국어판 유틸을 가져다 쓸 때는 로케일이 박혀 있는 함수가 없는지 꼭 확인할 것. `ru-RU` 로케일의 자체 `Intl.DateTimeFormat`으로 고쳤다.
- `nav.json`에 `blog` 추가(오너 확인 없이 진행 — 메뉴 없이 두면 고아 페이지가 된다는 판단, 계획서에는 "오너 결정 필요"로 남겨뒀던 항목).

### 아직 안 만든 것

- 없음(Phase A~D 전부 완료). 다음은 콘텐츠 확장(용어·FAQ·글 추가)과 위 PR 머지.
- **영상 신규 등록 도구**: admin-ru에는 아직 "한국어판에 새로 생긴 '직접 만든 영상' 자동 발견" 기능이 없다(ja의 jv-sync에 해당). 지금은 12개 전량 수동 입력했다. 13강이 생기면 개발자에게 요청하거나 admin-ja의 jv-sync 패턴을 이식할 것.

## 5-4. 인도네시아어판 `/id/` (2026-09-05 신설, 2026-09-06 뉴스·정부 프로그램·영상 추가)

일본어·러시아어판과 마찬가지로 한국어판과 완전히 분리된 별도 언어판이다. **번역이 아니라 인도네시아 제도를 새로 조사해 쓴 콘텐츠**다.

| 항목 | 위치 | 주의 |
| --- | --- | --- |
| i18n 라우팅 | `astro.config.mjs` | `locales`에 `'id'`, 사이트맵 `i18n.locales`에 `id: 'id-ID'` 추가 |
| 레이아웃 | `src/layouts/IdLayout.astro` | RuLayout 구조 복제(2컬럼·브레드크럼·상시 사이드바). 다른 레이아웃과 **합치지 말 것** |
| 디자인 토큰 | `src/styles/id-tokens.css` | 선택자는 반드시 `[data-locale='id'] body` — html에만 걸면 global.css가 이긴다(ja가 겪은 버그). 주조색 `#0a5470`(청록)으로 다른 언어판과 구분 |
| 폰트 | 별도 처리 없음 | 인도네시아어는 라틴 문자라 Pretendard 동적 서브셋이 그대로 적용된다(ja처럼 시스템 폰트로 바꿀 필요 없음) |
| 운영자 이름 | `profile.name` | CAi, Ph.D. — 2026-12-16 오너 지시로 실명 표기를 모두 삭제. 다시 넣지 말 것 |
| 본문 콘텐츠 | `src/data/id/content/*.json` | `glossary.ts`·`faq.ts`는 JSON을 읽어 타입만 붙이는 얇은 로더. TS에 본문을 직접 쓰지 말 것 |
| 메뉴 노출 | `src/data/id/content/nav.json` | 현재 8개(홈·소개·블로그·뉴스·정부 프로그램·영상·용어집·FAQ), 한국어판 순서에 맞춤. **내용 없는 페이지는 메뉴에도 홈 카드에도 걸지 않는다** |
| 뉴스 자동 수집 | `scripts/fetch-id-news.mjs` + `.github/workflows/update-id-news.yml` | 수집원은 **PERSI**(인도네시아병원협회 워드프레스 REST API — 한국어판 병원신문 자리)와 **ANTARA**(국영 통신사 태그 지면 5종). 3시간 간격. 아래 '수집원 교체' 참고 |
| 정부 프로그램 | `src/data/id/content/gov-support.json` + `src/pages/id/gov-support.astro` | ⚠️ **자동 수집이 아니다.** 사람이 1차 출처에 접속해 확인한 것만 적는다. 확인일(`checkedAt`)을 화면에 그대로 노출한다 |
| 추천 영상 | `src/data/id/content/videos.json`·`videos-meta.json` | ja·ru판과 같은 12편. `titleId`가 빈 항목은 자동으로 숨긴다(한국어 제목이 그대로 노출되는 것을 막기 위해) |
| hreflang | 4개 언어 상호참조 | `BaseLayout`의 `alternates`에 `id` 추가, `JaLayout`·`RuLayout`에 `idPath`, `IdLayout`에 `ruPath`. **홈·소개·용어집·FAQ 64개 관계를 빌드 산출물로 전수 검증**했다 |

### 검증된 출처 (2026-09-05, 전부 WebFetch 실접속 확인)

- **UU No. 27/2022 (Pelindungan Data Pribadi)** — 정식 명칭·공포일(2022-10-17)·Pasal 74의 2년 조정기간을 정부 법령정보(JDIH Komdigi) 원문으로 확인. `https://jdih.komdigi.go.id/produk_hukum/view/id/832/...`
- **SATUSEHAT** — 공식 정의 문구를 `satusehat.kemkes.go.id`에서 직접 확인
- **SATUSEHAT AI·AI 규제 방향** — 보건부 2026-06-08 발표 기사(`kemkes.go.id`)에서 인용문 확인
- **Izin edar** — `regalkes.kemkes.go.id`가 보건부 공식 등록 포털임을 직접 확인

### ⚠️ 확인 못 해서 일부러 안 쓴 것

- **"소프트웨어가 alat kesehatan에 포함되어 등록 대상"** — 컨설팅 업체 글에만 나오고 Permenkes 원문으로 확인하지 못했다. `regalkes` 공식 포털에도 소프트웨어 포함 여부가 명시돼 있지 않았고, 공식 지침 PDF는 열어 보니 로고 파일이었다. **Permenkes 원문으로 확인되기 전에는 쓰지 말 것.**
- Permenkes 62/2017의 Kelas A~D 구분, UU PDP 제재 비율(연매출 2%) — 같은 이유로 미기재.
- `peraturan.bpk.go.id`는 WebFetch에 403을 준다. 법령 확인은 **JDIH Komdigi**를 쓸 것.

### 뉴스 수집원 교체 (2026-09-06) — 실측으로 갈아엎었다

처음 만든 수집기는 **detikHealth·Kompas Health** 건강 지면을 긁었는데 **24시간 동안 한 건도 못 건졌다**(누적 0건). 두 매체는 일반 소비자 건강 기사가 대부분이라 병원 실무·의료 AI와 겹치는 기사가 사실상 나오지 않는다. 실측으로 확인하고 버렸다. 지금은 두 곳을 쓴다.

- **PERSI**(`persi.or.id`) — 인도네시아병원협회. `wp-json/wp/v2/posts`로 날짜·제목·링크를 JSON으로 정확히 받는다(HTML 파싱보다 훨씬 안정적). 분류 1(Berita Persi)·683(Berita Kanal PERSI)만 읽는다. 682(Info Pelatihan)·338(Event)은 교육·행사라 뉴스에 섞지 않았다 — **나중에 `/id/events/`를 만들 때 이 두 분류를 쓰면 된다.**
- **ANTARA**(`antaranews.com`) — 국영 통신사. `satusehat`·`kesehatan-digital`·`rekam-medis-elektronik`·`telemedisin`(보건 주제로 이미 좁혀진 지면)과 `kecerdasan-buatan`(일반 AI) 다섯 태그.

**필터는 수집원 성격에 맞춰 나눈다.** PERSI는 협회 매체라 모든 기사가 병원 이야기이므로 **디지털·AI 조건만** 본다 — 의료 조건을 함께 걸면 「Rakernas PERSI 2026 … hingga Implementasi AI」처럼 제목에 '병원'이라는 낱말이 없는 기사가 통째로 떨어진다(실제로 그랬다). ANTARA의 보건 태그 4종도 같다. 일반 AI 지면(`kecerdasan-buatan`)에만 의료 조건을 더한다.

⚠️ **ANTARA는 날짜를 세 가지로 쓴다**: 「2 September 2026」(절대) · 「Kemarin 08:05」(어제) · 「1 jam lalu」(상대). 하나만 처리하면 나머지 기사가 조용히 버려진다(6절의 러시아어판 사고와 같은 유형). 세 가지를 모두 처리하고 있으니 파서를 손댈 때 지울 것.

결과: 0건 → 17건.

### 정부 프로그램을 자동화하지 못한 이유 (2026-09-06 조사)

인도네시아에는 jGrants(일본)나 보건복지부 공고 목록(한국)처럼 **기계로 읽을 수 있는 공고 소스를 찾지 못했다.**

- `pendanaan-risnov.brin.go.id`·`brin.go.id/news`·`komdigi.go.id` — 자바스크립트로 그려져 원문 HTML에 내용이 없다. 브라우저로 열어 네트워크까지 확인했는데 **데이터 요청(XHR) 자체가 없었고**, BRIN 공고 화면은 본문이 사실상 비어 있었다.
- `kemkes.go.id/id/pengumuman-all` — Nuxt 인라인 데이터에 공고가 들어 있어 파싱은 가능하지만, 내용이 대부분 **채용·조달 공고**라 병원 지원사업과 성격이 다르다.
- `lpdp.kemenkeu.go.id` — 이 환경에서 연결 자체가 되지 않았다(`UND_ERR_CONNECT_TIMEOUT`).

그래서 **사람이 확인해 적는 안내 페이지**로 만들었다. 자동 수집이 아니라는 사실과 확인일을 화면에 그대로 노출한다 — 최신 공고로 착각하게 두면 신뢰를 해친다. 나중에 자동화하려면 위 세 가지 중 하나가 풀려야 한다.

**실은 것(전부 공식 페이지 실접속 확인, 2026-09-06)**: RIIM Kompetisi(BRIN·LPDP, 출처는 brin.go.id 2026-05-08 보도자료를 브라우저로 렌더링해 확인) · SIBK(Kemenkes 보건인력 교육 지원) · Platform SATUSEHAT · Kemenkes 공식 공고 지면. RIIM의 "보건이 우선 주제에 포함된다"는 서술은 **언론 기사에만 있고 1차 출처로 확인하지 못해 넣지 않았다.**

### 아직 안 만든 것

체크리스트·가이드·팁(ja·ru판에는 있음), 그리고 교육·행사 페이지. 교육·행사는 PERSI의 `info-pelatihan`(101건)·`event`(39건) 분류를 그대로 쓰면 되므로 **수집원 조사는 이미 끝나 있다**(위 참고).

## 5-5. 대만어판 `/tw/` (2026-09-06 신설)

정체자(zh-TW). 한국어판과 완전히 분리된 별도 언어판이고 **번역이 아니라 대만 제도를 새로 조사해 쓴 콘텐츠**다. 인도네시아어판과 같은 구성(홈·소개·전문·뉴스·정부자원·영상·용어집·FAQ)으로 시작했다.

| 항목 | 위치 | 주의 |
| --- | --- | --- |
| URL·언어 코드 | 경로는 `/tw/`, 언어 코드는 `zh-TW` | ⚠️ **`zh`나 `zh-Hans`로 쓰지 말 것** — 간체자권 결과와 섞인다. `astro.config.mjs`의 sitemap i18n에도 `tw: 'zh-TW'`로 넣었고, hreflang도 `zh-TW`다 |
| 레이아웃 | `src/layouts/TwLayout.astro` | IdLayout 복제. 다른 레이아웃과 **합치지 말 것** |
| 디자인 토큰 | `src/styles/tw-tokens.css` | 선택자는 `[data-locale='tw'] body`. 주조색 `#7a2233`(짙은 자주)으로 다른 언어판과 구분 |
| 폰트 | `--tw-font`(시스템 폰트) | ⚠️ **Pretendard를 쓰지 말 것.** 한자 자형을 충분히 담고 있지 않아 글자마다 폰트가 갈린다(일본어판과 같은 이유). `PingFang TC` → `微軟正黑體` → `Noto Sans TC` 순. ⚠️ 간체자용 SC 폰트를 넣지 말 것 — 자형이 다르다 |
| 제목 길이 예산 | `TwLayout.astro`의 `TITLE_BUDGET` | **40자**. IdLayout에서 복제할 때 라틴 문자 기준 65자가 딸려 왔는데, 한자는 글자 폭이 넓어 그대로 두면 잘린다. 한국어·일본어판과 같은 값으로 맞췄다 |
| 표기 원칙 | `src/i18n/tw.json`의 `_comment` | 대만 표기를 쓴다: 軟體·資訊·資料·人工智慧·演算法·品質. **중국 大陸 표기(软件·人工智能)를 섞지 말 것** |
| 운영자 이름 | `profile.name` | CAi, Ph.D. — 2026-12-16 오너 지시로 실명 표기를 모두 삭제. 다시 넣지 말 것 |
| 뉴스 자동 수집 | `scripts/fetch-tw-news.mjs` + `.github/workflows/update-tw-news.yml` | 3시간 간격. 수집원은 아래 참고 |
| 정부 자원 | `src/data/tw/content/gov-support.json` | ⚠️ 자동 수집이 아니다. 아래 참고 |
| 블로그 자동 발행 | **아직 예외에 없음** | ja·ru·id는 오너의 별도 지시로 CLAUDE.md 자동 발행 예외에 들어갔다. **blogTw는 오너 확인 전까지 draft: true + PR** |

### 뉴스 수집원 (2026-09-06 실측으로 고름)

- **中央社(cna.com.tw)** — 국영 통신사. ⚠️ **지면 목록이 아니라 검색 페이지를 쓴다.** 처음에 `/list/ahel.aspx`(生活)와 `ait`(科技)를 읽었더니 최신 20건만 나와 **의료 AI 교집합이 0건**이었다. 검색(`/search/hysearchws.aspx?q=...`)으로 바꾸니 한 번에 100건씩, 과거 기사까지 나온다. 검색어는 `AI醫療`·`智慧醫療`·`電子病歷`·`遠距醫療`·`AI 醫院` 다섯 개. 결과가 **JSON-LD ItemList**로 나와 HTML 정규식보다 안정적이고, 기사 URL(`/news/ahel/202609060012.aspx`)에 날짜가 박혀 있어 날짜도 정확하다.
- **科技新報(technews.tw)** — 워드프레스 REST API 공개. 'AI 人工智慧' 분류(id 19819)를 읽는다. ⚠️ 하루 25건쯤 쏟아지는 일반 기술 지면이라 **반드시 의료 조건으로 다시 걸러야 한다**(실측: 100건 중 의료 5건, 그나마 반려동물 급식기·전동칫솔이 섞였다). 그래서 `NOT_HOSPITAL_RE`로 소비자 가전·반려동물을 명시적으로 뺀다.
- **健康醫療網(healthnews.com.tw)** — 의료 전문 매체. 분류가 질환별이라 AI 전용 지면이 없어 목록에서 제목으로 거른다. 목록에 날짜가 없어 **걸린 기사만** 본문의 `article:published_time`을 읽는다(전부 열지 않는다).

결과: 첫 수집 95건.

### 쓰지 못한 수집원 (되살아나면 넣을 것)

- **環球生技(gbimonthly.com)** — `智慧醫療` 태그 지면이 있어 가장 잘 맞았지만 태그 페이지가 계속 **HTTP 500**을 준다.
- **衛福部(mohw.gov.tw) 보도자료** — 목록 페이지가 최신 글을 노출하지 않는다(2016년 날짜만 잡힌다).
- **智慧醫療器材資訊暨媒合平台(aimd.fda.gov.tw)** — 식약서의 AI 의료기기 공식 플랫폼. 이 환경에서 **접속 자체가 안 된다.** 확인 못 했으므로 용어집·정부자원에 **일부러 인용하지 않았다.**

### 검증된 출처 (2026-09-06, 전부 원문 접속 확인)

- **《醫療器材管理法》제3조** — 의료기기 정의에 **「軟體」가 명시**돼 있다(민국 109년 1월 15일 공포). 인도네시아어판에서 확인하지 못했던 바로 그 지점이 대만에서는 조문에 있다. `law.moj.gov.tw/LawClass/LawAll.aspx?pcode=L0030106`
- **《個人資料保護法》제6조** — 병력·의료·유전·성생활·건강검사·범죄전과를 특종개인자료로 두고 **원칙 금지 + 6가지 예외**(민국 114년 11월 11일 개정). `pcode=I0050021`
- **《醫療機構電子病歷製作及管理辦法》제3조** — 醫療法 제69조 위임, 민국 111년 7월 18일 개정. 전자의무기록에 **여섯 가지 기제**(標準作業·權限管控·緊急應變·系統安全·傳輸加密·安全事故處理) 요구. `pcode=L0020121`
- **食藥署 醫療器材業務專區** — 의료기기 업무 주관 부서 확인. `fda.gov.tw/tc/siteListContent.aspx?sid=310&id=42528`

### 정부 자원을 자동화하지 못한 이유

대만에도 jGrants(일본) 같은 공모 공고 API를 찾지 못했다. 다만 인도네시아와 다른 점이 있다 — **법령 원문 포털(전국법규자료고)이 매우 잘 정비돼 있어 조문을 그대로 확인할 수 있다.** 그래서 `/tw/gov-support/`는 '보조금 공고 목록'이 아니라 **'판단 근거가 되는 공식 창구' 모음**으로 구성했다. 자동 수집이 아니라는 사실과 확인일을 화면에 그대로 노출한다.

### 2026-09-06 추가분 (오너 지시)

체크리스트·입문 가이드·실무 팁을 넣어 **ja·ru판과 같은 구성이 됐다**(페이지 14개). 전문(블로그)도 3편으로 늘렸다.

- `checklist`·`guide`·`tips`의 데이터는 `src/data/tw/content/*.json`, 렌더러는 `src/components/TwSections.astro`(RuSections 복제). 스키마는 `{meta, sections:[{heading, body, items[]}]}`로 ja·ru판과 같다. ⚠️ `items`는 비어 있어도 `[]`를 넣을 것 — 키를 생략하면 빌드가 깨진다.
- **가이드의 HowTo 마크업은 소제목이 「第N步」로 시작하는 절만 단계로 잡는다.** 절을 늘릴 때 `src/pages/tw/guide.astro`의 정규식도 함께 볼 것(ru판이 「Шаг N」으로 같은 방식).
- 체크리스트 1~3절은 조문에 근거한다(醫療器材管理法 §3 / 個資法 §6 / 電子病歷辦法 §3). 4~5절은 법규 요구가 아니라 실무 항목이라 **본문에 그렇게 밝혀 두었다** — 법규 요구인 것처럼 읽히면 안 된다.
- 팁의 도구 링크는 전부 실제 접속 확인(2026-09-06): TAIDE(taide.tw, 국과회 추진·국가실험연구원 실행), ChatGPT·Gemini·Claude·Microsoft Copilot. ⚠️ ChatGPT·Claude는 curl에 403을 주므로 **브라우저로 확인**해야 한다(6절의 교훈과 같은 함정).
- 홈 카드가 9개가 되면서 `ui.underConstruction` 문구를 화면에서 뺐다(문자열 자체는 남겨 뒀다).

### 교육·행사 (2026-09-06 추가)

`/tw/events/` — `scripts/fetch-tw-events.mjs` + `.github/workflows/update-tw-events.yml`(하루 3회). 첫 수집 40건 → 수집처 확대 후 44건(2026-09-06).

한국어판 `fetch-events.mjs`와 같은 사고방식이다 — 뉴스형 수집원에 **행사 조건을 겹쳐** 거른다. 수집원은 세 가지:
- **中央社 검색** — 행사 지향 검색어. JSON-LD ItemList 방식(뉴스 수집기와 같다).
- **衛生福利部 最新消息**(2026-09-06 추가) — `https://www.mohw.gov.tw/lp-16-1.html`, 2쪽부터 `lp-16-1-<쪽>-20.html`. 8쪽(160건)을 본다. 언론이 아니라 **주무 부처가 직접 내는 공지**라 국가 차원 행사가 기사보다 먼저·정확하게 올라온다. ⚠️ **날짜가 민국력이다**(`115-09-05` = 2026-09-05). 서기 = 민국 + 1911. 실측 수확 약 월 1건.
- **`src/data/tw/news.json`** — 이미 누적된 뉴스에서 행사성 기사를 끌어온다. 한국어판은 1회성 시드지만 **여기서는 매번 돌린다** — 뉴스 수집기가 새 행사 기사를 가져오면 자동으로 반영되므로 같은 기사를 두 번 긁지 않는다.

⚠️ **中央社에는 속도 제한이 있다 — 대략 90초에 7건**(2026-09-06 실측). 한 번 걸리면 90초가 지나야 풀린다(30초·60초에는 계속 429였다). 그래서 검색어를 5개에서 9개로 늘렸더니 뒤의 두 개가 매번 429로 죽었다. 지금은 **기본 5개 + 회전 1개** 구조다 — 확대분 4개(`智慧醫療 年會`·`數位醫療 論壇`·`長照 科技 論壇`·`生醫 AI 大會`)를 날짜로 하나씩 골라 쓰고, 검색어 사이에 15초를 쉰다. 실행에 약 87초 걸린다. **검색어를 더 늘리려면 회전 목록에 넣을 것** — 기본 목록을 늘리면 429가 난다. 뉴스 수집기(`update-tw-news.yml`, 53분)와 시각이 30분 떨어져 있는 것도 이 때문이니 cron을 옮길 때 확인할 것.

⚠️ 확대 때 시험했다가 **0건이라 넣지 않은 검색어**: `電子病歷 研習`·`護理 智慧 研習`·`醫療科技 高峰會`·`智慧照護 說明會`·`醫療 AI 課程`·`醫院 數位轉型 研討會`. 다시 시험하느라 시간 쓰지 말 것.

⚠️ `EVENT_RE`에 넣지 않은 것: **`學會`**(台灣醫學會 같은 단체 이름에 걸려 오탐이 커진다 — 한국어판이 '학회'를 뺀 것과 같은 이유), **`展` 단독**(`展示`·`發展`에 걸린다. `醫療科技展`·`博覽會`·`展覽`처럼 낱말 전체로 본다).

⚠️ **이 목록은 '행사 안내'가 아니라 '행사를 다룬 보도·공고'다.** 날짜는 게재일이지 개최일·신청 마감일이 아니고, 지난 행사도 남는다. 화면 상단의 `.tw-caution` 안내가 그것을 밝힌다 — **지우지 말 것.** 방문자가 신청 가능한 목록으로 오해하면 안 된다.

⚠️ **수집처를 늘리거나 줄이면 화면 문구도 함께 고칠 것.** `src/pages/tw/events.astro`의 `DESC`·`.tw-lead`·`.tw-caution` 세 곳이 수집처를 이름으로 말한다(CLAUDE.md의 뉴스 수집처 문구 규칙과 같은 원칙). 인도네시아어판은 `src/pages/id/events.astro`의 `DESC`·`.id-lead`.

### AI 일반 동향 수집기 (2026-09-10 신설 — 러시아어·인도네시아어판)

**왜 만들었나.** 두 판의 유입이 적었고 원인은 새 글이 드물어서였다. 수집원이 의료 매체뿐이라 하루 1~2건이었고, 블로그도 러시아어는 2026-09-05 이후 멈췄고 인도네시아어는 전체 1편이었다. 일일 루틴에 *검증된 주제가 없으면 건너뛴다*는 규칙이 있는데 주제 후보를 **그 나라 의료 제도로만** 한정해 둬서 고갈된 것이다(메모리 `ru-blog-topic-drought`).

- 수집기 `scripts/fetch-ai-digest.mjs <ru|id>` — **전부 RSS**라 파서가 잘 안 깨진다.
- 필터 3단: **AI 신호 → 소음 제외 → 실무 신호**. 소음 제외가 핵심이다. 없으면 「80년대 사진 편집 프롬프트」·「AI가 아닌 개구리 사진」 같은 소비자 흥미 기사가 병원 실무자용 사이트에 실린다. 사이트 주제성이 흐려지면 검색 신뢰도와 답변 엔진 인용 가능성이 함께 떨어진다.
- **인도네시아어는 `requirePro: false`** — 기사량 자체가 적어(325건 중 AI 25건) 실무 신호까지 요구하면 3건으로 떨어졌다. 소음 제외만 강하게 건다.
- ⚠️ **`stripTags` 는 CDATA 를 먼저 벗긴 뒤 태그를 지운다. 순서를 바꾸지 말 것.** `<[^>]+>` 가 `<![CDATA[제목]]>` 전체를 태그로 보고 지워서 제목이 빈 문자열이 된다. 2026-09-10에 이 순서 때문에 Habr·TAdviser 가 0건으로 나왔는데, 두 곳만 제목을 CDATA 로 감싸서 **나머지 매체는 멀쩡해 보였다.**
- ⚠️ 시험했다가 못 쓴 곳(다시 시험하지 말 것): `bisnis.com`·`kontan.co.id`·`kumparan.com`·`suara.com`·`medcom.id`(item 0), `tekno.kompas.com`·`investor.id`·`jawapos.com`(404), `infokomputer.grid.id`(410), `teknologi.bisnis.com`(403), `ria.ru/science`(404), `ict.moscow`(응답 없음), Republika 이노베이션(최신 글이 9년 전).
- 화면은 **단순 링크 모음이 되지 않게** 이 사이트만의 문단(「왜 병원 행정에 필요한가」)을 함께 싣는다. 그 문단을 지우면 스크랩 페이지가 되어 검색·답변 엔진이 인용할 거리가 없어진다.
- hreflang 은 걸지 않는다(`standalone`). 언어판마다 기사가 완전히 달라 번역 관계가 아니다.
- 일일 루틴(로컬 예약 작업 `daily-update-digest`)의 러시아어 1-1단계·인도네시아어 1-3단계 주제 후보에 이 데이터를 넣었다. **수집된 제목은 주제 힌트일 뿐이고 사실은 원문·1차 자료로 직접 확인**하며, **병원 행정 눈높이로 각을 잡는다**는 조건을 함께 적었다.

### 인도네시아어판 교육·행사 수집처 (2026-09-06 확대)

`/id/events/` — `scripts/fetch-id-events.mjs`. 첫 수집 7건 → 확대 후 16건.

- **PERSI 행사 분류** `682 Info Pelatihan`·`338 Event News` — 분류 자체가 교육·행사라 **주제만 맞으면** 채택한다.
- **PERSI 일반 분류** `683 Berita Kanal PERSI`·`1 Berita Persi` — 행사가 아닌 기사가 대부분이라 **주제 + 행사 조건을 함께** 본다. 실측 683은 100건 중 6건, 1은 100건 중 2건.
- **`src/data/id/news.json`** — 대만어판이 하던 방식인데 인도네시아어판에는 빠져 있었다. 뉴스라 반드시 행사 조건까지 본다.

#### 2026-09-07 재확대 — 7건 → 21건

**Kemenkes를 넣지 못한다던 2026-09-06 기록은 틀렸다.** `/id/berita`가 404라서 빈 페이지를 받은 것을 클라이언트 렌더링으로 오인했다. 실제로는 **Yii 기반 서버 렌더링**이고, 브라우저로 홈에서 링크를 따라가 올바른 경로를 찾았다. 교훈: *"본문이 비어 온다"는 관찰만으로 SPA라고 단정하지 말 것. 경로부터 의심할 것.*

- **Kemenkes 보도자료** — 평소에는 `https://www.kemkes.go.id/id/category/rilis-berita`(46KB, 최신 12건). 카드 구조는 `href="/id/<slug>" class="link"` → `<h4 class="text-20">제목</h4>` → `<time datetime="YYYY-MM-DD">`. ⚠️ **`?page=` 파라미터는 무시된다** — 어느 쪽수를 넣어도 같은 12건이 온다. 그래서 이력은 못 긁는다.
  - **과거분 채우기**: `KEMKES_BACKFILL=1 node scripts/fetch-id-events.mjs` 로 돌리면 목록 대신 RSS(`/id/rss/article/rilis-berita`, 7,919건·**33MB**)를 읽는다. 33MB라 기본 25초 제한을 넘겨서 이 경로만 180초를 준다. **평소에는 절대 켜지 말 것.** 2026-09-07에 한 번 돌려 과거 행사 4건을 채웠다.
  - 필터는 `TOPIC_RE` + **`GATHERING_RE`**(별도 정규식)다. `luncurkan`(출시)·`resmikan`(준공)을 일부러 뺐다 — 보건부 보도자료 대부분이 그 두 낱말이고, 넣으면 참석할 수 없는 제도 발표가 교육·행사 목록에 섞인다(실측: 넣으면 16건, 빼면 4건인데 뺀 4건이 전부 실제로 모이는 자리였다).
- **PORMIKI**(의무기록·보건정보 전문가협회) — `https://www.pormiki.or.id/wp-json/wp/v2/posts`. 글이 13건뿐이지만 **전자의무기록·코딩 교육을 직접 주최하는 단체**라 이 사이트 독자와 정확히 겹친다.

⚠️ **시험했다가 안 쓴 것**(다시 시험하느라 시간 쓰지 말 것):
- **detik.com 검색** — 파싱은 잘 된다(`article.list-content__item`, `d-time` 유닉스 타임스탬프). 그런데 검색어 6개 55건에서 조건 통과 **0건**. 인도네시아 언론은 디지털 의료를 다루면서도 **표제에 행사 낱말을 거의 안 쓴다.** 대만 中央社가 통했던 방식이 여기서는 안 통한다.
- **Eventbrite 인도네시아** — JSON-LD `Event`가 깔끔하게 나오는데(쪽당 17~19건) 웰니스 리트릿·일반 AI 창업 워크숍이라 병원 실무와 안 맞는다.
- **Kemenkes 행사 캘린더**(`/id/agenda-kegiatan/all`) — fullcalendar 인데 내용이 '세계 간질의 날' 같은 **기념일**이라 교육·행사가 아니다.
- **Kemenkes RSS 다른 피드** — `kegiatan-kemenkes`·`artikel-kesehatan`·`kinerja-kemenkes`는 2022~2023에서 멈춰 있다. 살아 있는 것은 `rilis-berita` 하나뿐.
- kompas 검색(선택자 불안정)·tempo(403)·komdigi(403)·loket.com(Event 마크업 없음)·`arssi.or.id`·`perdalin.org`·`asklin.or.id`·`idionline.org`·`ihc.co.id`(응답 없음)·IAKMI(REST 미개방)·`lms.kemkes.go.id`(403)·`plataransehat.kemkes.go.id`(응답 없음)·`siakpel.kemkes.go.id`(3.6KB 껍데기).
- **SNS(인스타그램·X·페이스북)** — 로그인이나 유료 API를 요구하고 자동 수집이 약관에 어긋난다. **우회하지 않는다.**

⚠️ 대만 쪽에서 시험했다가 안 쓴 수집처: **accupass(활동통)** — 서버 렌더링이라 파싱은 깔끔하게 되는데(`href="/event/<ID>"`, `alt="event-banner-<제목>"`, `EventCard_event-time`) **검색 정확도가 낮아** 여섯 개 검색어 전부 AI+의료 조건 통과 0건이었다. **medinfo.org.tw**(台灣醫學資訊學會) — Big5 인코딩에 목록이 스크립트로 그려져 `activity.php` 본문이 비어 온다. **nurse.org.tw** — ASP.NET `arg=` 인코딩 파라미터라 목록 페이지네이션을 안정적으로 못 짚는다.

### 아직 안 만든 것

**blogTw는 여전히 자동 발행 예외에 없다**(CLAUDE.md 참고) — 오너 확인 대기 중.

## 5-6. 언어판 분야 맞추기 (2026-09-06 완료)

오너 지시로 **ja·ru·id·tw 네 판을 한국어판과 같은 12개 분야**로 맞췄다.
홈·소개·블로그·뉴스·정부지원·교육행사·영상·실무팁·입문가이드·용어집·체크리스트·FAQ.
(강의노트는 한국어 회원 전용이라 제외. 일본어판은 補助金・助成金이 정부지원 자리다.)

| 분야 | ja | ru | id | tw |
| --- | --- | --- | --- | --- |
| 뉴스 | CBnews DX면(자동) | Медвестник·Vademecum(자동) | PERSI·ANTARA(자동) | 中央社·科技新報·健康醫療網(자동) |
| 정부지원 | jGrants(자동) | **수동** 법령·기관 창구 | **수동** | **수동** |
| 교육·행사 | **수동** 학회·행정 창구 | **수동** | PERSI 교육분류(자동) | 中央社 검색(자동) |
| 영상 | 자체 12편 + **현지 6편** | 〃 | 〃 | 〃 |
| 팁·가이드·체크리스트 | 기존 | 기존 | 신규 | 신규 |

### 추천 영상 — 그 나라 언어 영상 6편씩 (2026-09-06)

그전까지 네 판 모두 연구소장의 12편(음성 한국어)뿐이었다. 한국어판에는 '다른 채널 추천 영상' 구획이 따로 있는데 다른 판에는 없었다. 네 판에 6편씩 붙였다.

⚠️ **videoId는 반드시 oEmbed로 검증한다.** 오타 하나면 전혀 다른 영상이 걸린다. 절차는 후보 수집(유튜브 검색 페이지 파싱) → oEmbed로 제목·채널 확인 → 사람이 선별이다. 검증 방법:
`https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=<ID>&format=json`
데이터는 `src/data/<lang>/content/videos-local.json`, 로더 주석에 같은 내용을 적어 뒀다.

⚠️ 화면에 **「선정했을 뿐 제휴·후원 관계가 없고, 영상의 주장은 제작자의 것이며 이 사이트가 검증한 사실이 아니다」**라는 안내를 반드시 함께 낸다. 지우지 말 것.

⚠️ 카자흐스탄 채널(Almaty TV·24kz)은 러시아어지만 러시아 제도가 아니라 뺐다. 언어가 같다고 제도가 같지 않다.

### 자동 수집이 안 돼서 수동으로 만든 페이지 (사유를 남겨 둠)

되살아나면 자동화할 수 있으므로 사유를 적어 둔다.

- **ja 교육·행사** — CBnews의 DX·경영·정책 지면 90여 건 중 행사성 AI 기사 0건. 時事メディカル·Yahoo 검색은 서버 렌더가 아니다.
- **ru 교육·행사** — 누적 뉴스 41건 중 행사성 0건. `vademec.ru/events/`는 자사 주최 학회 4개뿐이다.
- **ru 정부지원** — jGrants 같은 공모 API 없음. `ffoms.gov.ru`·`egisz.rosminzdrav.ru`·`gost.ru`는 이 환경에서 접속 자체가 안 된다.
- **ja 뉴스는 반대로 풀렸다** — 후생노동성 RSS 재배포 금지로 오래 보류돼 있었는데, CBnews의 「DX」 지면(`/news/category/dx`)이 병원 행정용 医療DX 전담 지면이라 그대로 쓸 수 있었다. ⚠️ 같은 매체의 `/mgt/hospital-dx/`에는 「PR」 광고 기사가 섞이므로 제목에 PR이 붙은 것은 반드시 뺀다.

### id 교육·행사의 필터를 좁게 잡은 이유

PERSI 교육은 대부분 감염관리(IPCN)·환자안전·CSSD·재무처럼 디지털과 무관한 일반 병원 교육이다. `data`·`teknologi`·`informasi` 같은 흔한 낱말을 넣으면 100건 중 44건이 통과하는데 실제로 맞는 것은 일부뿐이었다. 그래서 **주제를 특정하는 말**(RME·iDRG·INA-CBG·SATUSEHAT·AI·HTA)만 본다. 실측 100건 중 12건 통과.

### 언어판 간 링크 (2026-09-06, 오너 지시)

다섯 판이 **서로를 전부 링크**한다. 각 레이아웃 푸터의 「다른 언어판」 목록이다.

⚠️ **언어판을 새로 만들면 다섯 레이아웃 전부에 추가해야 한다** — `BaseLayout`(한국어), `JaLayout`, `RuLayout`, `IdLayout`, `TwLayout`. 하나라도 빠뜨리면 그 판에서 새 언어판으로 가는 링크가 없어진다(인도네시아어판이 실제로 하루 동안 그랬다). i18n의 `editions` 블록에 언어명을 **그 판의 언어로** 넣고 원어를 괄호로 함께 둔다.

### 대만어판 블로그 자동 발행 (2026-09-06, 오너 지시)

`blogTw`가 CLAUDE.md의 자동 발행 예외에 들어갔다. 이제 다섯 컬렉션 전부(`blog`·`blogRu`·`blogJa`·`blogId`·`blogTw`)가 대상이다. 로컬 예약 작업 SKILL.md에 **1-4단계(대만어판)**를 넣었고, 제목 길이 규칙에 대만어 45자(한자는 글자 폭이 넓다)를 추가했다.

### ⚠️ 레이아웃을 복제할 때 화면 문구까지 확인할 것

TwLayout을 IdLayout에서 복제할 때 헤더 표어가 **인도네시아어 그대로**(`HOSPITAL AI LAB — informasi praktis AI kesehatan`) 남아 대만어판 신설 이후 계속 그 상태였다. i18n을 거치지 않고 레이아웃에 직접 박힌 문자열이라 `tw.*` 치환에도 걸리지 않았다. 복제 후에는 **빌드 산출물의 화면 텍스트를 눈으로 훑어** 다른 언어가 섞이지 않았는지 확인할 것 — `dist/<lang>/index.html`에서 태그를 걷어내고 앞부분을 읽으면 금방 보인다.

### 관리자 대시보드 (2026-09-06 기준 다섯 개)

| 화면 | 다루는 것 |
| --- | --- |
| `/admin/` | 한국어판(블로그·뉴스·영상·강의노트·회원·통계) |
| `/admin-ja/` | 일본어판 콘텐츠 + 보조금 |
| `/admin-ru/` | 러시아어판 콘텐츠 |
| `/admin-id/` | 인도네시아어판 콘텐츠 **(2026-09-06 신설)** |
| `/admin-tw/` | 대만어판 콘텐츠 **(2026-09-06 신설)** |

전부 같은 Supabase 계정으로 로그인하고, 저장은 브라우저에서 GitHub Contents API를 직접 호출한다(base64 커밋 + sha 낙관적 잠금). 전부 `BaseLayout + noindex`이고 사이트맵에서도 빠진다.

**다섯 화면이 서로 링크한다.** 탭 바(`admin-nav`)가 아니라 머리말 아래 `.admin-editions` 목록에 넣었다 — 탭 링크는 `data-tab`으로 그 페이지 안의 패널을 여는 용도라, 다른 페이지 링크를 섞으면 탭 전환이 깨진다.

⚠️ **언어판을 새로 만들면 다섯 관리 화면 전부에 링크를 추가할 것.** 한국어판 관리자에 인도네시아·대만판 링크가 빠져 있어 두 화면으로 들어갈 길이 없던 적이 있다.

### 「다른 채널 추천 영상」 관리 (ja·ru·id·tw)

`videos-local.json`을 관리 화면에서 고칠 수 있다. 다만 **`videoId`는 일부러 편집 불가로 두었다** — 한 글자만 틀려도 전혀 다른 영상이 걸리는데 화면에서는 알아채기 어렵다. 영상 교체는 개발자가 유튜브 oEmbed로 제목·채널을 확인한 뒤 넣는다. 화면에도 그렇게 안내해 두었다.

⚠️ 제목·채널명은 **유튜브에 실제로 표시되는 그대로** 적는다. 보기 좋게 고쳐 쓰면 그 영상이 아닌 것을 소개하는 셈이 된다.

### 아직 관리 화면에서 못 고치는 것

`gov-support.json`(id·tw·ru)과 curated `events.json`(ja·ru)은 아직 패널이 없다. `{meta, notice, checkedAt, items}` 형태라 기존 「본문 페이지」 패널(`{meta, sections}`)로는 다룰 수 없다. 지금은 파일을 직접 고쳐야 한다 — 필요해지면 전용 패널을 만들 것.

## 5-7. 일본어판 실무 가이드·환자용 페이지 (2026-10-31 신설, 오너 지시)

- 새 페이지(모두 `standalone`, hreflang 없음): `/ja/dx-roadmap/`(의료DX 연표), `/ja/calendar/`(제도 캘린더, 자동+수기 혼합), `/ja/mynumber-reception/`(창구 대응), `/ja/cyber-checklist/`(레이와8년도 체크리스트 19항목 해설), `/ja/templates/`(복사용 양식 4종), 허브 `/ja/practice/`(직원용)·`/ja/patients/`(환자용), 환자용 3편 `/ja/patients/{ai-health-consult,ai-in-hospital,mynumber-navii}/`.
- **사실의 출처는 1차 자료를 직접 읽어 확인한 것뿐이다.** 연표 데이터는 `src/data/ja/guides/milestones.ts` 한 곳(항목마다 `src`로 출처 지정, 연표·캘린더가 공유). 핵심 근거는 후생노동성 고시 제370호 「医療情報化推進方針」(2026-09-30 고시, 10-01 적용; PDF 본문을 pdfminer로 추출해 읽음)과 후생노동성 마이나 보험증 FAQ·페이지, 소방청 #7119·Q助 페이지, 2018 의사과장 통지(PDF 본문 확인).
- 환자용 페이지 원칙: 진단·치료 조언 금지, 일반 정보만, 특정 병원·제품 홍보 금지. 「AI 건강상담은 안전/위험」이라고 단정하는 공적 자료는 찾지 못해 단정하지 않는다(WebSearch로 확인). 논문 수치는 초록에서 직접 확인한 것만 싣는다(한국어판 글의 「27~92%」는 초록에서 확인되지 않아 쓰지 않았다).
- 갱신할 때: 방침이 개정되면 milestones.ts와 `CHECKED` 날짜를 다시 확인해 고친다. 체크리스트가 바뀌면 `cyber-checklist.astro`의 항목을 새 PDF와 대조한다. 외부 링크 51개는 2026-10-31에 전부 200/206 확인.
- **2026-10-31 검수·최적화·매일 갱신(오너 지시)**:
  - 정확성 정정: `2026-09-27-densikaruteshare…` 글이 2025-12 법안 단계 보도와 2026 보도를 섞어 「법안에 포함」「특정기능병원 포함」으로 단정하던 것을, 후생노동성 방침(令和7年法 이미 개정)과 CBnews·GemMed 보도의 시점을 나눠 다시 씀(글 끝에 정정 안내). 방침 PDF가 「患者の同意によらず共有可能」라고 적은 점도 반영.
  - 획일성: 새 페이지의 반각 괄호를 전각 `（）`로 통일(기존 코퍼스는 전각이 우세). 옛 블로그 글은 구두점만 바꿔도 `dateModified`가 오늘로 바뀌어 거짓 신선도가 되므로 건드리지 않음. 체크리스트 해설 표의 항목 문장은 원문 체크리스트 문체(상체)를 따라 일부러 「〜している。」로 둔다.
  - AEO/GEO: 새 페이지 6곳에 `Article`(author/publisher/citation/audience)+`FAQPage`(화면에 보이는 Q&A와 동일)와 맨 위 「要点」 답변 박스. 공통 코드는 `src/utils/ja-guide.ts`, `src/components/JaFaq.astro`. `llms.txt`에 일본어판 인용 안내(URL+확인일 병기) 추가.
  - 매일 갱신: `.github/workflows/daily-rebuild.yml`(매일 KST 00:10 deploy 트리거 — 보조금 「あと◯日」 등 빌드 시점 날짜 갱신), `check-ja-links.yml`(매일 KST 03:23, `scripts/check-ja-links.mjs`가 일본어판 외부 링크 약 135개에 접속 → `src/data/ja/link-health.json` → 푸터에 확인일 표시), `/ja/updates/`(실데이터 날짜만으로 최근 45일 신규 목록) + 홈 「直近7日の更新」. ⚠️ 링크 확인에서 HEAD만 404를 돌려주는 사이트(CBnews)와 Range에 416을 돌려주는 사이트(PMDA)가 있어, HEAD 실패 시 GET으로 재확인하고 416은 정상으로 본다. 403·429·5xx·타임아웃은 「死んだ」가 아니라 「未確認」.
  - 한계: 블로그·실무 팁은 사람이 아닌 AI가 써야 해서 기존 로컬 정기 작업(daily-update-digest)이 맡는다(오너 PC가 꺼져 있으면 그날은 비는 것이 알려진 한계). 용어집·FAQ·가이드·체크리스트·운영자 소개는 사실이 바뀔 때만 고치고, 대신 출처 링크를 매일 검증한다.
- **2026-10-31 일본어판 전체 재디자인(오너 지시: 가독성·후킹·전문성·신뢰)**: 청해파 띠·와시 색을 걷어내고 흰 바탕+남색(`ja-refresh.css`, 변수 덮어쓰기는 `:root[data-locale='ja']`로 특이도를 올려야 `locale-theme.css`를 이긴다). 메뉴를 주 6개(홈·블로그·뉴스·실무 가이드·환자용·보조금)+「資料」 2단으로 나눔(`JaLayout`의 `PRIMARY_KEYS`; 순서·표시는 여전히 `nav.json`). 홈은 `ja/index.astro`+`ja-home.css`로 전면 재구성(남색 히어로+「最新の更新」, 실데이터 수치 띠, 「こんなときに」 6개 입구, 新着情報, 補助金, 注目の解説, このサイトの約束, 資料, FAQ). `JaLayout`에 `hero` 슬롯을 추가(전폭 띠용), 홈에서는 빵부스러기를 숨김. ⚠️ 새 CSS를 추가할 때 `main h2` 규칙(locale-theme)과 특이도 싸움이 있으니 `html[data-locale='ja'] main h2.클래스`처럼 쓸 것. 모바일은 메뉴를 가로 스크롤 한 줄로.
- 상단 메뉴에 「실무 가이드」「환자 대상」 추가(`nav.json`·`ja.json` nav). 홈 자료 카드에도 4개 카드 추가.

## 5-8. 대만어판 실무 가이드·환자 코너·재디자인 (2026-10-31 신설, 오너 지시: 일본어판과 같은 방법·순서로, 대만에 맞게)

- **일본어판과 같은 6단계**: ① 수집 확대 ② 실무·환자 콘텐츠 ③ 검수·SEO/AEO/GEO ④ 매일 갱신 체계 ⑤ 홈 재디자인 ⑥ 보고. 대만 제도·용어·기관으로 새로 썼다(번역 아님).
- **수집**: `fetch-tw-news.mjs`에 衛福部 RSS(rss-16-1 焦點新聞·rss-18-1 公告訊息)·食藥署 RSS(rssNews·rssAnnouncement·rssLawMedical) 추가, 中央社 검색어를 6개 더하되 **기본 5개+회차마다 2개 회전·13초 간격**(90초에 7건 한도, 쉬지 않으면 429로 죽는다). `fetch-tw-gov.mjs`(신설, `update-tw-gov.yml`)는 衛福部 公告訊息의 補(捐)助·徵求·申請作業須知·說明會와 食藥署 醫療器材 공고를 `src/data/tw/gov-notices.json`에 쌓는다 — 대만판의 jGrants에 해당. 날짜는 민국력(+1911). 이용 근거는 「政府資料開放授權條款-第1版」(衛福部 cp-81-155-1). `fetch-tw-videos.mjs`(`update-tw-videos.yml`)는 **공영·통신사·정부 채널만**(CHANNEL_ALLOW), 효과 수치(%·倍) 제목 제외. 食藥署·健保署(nhi.gov.tw)는 해외 IP에 HTTP 544/403을 줄 때가 있다 — **봇 차단을 우회하지 않는다**(차단된 항목은 싣지 않고 확인된 범위만 쓴다).
- **새 페이지**(모두 `standalone`): `/tw/dx-roadmap/`(智慧醫療與 AI 規範年表), `/tw/calendar/`, `/tw/nhi-card-reception/`(健保卡就醫櫃檯), `/tw/cyber-checklist/`(법조문 기반 20항목 — 대만에는 일본식 단일 공식 체크리스트가 없어 본 연구소가 정리했음을 화면에 밝힘), `/tw/templates/`, 허브 `/tw/practice/`·`/tw/patients/`, 환자용 3편, `/tw/updates/`. 사실은 `src/data/tw/guides/milestones.ts` 한 곳(항목별 `src`, 보도 기반은 `report: true`). 핵심 근거: 全國法規資料庫(人工智慧基本法 H0160093·資通安全管理法 A0030297·通報辦法 A0030305·分級辦法 A0030304·個資法 I0050021·電子病歷辦法 L0020121·醫療事故預防及爭議處理法 L0020227), 衛福部 생성형 AI 지침 PDF 본문(pdfminer로 추출해 전문 확인), 衛福部 2026-05-26 FHIR 보도자료, 健保署 就醫程序·就醫情境問答集 PDF.
- **미확인이라 쓰지 않은 것**: 私立醫院의 資通安全管理法 特定非公務機關 지정 여부(명단 미확인), 虛擬健保卡의 2026년 현황(2022 보도자료만 확인 — 날짜를 밝히고 확인 요청으로 처리), 「5月 全面 上路」 같은 보도 문구, 個資法 三讀 날짜(법규 이력에 없어 뺌), 대만의 #7119에 해당하는 공적 증상 상담 번호.
- **디자인**: 일본어판과 같은 구조(`tw-refresh.css`·`tw-home.css`·`tw-guide.css`)에 청록 계열 팔레트. `TwLayout`에 주종 2단 메뉴(PRIMARY_KEYS)·`hero` 슬롯·출처 링크 확인일 푸터. 타일 무늬 띠는 걷어냄. ⚠️ 대만어 화면에는 가타카나 중점 「・」을 쓰지 않는다(감사의 foreign-script 경고) — 「、」「｜」「‧」를 쓴다.
- **매일**: `daily-rebuild.yml`(공통), `check-tw-links.yml`(`scripts/check-tw-links.mjs` → `src/data/tw/link-health.json`, 매일 KST 03:43), 새 수집 워크플로 2개.

## 5-11. 영어판(미국) `/en/` (2026-11-06 신설, 오너 지시: 러시아어판 수준의 전체 패리티)

독자는 **미국 병원 행정·간호 리더**다(오너가 미국으로 확정). 다른 언어판처럼 **번역이 아니라 미국 제도를 1차 출처로 새로 조사해 쓴 판**이다. 러시아어판 구조를 복제해 만들었고(`RuLayout`→`EnLayout`, `ru-*.css`→`en-*.css`, 클래스 접두어 `en-`·`th-`·`tg-`), 팔레트만 남색·강철빛 파랑으로 바꿨다. 푸터·hreflang은 여섯 레이아웃(Base·Ja·Ru·En·Id·Tw) 전부에 연결돼 있다.

| 항목 | 위치 | 비고 |
|---|---|---|
| 레이아웃·토큰·CSS | `src/layouts/EnLayout.astro`, `src/styles/en-{tokens,luxe,refresh,home,guide}.css` | TITLE_BUDGET 60(라틴) |
| UI 문구 | `src/i18n/en.json` | 사실 주장은 briefing.md 범위(홈 FAQ의 수집처 문구는 실제 수집기와 일치해야 함) |
| 실무 가이드 | `src/pages/en/{dx-roadmap,data-checklist,documents-checklist,templates,practice,facts,calendar,updates}` | 사실은 `src/data/en/guides/{milestones,facts}.ts` 한곳. 근거는 eCFR 현행 조문(2026-11-03 기준)·연방 관보 API·FDA 페이지를 **실제로 열어 읽은 것만** |
| 환자 코너 | `src/pages/en/patients/*` | 진단·치료 조언 금지, 911 안내 |
| 콘텐츠 JSON | `src/data/en/content/*.json` | guide·checklist·tips·glossary·faq·gov-support·events·nav·videos-meta |
| 글 | `src/content/blog-en/` (컬렉션 `blogEn`, 분류 Research Review·AI Tools·Column·News) | 첫 글 6편(FDA CDS·PCCP·HTI-5, 60일 침해통지·BAA·보안규칙 제안 상태), 시리즈 2개는 `src/data/series-locales.ts`의 `en` |
| 수집 | `scripts/fetch-en-news.mjs`(Fierce Healthcare·Healthcare Dive·Becker's RSS, AI 관련만), `fetch-en-gov.mjs`(연방 관보 API: HHS·FDA·CMS·FTC 규칙·제안규칙), `fetch-en-videos.mjs`, `fetch-ai-digest.mjs en`(TechCrunch·Ars Technica·MIT Tech Review·Wired) | 워크플로 `update-en-{news,gov,videos}.yml`, `update-ai-digest.yml` |
| 점검 | `check-en-links.mjs`(출처 링크), `check-en-laws.mjs`(eCFR versioner로 45 CFR 160·164·170·171·92 최종 개정일 대조 → 푸터) | 워크플로 `check-en-{links,laws}.yml` |

**미국 사실 확인에서 알게 된 것**
- 연방 관보 API는 설명 있는 User-Agent와 인코딩된 쿼리에는 응답하지만 브라우저식 요청은 Cloudflare 확인 화면을 준다. eCFR 전문 API는 `Accept-Encoding: gzip`이 없으면 406이다. `hhs.gov`는 봇에 403이라 HHS 페이지는 출처로 쓰지 않고 eCFR 조문을 인용한다. Healthcare IT News·MobiHealthNews RSS도 Cloudflare 확인 화면이라 수집처에서 뺐다(우회 금지).
- 규제 상태가 2026년에 바뀐 것: FDA CDS 지침 2026년 1월판(최종), ONC **HTI-5 최종 규칙** 2026-10-28 공표·2026-12-28 시행(45 CFR 170.315(b)(11)(iv)~(vi) 삭제), HIPAA 보안규칙 개정안은 2025-01-06 제안 후 최종 규칙을 못 찾음(관보 검색, 2026-11-06). 이 셋은 날짜가 지나면 바뀔 수 있으니 `milestones.ts`의 `CHECKED`와 함께 갱신할 것.
- 주(州)법은 **일부러 다루지 않았다**(캘리포니아 입법 사이트가 봇에 403이라 원문을 못 읽었다). 확인하지 못한 주법 조항을 쓰지 않는다 — 추가하려면 1차 원문부터 열 것.

**후속(2026-11-06, 오너 요청)**: 관리자 화면 `/admin-en/`(admin-ru 복제, 화면은 한국어·저장값은 영어, 다른 관리자 메뉴와 `admin.astro` 카드에 연결)와 AI 심사실 `/en/ai-judge/`(`scripts/ai-judge/lang/en.py` 추가 후 `build.py` 재실행 — 여섯 판 모두 hreflang에 영어판이 들어갔다, 한국 형식 주민번호·휴대전화 탐지는 그대로라 화면에 '한국 형식'이라고 밝힘)를 만들었다.

**자동 발행(2026-11-06, 오너 지시)**: CLAUDE.md 예외에 영어판 `blogEn`을 추가했다(여섯 가지). 조건은 다른 언어판과 같다 — 모든 사실 주장에 1차 출처, 검증 통과 시에만 `draft: false`. 예약 작업 `daily-update-digest`에 1-4-1단계(영어판)를 넣었고, 글 폴더 훅·설정에 `blog-en`을 더했다. 법률·규제 해설은 일반 정보라는 한계와 면책 문구, 출처 검증 규칙은 **지우지 않았다**(오너의 '법적인 부분을 우회' 지시는 이 안전장치를 끄라는 뜻으로 읽지 않고 자동 발행 허용으로만 반영 — 뜻이 다르면 오너가 알려 줄 것).

## 5-13. 2026-11-06 전반 검수·SEO/AEO/GEO 보강
- 검수: 빌드 성공, `audit-site` 오류 0·경고 0(416쪽, 6개 언어판), 영어 워크플로 4개(뉴스·연방 관보·eCFR 개정일·출처 링크) GitHub에서 수동 실행해 전부 성공 확인.
- **사이트맵 누락 발견·수정**: `public/<언어>/ai-judge/`는 Astro 라우트가 아니라 사이트맵에 안 들어가 있었다 → 루트는 `customPages`, 언어판별 사이트맵은 `locale-sitemaps.mjs`의 `STATIC_PAGES`. 새 정적 페이지를 public/에 만들면 여기에도 추가할 것.
- 영어판 제목은 ≤60자·설명은 ≤155자로 정리(길어서 검색 결과에서 잘릴 곳 20곳). 일본어 허브 4곳(블로그·시리즈·팁·영상) 제목에 주제어 추가. AI 심사실 `<title>`은 사이트명이 든 `title_full`로, 구조화 데이터에 `WebApplication`(무료) 추가.
- GEO: 루트 `llms.txt`(6개 언어판 절)와 `ru/id/tw/en/llms.txt`에 AI 심사실 한 줄씩(채점 규칙 공개·같은 코드는 같은 점수 — 인용하기 좋은 고유 도구).
## 5-12. AI 심사실 '이해·인정·공감' 층 (2026-11-06, 오너 지시: 모든 언어판 초고도화)
채점(루브릭 v2.0, 14항목)은 **그대로**다 — 같은 코드는 같은 점수·결과 ID. 결과 화면에 설명 층만 얹었다.
- 문구는 6개 언어를 한 파일에 모은 `scripts/ai-judge/lang/ux.py`(`ux`: 요약·격려·신뢰 근거 등, `help`: 항목별 '왜 중요한가·어떻게 고치나'). `build.py`가 키·자리표시자 불일치를 잡는다. 화면 로직은 `template.html`의 `coachHtml()` 한곳.
- 보이는 것: ① 격려 한 줄+등급별 한 문장 요약(보류 때는 '흔하고 금방 고친다, 지금 발견해 지켰다') ② 다음 등급까지 남은 점수 막대 ③ 잘한 점(만점 항목) ④ 다음에 할 일(점수 증가폭÷난이도 순, 보류면 비밀값 먼저, 파일·줄 근거, 상위 3개+펼치기) ⑤ 이 점수를 믿어도 되는 이유와 한계(+잘못 읽었으면 알려 달라는 링크) ⑥ 같은 브라우저의 지난 점검과의 점수 변화(점수·지문만 localStorage `aiJudgeLast-<loc>`에 저장, 서버 전송 없음).
- 복사 텍스트에도 '다음에 할 일'을 넣었다. 새 항목·점수 규칙을 바꾸면 `help`의 14개 문구도 함께 고칠 것.

## 5-14. AI 심사실 첫 화면 개편 (2026-11-07, 오너 지시: 깔끔·전문적·계속 쓰고 싶게, 사주 프로그램처럼)
- **첫 화면은 업로드와 설명만**(히어로 → 업로드 카드 → '이렇게 읽어 드립니다' 4단계 → 내 점검 기록). 예전에는 점검 폼·자동 분석 리포트·채점 기준 표가 한 페이지에 나열돼 있었고, 시작할 때 샘플이 미리 들어 있었다. 이제 **빈 상태로 시작**한다.
- **결과는 별개 창(dialog)**: 올리면 자동으로 열리고 탭 3개(결과 요약 · 분석 리포트 · 채점 기준). '채점 기준 전체 보기' 링크로 결과 없이도 열 수 있다. 결과는 도장이 찍히고 점수가 올라가는 연출(움직임 줄이기 설정이면 생략), **결과 카드(PNG) 저장**, 지난 점검과의 변화.
- **다시 오고 싶게**: 이 브라우저의 `localStorage`(`aiJudgeHistory[-로케일]`)에 점검 기록(이름·점수·등급·날짜, 코드는 저장 안 함)을 남기고 점수 추이 그래프·재방문 인사를 보여 준다. 서버 전송 없음, '기록 지우기'로 삭제.
- **샘플은 운영자에게 가지 않는다**: 예전엔 '샘플 여부'가 화면 상태라서 입력칸(동의 체크 포함)을 건드리는 순간 샘플이 일반 제출로 바뀌어 Supabase에 올라갔다. 이제 **샘플 파일에 표시를 붙이고 내용이 샘플 원문과 같으면 샘플로 판정**해 전송·기록·동의 요구를 모두 건너뛴다(`isSample()`). 예전에 올라온 샘플 제출은 관리자 목록(`admin-ko`)과 대시보드 집계에서 이름으로 숨긴다(삭제는 하지 않았다).
- 문구는 `lang/ux_page.py`(첫 화면·결과 창)와 `lang/ux.py`(해설 층). 6개 언어판이 한 템플릿을 쓰므로 **한국어판만이 아니라 전 언어판에 같이 적용**됐다.

## 5-15. AI 심사실 '연결 링크 통합 심사' (2026-11-07, 오너 지시: 깃허브·구글 앱스크립트 같은 외부 링크도 함께 분석, 막히면 푸는 법 안내)

- **무엇**: 업로드 카드 안의 "연결된 링크도 함께 심사" 칸(`#linkBox`)에 주소를 넣으면 브라우저가 그 코드를 읽어 **업로드 파일과 하나의 프로그램으로** 채점한다. 서버를 거치지 않는다(전부 브라우저 안).
  업로드한 코드 안에 GitHub·Gist·Apps Script·`*.github.io` 주소가 있으면 "함께 심사" 버튼으로 한 번에 추가할 수 있다(`detectLinks`).
- **읽는 방법**: GitHub 저장소 = `api.github.com/.../git/trees/{ref}?recursive=1` + `raw.githubusercontent.com`(코드·README·package.json·appsscript.json 등, 최대 60개·1.5MB·파일당 200KB, node_modules·dist·min·lock 제외, `/tree/브랜치/폴더` 주소 지원). Gist = gist API. 웹 페이지 = CORS가 열려 있을 때만 본문 읽기. 원격 HTML은 **실행하지 않고** 정적으로만 본다(`f.remote`).
- **한계(Google 쪽 제약, 우회 불가)**: Apps Script **편집기 링크로는 소스를 읽을 수 없다.** `/exec` 웹앱 주소도 대부분 CORS가 막혀 "연결만 확인"까지다. 그래서 Apps Script는 읽지 못한 링크로 두고, 안내문("코드를 파일로 올려 주세요: 편집기에서 .gs/.html 복사, clasp clone ZIP")을 띄운다. 비공개 저장소도 마찬가지(공개 전환 방법 또는 ZIP 업로드 안내).
- **막혔을 때 메시지**(`lang/ux_links.py`의 `guide`, 6개 언어): gh_notfound · gh_rate · gh_nocode · gs_editor · gs_login · gs_cors · gs_unreach · web_cors · web_status · net_fail. 각 항목은 제목 1개 + 풀이 단계 정확히 3개. 링크 목록 안과 분석 리포트의 "통합 심사 범위" 묶음에 같이 뜬다.
- **채점 규칙(RUBRIC v2.1)**: 링크가 하나도 없으면 v2.0과 점수가 같다. 읽지 못한 링크가 있으면 **S 등급을 A로 낮추고**(`f_cap_link`) "심사 범위가 부분적" 안내를 띄운다. 읽은 링크의 코드는 일반 파일과 똑같이 보안·구조·네트워크 점검에 들어간다(네트워크 목록에는 "연결 링크로 코드를 읽음/못 읽음" 표시). 지문(fingerprint)에 링크 현황이 들어가서 링크가 달라지면 같은 결과로 취급하지 않는다.
- **샘플과 분리**: 링크를 추가하면 샘플 파일은 제거된다(샘플과 실제 제출 혼합 금지). 링크 변경으로 결과 창이 이미 한 번 떴으면 창을 다시 띄우지 않고 제자리에서 갱신한다(`QUIET`).
- **동의 문구**: "보내는 항목"에 '연결한 링크에서 읽어 온 코드 포함'을 명시했다(6개 언어 `consent_lines[1]`). 제출 시 서버로 가는 것은 기존과 같은 올린 파일 + 읽어 온 코드.
- **GitHub 비로그인 API는 시간당 60회**(IP 기준). 초과하면 `gh_rate` 안내가 뜬다. 판 페이지에는 CSP 메타가 없어 막히지 않지만, 나중에 `src/utils/site.ts`의 CSP를 심사실에 적용하면 `connect-src`에 `api.github.com`(이미 있음)·`raw.githubusercontent.com`을 더해야 한다.
- **수정 위치**: `scripts/ai-judge/template.html`(`Linked sources` 구역)·`style.css.part`(`.linkbox` 이하)·`lang/ux_links.py`·`build.py`(`UXL`). 생성물(`public/**/ai-judge/index.html`)은 직접 고치지 않는다.

## 5-16. 2026-11-07 SEO/AEO/GEO 재점검 (오너 지시: 구글 SEO 전체 + AEO·GEO 다시)

- **재측정**: Bing `site:` 결과에 이 도메인 0건(엉뚱한 도서관 사이트만 나옴), Brave는 429(우회 안 함), WebSearch '병원 AI 연구소 hospital-ai-lab.com'에는 GitHub 저장소만 나오고 사이트는 안 나옴 → **병목은 여전히 색인·외부 링크**(오너 몫: 서치 콘솔·Bing 웹마스터·네이버 수집 요청, 외부 프로필 링크). 사이트 안 장치는 그대로 천장.
- **dist 전수 정적 분석**(일회성 스크립트, 미커밋): 제목·설명 중복 0, 캐노니컬·뷰포트·OG 이미지·JSON-LD 파싱 전부 정상, 글 BlogPosting 필드(headline·날짜·author·image·publisher·mainEntityOfPage·speakable 등) 전부 있음, 이미지 크기 속성 누락 0, 내부 링크 슬래시 일관, llms.txt·llms-full.txt 안 링크·앵커 죽은 것 0.
- **실제로 찾은 구멍 하나 — 사이트맵 lastmod 누락**: 410개 URL 중 181개(44%)가 lastmod 없이 나갔다. 일본어·러시아어·인도네시아어·대만어·영어 글 약 150편, 5개 언어 시리즈, 점검표 상세, AI 심사실 6개 페이지. `src/utils/git-lastmod.mjs`가 한국어 글만 원본(.md)을 찾았기 때문. `/<언어>/blog/<slug>` → `src/content/blog-<언어>/<slug>.md`, 목록·카테고리 → 그 폴더, 시리즈 → `src/data/series.ts`, `/checklist/<slug>` → `src/data/checklists.ts`, AI 심사실 → `public/**/ai-judge/index.html` 매핑을 추가해 **전 URL lastmod 보유**로 만들었다(거짓 날짜 대신 git 실제 수정일).
- **GEO**: AI 심사실 구조화 데이터(WebApplication)에 `featureList` 5개 항목 추가(6개 언어, 연결 링크 통합 심사 포함). `llms.txt`(루트 6개 절 + ru/id/tw/en)의 AI 심사실 줄에 'GitHub·Gist·웹 링크 코드도 함께 심사' 한 문장씩.
- **서치 콘솔 실측(오너 제공, 2026-11-07 내보내기)**: 커버리지 — 구글 색인 279쪽(10-23 기준, 8/14 73쪽에서 꾸준히 증가), 미색인 36쪽(noindex 3·404 1·발견됨 19·크롤링됨 13; URL 목록은 미확인). 실적(최근 3개월, 11-04까지) — 클릭 204·노출 7,049·CTR 2.89%·평균 순위 7.7(1페이지권). 국가별 클릭 한국 107·일본 65(순위 9.8)·러시아 11·대만 9·인도네시아 5·미국 1(노출 1,338, CTR 0.07%). 최다 노출 검색어는 일본어 'ai 医療用語'(291)와 변형들, 최다 노출 페이지는 `/ja/glossary/`(756). 결론: **색인이 아니라 검색 수요(롱테일)와 클릭률이 한계**. 이에 맞춰 용어집 제목·설명을 검색어 어순('AI 医療用語', '의료 AI 용어·약어')에 맞춤. 노출이 큰 자동 목록(`/news/`·`/gov-support/`·`/youtube/`)은 순위 5~10인데 클릭 0~4 — 제목·설명은 이미 명확해 건드리지 않음.
- 잡히지 않아도 되는 것: 구글·네이버 인증 파일(`/ja/googlefd…html`, `naver…html`)은 canonical·JSON-LD가 없는 게 정상(사이트맵 제외).

## 5-17. 영어판(인도) `/in/` (2026-11-07 신설, 오너 지시: "인도판도 만들어줘" — 질문에 영어(인도)·전체 패리티로 답함)

인도네시아판(`/id/`)이 아니라 **India** 판이다. 영어판(미국) `/en/`을 복제해 만든 **영어(인도)** 판이며(hreflang `en-IN`, `InLayout`, 컬렉션 `blogIn`, 글 폴더 `src/content/blog-in/`, 데이터 `src/data/in/`, 스타일 `src/styles/in-*.css`의 변수 접두어 `--in-`, 청록·사프란 팔레트), **번역도 미국판 복사도 아니다.** 글·사실은 인도 1차 문서에서 새로 썼다.

**읽은 1차 문서(2026-11-07)**: CDSCO `Medical Devices Rules, 2017` PDF, CDSCO `Guidance Document on Medical Device Software`(Doc No. CDSCO/MD/GD/MDSW/01/2026, 62쪽; CDSCO 공지 목록에서 릴리스 날짜 2026-07-21), DPDP법 2023 관보 전문(PRS 호스팅 `Digital_Personal_Data_Protection_Act,_2023.pdf`, 관보 CG-DL-E-12082023-248045), ICMR AI 윤리지침 2023 PDF. 로컬 사본·정리는 세션 스크래치패드에 있었고 저장소에는 없다.

**막혀서 쓰지 못한 것(우회 금지)**: meity.gov.in·pib.gov.in·indiacode.nic.in·legislative.gov.in·abdm.gov.in·mohfw.gov.in·niti.gov.in은 이 환경에서 HTTP 403, cert-in.org.in·main.mohfw.gov.in은 연결 불가. 그래서 **DPDP 규칙(2025)과 조항별 시행일, ABDM, CERT-In 지침, 원격의료 지침은 싣지 않았다.** 검색 결과에 나오는 시행 일정 숫자는 2차 출처라 쓰지 않았다. 규칙 본문을 읽을 수 있게 되면 `src/data/in/guides/{milestones,facts}.ts`의 'DPDP 시행일' 항목과 침해 신고 기한부터 채울 것.

| 항목 | 위치 | 비고 |
|---|---|---|
| 레이아웃·UI | `src/layouts/InLayout.astro`, `src/i18n/in.json` | hreflang: 자기 `en-IN`, 미국판 `en` 상호 연결. 여섯 레이아웃 전부에 `inPath`·푸터 링크 추가 |
| 실무 가이드 | `src/pages/in/{dx-roadmap,data-checklist,documents-checklist,templates,practice,facts,calendar,updates}` | 사실은 `src/data/in/guides/{milestones,facts}.ts` 한곳. 환자 코너는 `patients/`(기록 열람 페이지는 근거를 못 읽어 만들지 않음) |
| 글 | `src/content/blog-in/` 6편(CDSCO 소프트웨어 지침 3·DPDP 2·ICMR 1), 시리즈 `device-status`·`data-and-ethics`(`src/data/series-locales.ts`의 `in`) | 분류 Research Review·AI Tools·Column·News |
| 수집 | `scripts/fetch-in-news.mjs`(ET HealthWorld·Express Healthcare·Medical Dialogues RSS), `fetch-in-gov.mjs`(CDSCO 공개 공지 목록에서 의료기기·소프트웨어 관련), `fetch-in-videos.mjs`, `fetch-ai-digest.mjs in`(Analytics India Magazine·YourStory) | 워크플로 `update-in-*.yml`(분 오프셋을 미국판과 다르게) |
| 점검 | `check-in-links.mjs`(출처 링크), `check-in-laws.mjs`(근거 문서 4건의 Last-Modified·길이·ETag 지문 비교 → 푸터) | HEAD가 403/405라 1바이트 Range GET으로 읽음 |
| AI 심사실 | `scripts/ai-judge/lang/in.py`(루피 ₹, en 복제) + `ux*.py`의 `['in']` | `build.py` 재실행으로 `public/in/ai-judge/` 생성 |
| 관리자 | `src/pages/admin-in.astro`(admin-en 복제), 다른 관리자 화면·`admin.astro` 카드에 연결 | |

**주의할 점**
- **cdsco.gov.in은 이 환경에서 IPv6로만 응답**했다(IPv4는 시간 초과, 연결에 7~10초). Node 기본 fetch는 10초에 포기하므로 수집·점검 스크립트는 `https.get`+`autoSelectFamily`+긴 시도 시간제한을 쓴다. **GitHub Actions 러너는 IPv4뿐일 수 있어** CDSCO 수집·지문 점검은 CI에서 실패하고 기존 파일을 유지할 수 있다(스크립트는 실패해도 기존 결과를 지킨다). 며칠 돌려 보고 계속 실패하면 오너에게 알릴 것.
- **자동 발행 예외(CLAUDE.md)에 인도판은 없다.** 오너가 확대 지시하기 전엔 예약 작업(`daily-update-digest`)에 넣지 않는다. 이번 6편은 PR 머지로 발행된다.
- 최종 지침 PDF는 **MDSW**(Medical Device Software)라는 용어를 쓰고 SaMD/SiMD 구분은 초안에만 있다. 초안 문구를 최종본 것처럼 옮기지 말 것(실제로 한번 고쳤다).
- 새 자동화 `in`을 더했으므로 `audit-site.mjs`·`site-health-check.mjs`·`locale-sitemaps`·`git-lastmod`·`og/[...route].ts`·`locale.ts`에 `in`이 들어갔다. 언어판을 또 추가하면 이 목록을 따라갈 것.

## 5-18. 영어판(싱가포르) `/sg/` (2026-11-14 신설, 오너 지시: "싱가포르판을 만들어줘. 가능한한 한국어판과 가장 유사하게 메뉴를 넣으면 돼")

인도판 `/in/`을 복제한 **영어(싱가포르)** 판이다(hreflang `en-SG`, `SgLayout`, 컬렉션 `blogSg`, 글 폴더 `src/content/blog-sg/`, 데이터 `src/data/sg/`, 스타일 `src/styles/sg-*.css`의 변수 접두어 `--sg-`, 인도판과 같은 팔레트). 번역도 인도판 복사도 아니다. **인도 내용은 전부 싱가포르 1차 문서로 새로 썼다.** 메뉴는 한국어판에 가깝게 연재 시리즈·용어 사전·FAQ·체크리스트·AI 프로그램 심사까지 넣었다(`src/data/sg/content/nav.json`; 강의노트는 다른 언어판처럼 없다).

**읽은 1차 문서(2026-11-14, 전문 다운로드 후 pdftotext)**: HSA GL-04-R4(소프트웨어 의료기기 생애주기 지침, 2025-12), GL-07-R2(SaMD 위험 분류·CDSS, 2025-07), GN-37-R1(변경관리 프로그램, 2024-12), 보건부 AIHGle 2.0(2026-03), PDPC 데이터 유출 지침(2021-03-15 개정본), MHA 995 안내. 사실은 `src/data/sg/guides/{milestones,facts}.ts` 한곳.

**읽지 못해 쓰지 않은 것(우회 금지)**: Singapore Statutes Online(sso.agc.gov.sg)이 자동 요청에 HTTP 403 — **PDPA·Health Products Act·Healthcare Services Act의 조문 번호는 법에서 직접 인용하지 않았다**(가이드가 말하는 만큼만). PDPC AI 자문 지침, HSA 사이버보안 지침 GL-10, Synapxe(403), Healthcare IT News·OpenGov Asia(403). 검색 결과·법무법인 요약의 숫자는 쓰지 않았다.

| 항목 | 위치 | 비고 |
|---|---|---|
| 레이아웃·UI | `src/layouts/SgLayout.astro`, `src/i18n/sg.json`, `src/i18n/growth.ts`의 `sg` | 일곱 레이아웃 전부에 `sgPath`·푸터 링크, 한국어판은 `alternates.sg` |
| 실무 가이드 | `src/pages/sg/{dx-roadmap,data-checklist,documents-checklist,templates,practice,facts,calendar,updates}` | 환자 코너는 AIHGle 6.9·8.3을 근거로(PDPA 권리 페이지는 근거를 못 읽어 만들지 않음) |
| 글 | `src/content/blog-sg/` 6편, 시리즈 `device-status`·`governance-and-data`(`src/data/series-locales.ts`의 `sg`) | 시리즈는 글 3편 이상이어야 빌드가 통과한다 |
| 수집 | `scripts/fetch-sg-news.mjs`(Straits Times·CNA RSS에서 AI+보건), `fetch-sg-gov.mjs`(HSA 지침 문서 목록), `fetch-sg-videos.mjs`, `fetch-ai-digest.mjs sg` | 워크플로 `update-sg-*.yml`(분 오프셋을 인도판과 다르게). 뉴스는 AI+보건 조건이라 비는 날이 많다 |
| 점검 | `check-sg-links.mjs`, `check-sg-laws.mjs`(근거 문서 5건의 Last-Modified·길이·ETag 지문) | `link-health.json` 일부가 '확인 불가'로 나오면 동시 접속 4개 때문일 수 있다 |
| AI 심사실 | `scripts/ai-judge/lang/sg.py`(S$) + `build.py`의 `CODES`, `ux*.py`의 `['sg']` | `python build.py`로 `public/sg/ai-judge/` 생성 |
| 관리자 | `src/pages/admin-sg.astro`, 다른 관리자 화면·`admin.astro` 카드에 연결 | |

**주의할 점**
- **자동 발행 예외(CLAUDE.md)에 싱가포르판은 없다.** 오너가 확대 지시하기 전엔 예약 작업(`daily-update-digest`)에 넣지 않는다. 이번 6편은 PR 머지로 발행된다.
- 복제 스크립트의 `'in'` → `'sg'` 치환이 `"in"` JSON 키(예: `editions.in`)와 `growth.in`·`COLLECTION.in` 같은 **점 접근자**를 건드리거나 놓쳤다. 새 언어판을 또 만들면 `audit-site.mjs`의 `localeOf` 정규식과 `og:locale`, `checklist-related.ts`, `growth.ts`부터 확인할 것.
- JS `String.replace`의 치환 문자열에 `$'`가 있으면 "일치 뒤 나머지"로 해석돼 파일이 망가진다(`'S$'` 때 실제 발생). 통화 기호는 `split/join`으로 바꿀 것.
- 새 자동화 `sg`를 더했으므로 `audit-site.mjs`·`site-health-check.mjs`·`locale-sitemaps`·`og/[...route].ts`·`locale.ts`에 `sg`가 들어갔다.

## 5-19. 필리핀어판 `/ph/` (2026-11-14 신설, 오너 지시: "필리핀어판을 만들어줘. 한국어판과 가장 유사하게 메뉴, 각 메뉴 항목을 비우지 말고 최대한 크롤링해 최소 10개는 최신으로")

싱가포르판 `/sg/`을 복제한 **필리핀어(Filipino)** 판이다(hreflang·html lang `fil-PH`, `PhLayout`, 컬렉션 `blogPh`, 글 폴더 `src/content/blog-ph/`, 데이터 `src/data/ph/`, 스타일 `src/styles/ph-*.css`의 `--ph-`). UI·본문·데이터는 전부 필리핀어(영어 기술용어 병용)로 새로 썼다. **예외: AI 심사실(`public/ph/ai-judge/`)은 영어 UI**(번역 분량 때문; 통화만 ₱).

**읽은 1차 문서(2026-11-14)**: LawPhil 전문 — RA 9711(FDA법: 의료기기 정의에 "software" 포함, 제10조 금지행위 (j)·(k)), RA 10173(개인정보법: 제3·11·12·13·14·16·18·20·21·30조), RA 10175(사이버범죄법, 승인일만), RA 11223(UHC법 제36조 건강정보시스템); ASEAN Guide on AI Governance and Ethics(2024, PDF; 7원칙·4개 구성요소·human-in-the-loop·automation bias). 911 번호는 The Manila Times 보도.

**막혀서 쓰지 못한 것(우회 금지)**: fda.gov.ph·doh.gov.ph·privacy.gov.ph(NPC)·dict.gov.ph·officialgazette·senate/congress·psa·pia.gov.ph·undp — 전부 이 환경에서 HTTP 403(또는 연결 불가). **그래서 FDA 고시(SaMD 등록 범위), NPC 권고·IRR(유출 통지 시한 72시간 등), DOH 행정명령은 싣지 않았다.** 제20조(f)는 "promptly"만 있고 시한이 없다고 그대로 썼다.

| 항목 | 위치 | 비고 |
|---|---|---|
| 레이아웃·UI | `PhLayout.astro`, `src/i18n/ph.json`, `growth.ts`의 `ph` | 아홉 레이아웃 전부에 `phPath`·푸터 링크(`fil-PH`), 한국어판은 `alternates.ph` |
| 실무 가이드 | `src/pages/ph/{dx-roadmap,data-checklist,documents-checklist,templates,practice,facts,calendar,updates}` | 사실은 `src/data/ph/guides/{milestones,facts}.ts` 한곳 |
| 글 | `blog-ph/` 10편(FDA법 2·UHC법 1·개인정보법 5·ASEAN 가이드 2), 시리즈 `device-status`(3)·`data-and-governance`(7) | 시리즈는 3편 이상 |
| 수집 | `scripts/fetch-ph-news.mjs`(Google News RSS+Rappler·Philstar·BusinessWorld, 인자 `digest`면 일반 AI 동향), `fetch-ph-gov.mjs`(PhilHealth·WHO Philippines 소식), `fetch-ph-videos.mjs` | 워크플로 `update-ph-*.yml`(분 오프셋 다름). 2026-11-14 시드: 뉴스 19·digest 74·소식 14·영상 10 |
| 점검 | `check-ph-links.mjs`, `check-ph-laws.mjs`(근거 문서 5건 지문) | |
| 관리자 | `admin-ph.astro` + 다른 관리자 화면 연결 | |

**함정(이번에 겪은 것)**
- **Bash 도구 안의 `node - <<'EOF'`에서 `\b`가 백스페이스 문자(0x08)로 바뀌어 정규식이 조용히 깨졌다**(영상 수집기가 `daysAgo`를 못 읽어 후보 0건). 정규식을 고칠 땐 Write 도구로 스크립트 파일을 만들고 `String.fromCharCode(92)`로 역슬래시를 넣거나, 고친 뒤 0x08이 남았는지 검사할 것.
- YouTube 검색 헤더에 `Accept-Language: fil-PH`를 주면 조회수·게시일이 필리핀어로 와서 파싱이 실패한다(`en-PH` 사용).
- 필리핀 의료·AI 영상은 적어 `RECENT_DAYS`를 3~4년으로, 조회수 하한을 50으로 낮췄다. 채널은 허용 목록(방송·보건 기관)만.
- **자동 발행 예외(CLAUDE.md)에 필리핀어판은 없다.** 오너가 확대 지시하기 전엔 draft + PR.

## 5-20. 전 언어판 '의료 기술·논문' 메뉴 (2026-11-14, 오너 지시: "각 언어판에 메뉴 추가, 해당 국가의 수술 술기·신약·질환 논문을 최근 1년 이내로 크롤링")

9개 판(ko·ja·ru·id·tw·en·in·sg·ph) 모두에 `research` 메뉴·페이지를 더했다(한국어판 `/research/`, 나머지 `/<언어판>/research/`, 9개가 서로 hreflang 상호참조). 데이터는 `src/data/research/<언어판>.json`, 화면 문구는 `src/data/research/strings.ts`(9개 언어), 본문은 `src/components/ResearchView.astro`.

- **수집기** `scripts/fetch-research.mjs`(워크플로 `update-research.yml`, 매주 월 UTC 03:23): PubMed E-utilities로 소속(Affiliation)에 그 나라가 들어간 논문 중 최근 365일을 수술 술기·신약 치료제(1~3상·무작위대조)·질환(전국 코호트·등록·유병률) 3갈래로 각 12건, ClinicalTrials.gov API v2로 그 나라에 시험 장소가 있고 최근 365일 안에 시작한 약물 시험 12건. 제목·저널·날짜·저자·링크만 복사(초록·본문 금지).
- 함정: PubMed `sortpubdate`는 **인쇄본 호 날짜라 미래(2027-03 등)일 수 있어** 온라인 게재일(`epubdate`) 우선·오늘 이후 제외로 고쳤다. ClinicalTrials.gov의 한국 이름은 `Korea, Republic of`가 아니라 `South Korea`(3건 vs 489건). 아직 시작 안 한 시험(미래 시작일)은 제외.
- 'standalone' 레이아웃은 hreflang을 내지 않아 상호참조 검수가 실패한다 — 이 페이지들은 standalone을 쓰지 않는다.
- 소속 검색은 저자 한 명이라도 그 나라면 잡힌다("그 나라 논문" ≠ 전체 연구가 그 나라에서 수행). 화면에 명시했고, 효능·안전성 보증이 아니라는 문구를 넣었다.

## 5-21. 영어판(UAE) `/ae/` (2026-11-15 신설, 오너 지시: "UAE 판 페이지를 만들어보자. 빠뜨리지 말고, 지금까지 지시한 대로 한 번에 완벽하게")

싱가포르판 `/sg/`을 복제한 **영어(UAE)** 판이다(hreflang·html lang `en-AE`, `AeLayout`, 컬렉션 `blogAe`, 글 폴더 `src/content/blog-ae/`, 데이터 `src/data/ae/`, 스타일 `src/styles/ae-*.css`의 `--ae-`, 시간대 +04:00, 통화 AED). 번역도 복사도 아니다. **싱가포르 내용은 전부 UAE 1차 문서로 새로 썼다.** 메뉴는 한국어판에 가깝게(`src/data/ae/content/nav.json`).

**읽은 1차 문서(2026-11-15, 전문)**: 아부다비 보건부(DoH) AI 정책(Policy/AI/0.9, 2018), 두바이보건청(DHA) AI 정책(DHA/HISHD/PP-09), DoH 보건정보교환(Malaffi) 정책(2020), DoH 표준·지침 — 디지털 제품 거버넌스(2026-03), 데이터 접근(2026-01), 데이터 공유·상호운용(2025-12), 데이터 보관·유지(2025-12), 분석·보고(2026-04), 의료기기 보고 v2(2026-07), 의료기기 사이버보안 지침(2026-11). 사실은 `src/data/ae/guides/{milestones,facts}.ts` 한곳.

**읽지 못해 쓰지 않은 것(우회 금지)**: 연방 법령 포털 uaelegislation.gov.ae(자동 요청에 HTTP 403) — **연방법 제2호/2019(보건 ICT)·연방 법령 제45호/2021(개인정보 보호법)의 조문은 직접 인용하지 않고 u.ae 포털이 설명하는 만큼만**(DoH 문서가 "연방법이 정한다"고 한 것은 '문서가 말한다'로 표기). 보건예방부(MOHAP) 의료기기 등록 규정, ADHICS, 두바이 NABIDH 정책은 읽지 못해 싣지 않았다. **응급 전화번호는 1차 출처를 못 읽어 싣지 않았다**('지역 응급 번호로 전화').

| 항목 | 위치 | 비고 |
|---|---|---|
| 레이아웃·UI | `src/layouts/AeLayout.astro`, `src/i18n/ae.json`, `growth.ts`의 `ae` | 열 개 레이아웃 전부에 `aePath`·푸터 링크, 한국어판은 `alternates.ae` |
| 실무 가이드 | `src/pages/ae/{dx-roadmap,data-checklist,documents-checklist,templates,practice,facts,calendar,updates}` + 환자 코너 | 항목마다 근거 조항 표기. 조항 번호는 읽은 만큼만(하위 번호를 모르면 상위 절까지) |
| 글 | `blog-ae/` 8편, 시리즈 `ai-policy-and-risk`(3)·`data-devices-incidents`(5) | 카테고리 AI Tools 75% |
| 수집 | `scripts/fetch-ae-news.mjs`(보조), **광폭 수집기 `ae`**(`wide-sources.mjs`: The National·Gulf News·Arab News·Tahawul Tech RSS + **구글 뉴스 검색 RSS를 UAE 매체 허용 목록으로 거른 것**), `fetch-ae-gov.mjs`(**DoH 표준 RSS** 50건, 제목·코드·날짜·링크만), `fetch-ae-videos.mjs`, `fetch-ai-digest.mjs ae` | 워크플로 `update-ae-*.yml`(분 오프셋 다름). 2026-11-15 시드: 뉴스 27·digest 56·DoH 표준 50·영상 11·논문 12×4 |
| 점검 | `check-ae-links.mjs`, `check-ae-laws.mjs`(근거 문서 10건의 Last-Modified·길이·ETag 지문) | |
| AI 심사실 | `scripts/ai-judge/lang/ae.py`(AED) + `build.py`, `public/ae/ai-judge/` | `py scripts/ai-judge/build.py`로 전 언어 재생성(hreflang 줄이 바뀐다) |
| 관리자 | `admin-ae.astro` + 다른 관리자 화면 연결 | |

**주의할 점**
- **구글 뉴스 검색 RSS 지원을 `wide.mjs`(`gnews: true`·`allow`·`rename`)와 `fetch-ai-digest.mjs`에 넣었다.** UAE 매체 자체 RSS에는 AI+의료 기사가 주간 10건에 못 미쳐서다. 항목마다 `<source>`가 원 매체이고 허용 목록(`UAE_OUTLETS`)에 있는 것만 받는다. 링크는 구글 뉴스 주소(클릭하면 원문). 뉴스 페이지 문구에 "구글 뉴스 검색을 거쳐 모은다"고 밝혔다.
- DoH 서버는 연속 접속 뒤 TLS를 끊는다(ECONNRESET·schannel 핸드셰이크 실패) — 수집기에 재시도(4회, 점증 대기)를 넣었다. 몇 분 뒤엔 다시 된다. 사이트 RSS의 날짜는 `+0400` 자정이라 UTC로 바꾸면 하루 앞당겨지므로 +4시간을 더해 날짜만 자른다.
- Healthcare Asia·Hospital Management는 UAE 한정 매체가 아니라 `ae` 출처에서 뺐다(아시아·세계 기사가 섞임).
- 영상은 YouTube 검색(`gl=AE`)에서 허용 채널(보건 당국·방송·통신사·DoH 주최 행사 채널 등)만 받는다. UAE 의료 AI 영상은 조회수가 낮아 완화 기준(1100일·100회)으로 11건을 채웠다. 병원·기업 채널은 광고 위험으로 제외.
- **자동 발행(오너 지시 2026-11-15)**: CLAUDE.md 예외에 `blogAe`·FAQ를 넣었고 예약 작업 `daily-update-digest`에 1-4-3단계(UAE)를 더했다. 훅 `allow-content-write.cjs`에도 `blog-ae/`·`blog-in/`·`ae/content/faq.json`을 추가했다(blog-in은 인도 단계가 이미 있었는데 훅에 빠져 있었다).
- 새 자동화 `ae`를 더했으므로 `audit-site.mjs`·`site-health-check.mjs`·`locale-sitemaps`·`og/[...route].ts`·`locale.ts`·`ViewCounts.astro`(`sg`·`ph`·`ae` 조회수 표시 추가)에 `ae`가 들어갔다.

## 5-22. 영어판(아일랜드) `/ie/` (2026-11-15 신설, 오너 지시: "아일랜드판 페이지를 만들어보자. 빠뜨리지 말고, 지금까지 지시한 대로")

UAE판 `/ae/`을 복제한 **영어(아일랜드)** 판이다(hreflang·html lang `en-IE`, `IeLayout`, 컬렉션 `blogIe`, 글 폴더 `src/content/blog-ie/`, 데이터 `src/data/ie/`, 스타일 `src/styles/ie-*.css`의 `--ie-`, 시간대 Europe/Dublin, 통화 €). 번역도 복사도 아니다. **UAE 내용은 전부 아일랜드·EU 1차 문서로 새로 썼다.** 메뉴는 한국어판에 가깝게(`src/data/ie/content/nav.json`).

**읽은 1차 문서(2026-11-15, 전문)**: HIQA 보도자료 'HIQA publishes first National Guidance…'(2026-07-29)와 2026-01 의견수렴 초안 PDF(55쪽), 보건부 AI for Care 2026-2030 PDF(drugsandalcohol.ie 사본; 문서에 발행일 없음), EU AI 법·GDPR·MDR의 **관보 원문(EU 출판청 CELLAR에서 `Accept: application/pdf|xhtml+xml`로 받음 — EUR-Lex 본 사이트는 봇 확인 화면(HTTP 202)이라 우회하지 않고, 공식 기계 접근 경로인 CELLAR를 썼다)**, DPC 'AI, Large Language Models and Data Protection'(2024-07-18), HPRA 병원용 페이지 3종(개요·보고·현장 안전 시정조치). 사실은 `src/data/ie/guides/{milestones,facts}.ts` 한곳.

**읽지 못해 쓰지 않은 것(우회 금지)**: **HIQA 최종 지침 PDF**(안내 페이지가 HTTP 503, 파일 주소 미확인 — 최종 내용은 보도자료로만, 세부는 초안이라고 표시), 아일랜드 법률(Data Protection Act 2018, Regulation of AI Bill 2026 — 하원·상원 통과 여부는 HIQA 보도자료의 '상원 7월 15일 통과'만 인용하고 제정 여부는 미확인), HSE AI Implementation Framework, MDCG 지침, HPRA 독립형 소프트웨어 가이드, gov.ie(403). MDR은 2017년 관보 원문이므로 이후 개정·통합본은 미확인(글에 명시). EU AI 법의 적용일(2026-08-02, 제6조(1)은 2027-08-02)은 '관보 게재 기준'이며 디지털 옴니버스 등 이후 개정은 읽지 않았다.

| 항목 | 위치 | 비고 |
|---|---|---|
| 레이아웃·UI | `IeLayout.astro`, `src/i18n/ie.json`, `growth.ts`의 `ie` | 열한 개 레이아웃 전부에 `iePath`·푸터 링크(`en-IE`), 한국어판은 `alternates.ie`; IeLayout은 `aePath`로 UAE판 연결 |
| 실무 가이드 | `src/pages/ie/{dx-roadmap,data-checklist,documents-checklist,templates,practice,facts,calendar,updates}` + 환자 코너 | 항목마다 근거 조항 표기. '캘린더'는 HIQA 소식(RSS+뉴스 목록) |
| 글 | `blog-ie/` 8편, 시리즈 `ai-governance-and-rules`(4)·`data-devices-incidents`(4) | AI Tools 75% |
| 수집 | 광폭 수집기 `ie`(`wide-sources.mjs`: Irish Independent·TheJournal.ie·RTÉ·Medical Independent·IMT·Hospital Professional News·Irish Tech News RSS + **구글 뉴스 검색 RSS를 아일랜드 매체 허용 목록으로 거른 것, 기간 400일**), `fetch-ie-gov.mjs`(HIQA RSS 10건 + 공개 뉴스 목록 2쪽), `fetch-ie-videos.mjs`, `fetch-ai-digest.mjs ie`(구글 뉴스 허용 목록을 판별 설정 `gnewsAllow`로 분리) | 워크플로 `update-ie-*.yml`(분 오프셋 다름). 2026-11-15 시드: 뉴스 20·digest 42·HIQA 27·영상 11·논문 12×4 |
| 점검 | `check-ie-links.mjs`, `check-ie-laws.mjs` | **지문은 안정적인 PDF 2건(HIQA 초안·AI for Care)만**. HIQA·DPC·HPRA 웹페이지는 요청마다 ETag·길이가 달라 거짓 '변경' 표시가 나서 뺐다 |
| AI 심사실 | `scripts/ai-judge/lang/ie.py`(€) + `build.py` | `py scripts/ai-judge/build.py` |
| 관리자 | `admin-ie.astro` + 다른 관리자 화면 연결(admin-ae·admin-ie는 sg·ph 링크도 보강) | |

**주의할 점**
- 아일랜드는 병원 AI 보도가 적어 90일 기준으로는 뉴스 10건이 안 찼다 → 구글 뉴스·의료 매체의 `maxAgeDays`를 400일로 늘렸다(페이지 문구에 '약 1년'을 밝힘). 같은 수집기에서 `HSE`가 러시아 HSE University·건강안전환경(HSE)으로 오염되는 질의가 있어 매체 허용 목록으로 거른다(영상은 `HSE` 단독 일치를 허용하지 않음).
- 복제 후 일괄 치환에서 `en-AE`→`en-IE`가 IeLayout의 UAE 링크까지 바꿨다. 새 판을 또 만들면 레이아웃의 상대 판 링크 hreflang을 반드시 확인할 것.
- UAE판 `ae.json` 홈 FAQ가 실제 수집처와 다른 매체명을 적고 있던 것을 같은 날 바로잡았다(CLAUDE.md '수집처 문구' 규정).
- **자동 발행(오너 지시 2026-11-15)**: CLAUDE.md 예외에 `blogIe`·FAQ를 넣었고 예약 작업 `daily-update-digest`에 1-4-4단계(아일랜드)를 더했다. 훅 `allow-content-write.cjs`에도 `blog-ie/`·`ie/content/faq.json`을 추가했다.

## 5-23. 프랑스어판 `/fr/` (2026-11-15 신설, 오너 지시: "프랑스어판 페이지를 만들어보자. 빠뜨리지 말고, 지금까지 지시한 대로 … main에 반영하고, 자동발행도 포함해줘")

아일랜드판 `/ie/`를 복제한 **프랑스어** 판이다(hreflang·html lang `fr-FR`, `FrLayout`, 컬렉션 `blogFr`, 글 폴더 `src/content/blog-fr/`, 데이터 `src/data/fr/`, 스타일 `src/styles/fr-*.css`의 `--fr-`, 시간대 Europe/Paris, 통화 €). 번역도 복사도 아니다. **아일랜드 내용은 전부 프랑스·EU 1차 문서로 새로 썼다.** 프랑스어 조판: `: ; ? ! »` 앞·`«` 뒤는 줄바꿈 없는 공백(NBSP; 생성 스크립트가 처리하고 .astro/.ts 코드 안은 일반 공백).

**읽은 1차 문서(2026-11-15)**: CNIL 'IA et santé : développer et évaluer des systèmes d'IA en conformité avec la réglementation'(2026-03-05)·CNIL 공개협의 안내 페이지(2026-03-05, 협의는 2026-04-16 종료)·**HAS–CNIL 공동 지침 초안 PDF**(작업 문서 2026-02-16, 12 fiches, 권고 3단계)·CNIL 2025-07-22 페이지, EU AI 법·RGPD·의료기기 규정(RDM)의 **프랑스어 관보 원문**(EU 출판청 CELLAR에서 `Accept: application/pdf`/`application/xhtml+xml` + `Accept-Language: fra`; EUR-Lex 본 사이트는 봇 확인이라 우회하지 않음).

**2026-12-08 갱신**: HAS–CNIL 지침 발행본(2026-11-27, 11 fiches)이 나왔다. 읽은 것은 CNIL 안내 페이지 `https://www.cnil.fr/fr/ia-en-soins-guide-has-cnil`와 요약본 `https://www.cnil.fr/sites/default/files/2026-11/synthese_ia_en_contexte_de_soin.pdf`이며 전문 PDF `https://www.cnil.fr/sites/default/files/2026-11/guide_ia_en_contexte_de_soin.pdf`도 읽었다(pdftotext). 같은 날 프랑스어판 안내 페이지·용어·FAQ·점검표를 발행본 기준으로 바꾸고, 2026-11-15~16 글 8편은 본문을 두고 맨 위에 갱신 안내를 달았으며, 연표의 초안 항목은 이력으로 남겼다.

**읽지 못해 쓰지 않은 것(우회 금지)**: **Légifrance**(건강공중보건법·정보와 자유 법; 건강공중보건법 L.1111-4·L.4001-3·L.5212-2는 지침 초안이 '그렇게 인용한 대로'만 적음), **HAS·ANSM 페이지**, 2024 이후 EU 개정. 법률·규제 해설은 일반 정보이며 법률 자문이 아니다.

| 항목 | 위치 | 비고 |
|---|---|---|
| 레이아웃·UI | `FrLayout.astro`, `src/i18n/fr.json`, `growth.ts`의 프랑스어 블록 | 열두 개 레이아웃 전부에 `frPath`·푸터 링크(`fr-FR`), 한국어판은 `alternates.fr`; og:locale `fr_FR` |
| 실무 가이드 | `src/pages/fr/{dx-roadmap,data-checklist,documents-checklist,templates,practice,facts,calendar,updates}` + 환자 코너 | 항목마다 근거 조항 표기. '캘린더'는 CNIL 소식(RSS) |
| 글 | `blog-fr/` 8편, 시리즈 `gouvernance-et-regles`(4)·`donnees-dispositifs-incidents`(4) | 카테고리 Outils IA 위주 |
| 수집 | 광폭 수집기 `fr`(`wide-sources.mjs`: **구글 뉴스 검색 RSS를 프랑스 매체 허용 목록(`FR_OUTLETS`: Le Monde·Le Figaro·franceinfo·Les Echos·Le Parisien·Libération·Numerama·ZDNet France·Le Quotidien du Médecin·DSIH·Infirmiers.com 등)으로 거른 것**), `fetch-fr-gov.mjs`(CNIL RSS), `fetch-fr-news.mjs`, `fetch-fr-videos.mjs`(유튜브 검색, 채널 허용 목록, 영어 라벨 파서 때문에 `hl=en`) | 뉴스 37·AI 동향 43·CNIL 10·영상 16건으로 시작 |
| 점검 | `check-fr-links.mjs`, `check-fr-laws.mjs` | 지문은 안정적인 **HAS–CNIL 초안 PDF**만(웹페이지는 요청마다 ETag가 달라 거짓 '변경'이 난다) |
| AI 심사실 | `scripts/ai-judge/lang/fr.py`(€, UI는 영어 — 필리핀판 선례) + `build.py` | `py scripts/ai-judge/build.py`; html lang은 audit 기준상 `fr-FR` |
| 워크플로 | `check-fr-laws`·`check-fr-links`·`update-fr-gov`·`update-fr-news`·`update-fr-videos` + `update-ai-digest.yml`의 fr | cron 분 단위를 다른 판과 겹치지 않게 분산 |
| 관리자 | `admin-fr.astro` + 다른 관리자 화면 연결 | |

**주의할 점**
- 복제 후 일괄 치환 사고: 도메인 `.ie`가 `.fr`로 바뀌어 존재하지 않는 도메인이 생기고(hiqa.fr 등), `en-IE`→`en-FR`가 남았다. 새 판을 또 만들 때는 치환 뒤 **잔재 검색(국가명·기관명·도메인·`en-XX`)**과 `facts/index.astro`의 `SRC` 키(아일랜드 키가 남아 빌드 실패)를 확인할 것.
- `audit-site.mjs`가 og:locale·html lang·제목 폭(78)을 잡아 줬다. 프랑스어 제목은 길어지기 쉬워 78 이내로 줄여야 한다.
- **자동 발행(오너 지시 2026-11-15)**: CLAUDE.md 예외에 `blogFr`·FAQ를 넣었고 예약 작업 `daily-update-digest`에 1-4-5단계(프랑스어)를 더했다. 훅 `allow-content-write.cjs`에도 `blog-fr/`·`fr/content/faq.json`을 추가했다.

## 6. 이 프로젝트에서 배운 것들 (반복하지 않으려고 적어 둠)

- **언어판 토큰 CSS를 복제할 때 클래스 이름까지 바꿀 것 (2026-09-06).** `tw-tokens.css`를 `id-tokens.css`에서 복제하면서 변수(`--id-` → `--tw-`)와 로케일(`[data-locale='id']` → `'tw'`)만 바꾸고 **클래스 이름(`.id-shell`·`.id-nav`·`.id-header` 등 43곳)을 그대로 두었다.** 레이아웃 마크업은 `.tw-*`를 쓰는데 CSS는 `.id-*`를 겨냥해, **대만어판 전 페이지가 헤더·메뉴줄·2단 레이아웃 없이 글머리표 목록으로만 나왔다.** 신설 이후 계속 그 상태였고 오너가 화면을 보고 알려 줘서 발견했다.
  - **왜 늦게 잡았나**: 토큰과 `[data-locale='tw'] body` 규칙은 제대로 바뀌어 있어서 **폰트·본문색·페이지 자체 `<style>`로 넣은 `.tw-card`는 정상**이었다. 확인한 것이 하필 그 세 가지였고, 스크린샷이 이상한 것을 보고도 "로딩 중"으로 넘겼다.
  - **자동 검사로는 안 잡힌다**: hreflang·내부링크·JSON-LD·제목 길이 검사는 전부 통과한다. CSS가 실제로 걸리는지는 **화면을 눈으로 보거나 `getComputedStyle`로 구조 요소(nav·header·shell)를 찍어 봐야** 한다.
  - **점검법**: `dist/_astro/*.css`에서 `[data-locale=<lang>] .<다른언어>-` 를 찾으면 바로 나온다. 언어판별 컴파일 선택자 수(현재 네 판 모두 24개)를 비교하는 것도 빠르다.

- **XML 주석 안에 연속 하이픈(`--`)을 넣지 말 것 (2026-09-06).** 일본어 RSS 스타일시트 주석에 CSS 변수명을 `--ja-font`로 적었더니 XSL 전체가 파싱 실패해 브라우저에서 **백지**가 됐다. 피드 XML 자체는 정상이라 **빌드도 통과하고 링크 검사도 통과한다** — 브라우저로 실제 열어 보고서야 드러났다. 정적 검사로는 안 잡히는 종류라, `public/`에 넣는 XML/XSL은 손댈 때마다 XML 파서로 검증하고(`xml.dom.minidom.parseString`) 브라우저로 한 번 열어 볼 것.

- **레이아웃 prop이 화면 링크와 검색엔진 선언을 겸하면 조용히 틀린 신호가 나간다 (2026-09-06).** 일본어·러시아어·인도네시아어 블로그 글 23편이 전부 `hreflang="ko" -> /blog/`(한국어 목록)와 `x-default -> /blog/`를 내보내고 있었다. 언어판마다 주제가 다른 독립 집필이라 짝이 되는 한국어 글이 없는데, 상단 언어 전환 링크를 목록으로 보내려고 넘긴 `koPath="/blog/"`가 hreflang에도 그대로 쓰였기 때문이다. `/blog/`는 되짚어 가리키지 않아 상호참조가 깨졌고, 인도네시아어 글은 x-default까지 한국어 목록을 가리켰다. **빌드도 성공하고 화면도 멀쩡해서 드러나지 않았다.** 세 레이아웃에 `standalone` prop을 추가해 짝 없는 페이지는 hreflang을 아예 안 내도록 고쳤다. 탐지법 둘: (a) **HTML의 hreflang과 사이트맵의 `xhtml:link`가 어긋나면 둘 중 하나가 틀린 것** — `@astrojs/sitemap`은 경로가 맞는 페이지끼리만 묶으므로 이 글들엔 alternate를 안 붙이고 있었다. (b) 검수는 소스가 아니라 **`dist/**/*.html`을 파싱해 상호참조를 양방향으로** 확인한다.

- **수집기 날짜 정규식에 `\d{2}`를 쓰지 말 것 (2026-09-06).** `fetch-ru-news.mjs`의 Vademecum 파서가 일·월을 두 자리로 강제해, 그 매체가 한 자리로 쓰는 날짜(`4.09.2026`)를 못 읽고 **매달 1~9일 기사를 통째로 버리고** 있었다. 건너뛸 뿐 오류를 안 남겨 워크플로는 계속 `success`였고, "8/30 이후 새 기사가 없다"를 이상하게 여겨 소스 페이지를 직접 열어 보고서야 찾았다. 러시아어판 블로그가 9/1~9/4 빈 것과도 연결된다. **날짜는 `(\d{1,2})`로 열고 `padStart`로 보정**하고, 새 수집기는 한 자리 날짜로 단위 검증할 것. 점검: `grep -n 'd{2}' scripts/fetch-*.mjs`.

- **Node가 PATH에 없을 수 있다**: `.claude/run-npm.cmd` 래퍼로 절대경로 실행(§2).
- **PowerShell 5.1 큰따옴표 버그**: git commit 메시지에 큰따옴표를 넣으면 인자가 깨져 커밋이 실패한다. 커밋 메시지에 큰따옴표를 쓰지 말 것(작은따옴표나 낫표 「」 사용).
- **GitHub Pages 배포가 가끔 실패한다**: "Deployment failed, try again later"가 간헐적으로 뜬다. 같은 run을 반복 rerun하기보다 `gh workflow run deploy.yml`로 새로 실행하는 편이 더 잘 통한다.
- **preview_screenshot 툴이 자주 타임아웃난다**: 사이트 문제가 아니라 툴 자체 문제. `preview_eval`(getComputedStyle 등)·`preview_snapshot`·`preview_inspect`로 대체 검증할 것.
- **무인 예약 세션은 승인 창에 걸리면 영영 멈춘다**: 예약 작업이 "실행됐다"고 기록되는데 결과물이 없으면 십중팔구 도구 승인 대기다. 해결은 `.claude/settings.json`의 permissions.allow에 그 도구를 사전 등록하는 것(§4-2 참조).
- **GitHub 예약(cron)은 크게 못 믿는다**: 예약 횟수의 상당 부분이 실행되지 않거나 9~13시간 늦게 돈다. 특정 시각 보장이 필요하면 예약을 촘촘히 여러 개 걸고 스크립트를 멱등(변경 없으면 아무것도 안 함)하게 만들 것.
- **Astro 스코프드 스타일은 `innerHTML`로 넣은 요소에 안 먹는다**: admin.astro처럼 목록을 JS로 그리는 페이지는 `<style is:global>`을 써야 한다(안 그러면 `.btn.ghost` 같은 규칙이 무시되고 전역 기본 스타일로 떨어진다).
- **`hidden` 속성은 같은 요소에 `display:` CSS가 걸려 있으면 무시된다**: 작성자 CSS(`form { display:flex }` 등)가 브라우저 기본 `[hidden]{display:none}`보다 우선이라, JS로 hidden을 붙여도 요소가 계속 보인다. ai-apps 라이트박스(07-10)와 login 페이지의 "새 비밀번호 설정" 카드(07-11)에서 두 번 실제 발생. **2026-07-12에 `global.css`에 `[hidden] { display:none !important; }` 전역 가드를 넣어 원천 차단했으니 이제 페이지마다 따로 넣을 필요는 없다.**
- **`curl`이 403·401을 줘도 죽은 링크가 아닐 수 있다**: Claude·Perplexity·Unsplash·Pexels·Make는 curl에 봇 차단으로 403/401을 주지만 브라우저에서는 멀쩡하다. 반대로 Adobe Express는 curl에서 연결 자체가 실패(000)했지만 정상이었다. **링크 검증은 curl로 1차만 거르고, 이상한 코드가 나오면 반드시 브라우저로 확인할 것**(2026-07-16 실무 팁 링크 42개 검증에서 확인).
- **JSX(.astro)에서 `<a>` 태그 안에 줄바꿈을 두면 그 공백까지 밑줄이 그어진다**: `<a>\n  {label}\n</a>`처럼 쓰면 앞뒤 공백이 링크 텍스트에 포함된다. 링크는 `<a href={..}>{label}</a>`로 붙여 쓸 것(tips/[no].astro 참고).
- **스크린샷 도구(`computer` action:screenshot)가 자주 30초 타임아웃난다**: 사이트 문제가 아니라 도구 문제. `javascript_tool`로 `getComputedStyle`·DOM 값을 직접 읽어 검증하는 편이 빠르고 확실하다.
- **Astro 컴포넌트의 `<details>`로 "데스크톱은 항상 펼침" 흉내내지 말 것**: 최신 Chrome이 닫힌 `<details>`의 자식(요약 제외)을 `content-visibility`로 강제 숨겨 CSS `display:block`으로도 못 되돌린다. 토글이 필요하면 버튼+JS로 만들 것.
- **정적 사이트에는 진짜 파일 접근 제어가 없다**: `public/`에 넣은 건 전부 공개된다. "로그인한 사람만 다운로드"가 필요하면 Supabase Storage의 비공개 버킷 + RLS를 써야 한다(AI로 만든 앱 기능이 이 패턴).
- **비밀값(GitHub 토큰 등)을 사이트 코드나 localStorage에 하드코딩하지 말 것**: 정적 사이트는 방문자 전원에게 코드가 공개된다. 서버(Supabase) + RLS만이 실제 방어선이다.
- **크롤러는 "지면 상단 헤드라인 영역"을 놓치기 쉽다**: 메디칼타임즈 수집기가 `newsListWrap` 이후만 읽어, 그 위 `listTop_wrap`(최신 기사가 배치되는 헤드라인 블록)을 통째로 빠뜨리고 있었다. 헤드라인에 걸린 기사는 아래 일반 목록에 중복해 나오지 않아 **영영 수집되지 않는다**. 나흘간 "새 기사 없음"으로 조용히 지나간 원인이었다(2026-07-20 수정). **"소스가 조용하다"는 판단은 반드시 소스 원문을 직접 확인하고 내릴 것** — 같은 눈으로 두 번 보면 놓친 것을 또 놓친다.
- **CDATA는 태그를 지우기 전에 벗겨야 한다**: `stripTags`가 `<[^>]+>`로 태그를 먼저 지우면 `<![CDATA[제목]]>` 전체가 한 덩어리로 매칭돼 제목이 빈 문자열이 된다. 보건복지부 RSS가 0건으로 나오던 원인(2026-07-20).
- **정부 사이트(.go.kr)는 GitHub Actions 러너에서 간헐적으로 연결이 끊긴다**: 보건복지부가 러너에서만 `UND_ERR_CONNECT_TIMEOUT`으로 실패했다(국내 PC·다른 해외 인프라에서는 정상). 완전 차단은 아니고 간헐적이므로 **재시도 + 대체 경로(https/http, www 유무)**로 흡수한다. 한 수집원이 실패해도 나머지는 계속 진행하고, 전부 실패할 때만 기존 파일을 지키며 중단하도록 짤 것.
- **검색어를 넓히면 필터의 숨은 허점이 드러난다**: 영상 수집기의 주제 필터가 주제어(`병원|의료|요양`…)만 보고 AI 여부는 확인하지 않았다. 검색어가 전부 클로드 중심일 때는 문제가 없었지만 `병원 인공지능` 같은 넓은 검색어를 넣자 「요양병원의 잠든 노인들(추적60분)」 같은 AI 무관 다큐가 통과했다. **필터를 넓힐 때는 기존 조건이 무엇을 전제하고 있었는지 함께 볼 것**(2026-07-20).
- **구조화 데이터는 화면에 보이는 사실만 마크업해야 한다**: 구글은 비가시 콘텐츠 마크업을 정책 위반으로 본다. 2026-07-27에 저자 Person JSON-LD(실명·학력)를 넣고 `/about/` 화면에는 안 넣은 상태가 잠깐 있었는데, push 전에 발견해 화면 표시를 함께 넣어 해소했다. **JSON-LD를 고치면 대응하는 화면 블록도 같이 고칠 것.**
- **`@astrojs/rss`의 `lastBuildDate`에 빌드 시각을 쓰면 안 된다**: 이 사이트는 뉴스 수집으로 하루에도 여러 번 배포돼, 내용이 안 바뀌어도 피드가 갱신된 것처럼 보인다. 최신 글 발행일을 쓴다.
- **Supabase 무료 요금제는 파일당 50MB가 절대 상한이다**(공식 문서로 확인, 실측으로도 재현: 50MB 성공/51MB 거부). 버킷의 `file_size_limit`을 그보다 크게 설정해도 서버가 조용히 50MB에서 막는다 — 오류가 "파일 형식" 문제처럼 보여도 실제로는 용량 문제일 수 있으니 먼저 파일 크기부터 의심할 것. 올리려면 유료 요금제 전환이 유일한 방법이다.

## 7. 주요 파일 지도

```
src/
├── pages/
│   ├── index.astro, about.astro, contact.astro, privacy.astro
│   ├── blog/index.astro, blog/[id].astro   # 목록에 카테고리 필터(순수 JS)
│   ├── news.astro          # AI 뉴스 (메디칼타임즈·병원신문 자동 수집)
│   ├── gov-support.astro   # 정부 지원사업 (2026-07-20 신설, 자동 수집)
│   ├── events.astro        # AI 교육·행사 (2026-07-27 신설, 자동 수집)
│   ├── youtube.astro       # 추천 영상 — 연구소장 제작분이 위, 각 섹션 6개까지만 보이고 더보기로 펼침
│   ├── tips.astro          # 실무 팁 카드 목록 (2026-07-16 신설)
│   ├── tips/[no].astro     # 실무 팁 상세 (/tips/1/ ~ /tips/10/)
│   ├── notes.astro         # 강의노트 (회원 전용, Supabase)
│   ├── ai-apps.astro       # AI로 만든 앱 (2026-07-22 비공개 처리 — 메뉴·홈·검색에서 뺐고 직접 주소로만 접근. Supabase Storage, 파일 형식 제한 없음·최대 50MB — 요금제 절대 상한)
│   ├── glossary.astro, faq.astro, checklist.astro, guide.astro   # 입문 가이드 4종
│   ├── login.astro / signup.astro   # 회원 기능(Supabase, 구글 OAuth 포함)
│   ├── admin.astro          # 관리자 대시보드 (이메일+비번 로그인 하나로 통합, §3)
│   ├── rss.xml.js, robots.txt.ts    # robots.txt는 파일이 아니라 이 라우트가 생성함
│   ├── search/[shard].json.ts       # 메인 사이트 검색의 색인(빌드할 때마다 새로 만들어짐, §5-30)
├── content/blog/            # 블로그 글(마크다운). 현재 16편(매일 자동 발행으로 계속 늘어남)
├── data/                    # research.ts, glossary.ts, faq.ts, checklist.ts, guide.ts,
│                             # tips.ts(실무 팁 — 링크 포함), news.json,
│                             # recommended-videos.json, gov-programs.json(정부 지원사업), events.json(AI 교육·행사),
│                             # notified-posts.json(알림 발송 이력)
├── layouts/BaseLayout.astro # 헤더(로고 SVG·모바일 메뉴)·푸터(2열+사이트맵)·다크모드·OG
├── components/              # PostCard, ResearchIcon, SiteSearchBox·SiteSearchResults(메인 검색창·결과)
├── search/                  # 메인 사이트 검색 엔진·낱말 모음·화면 (§5-30)
├── styles/global.css        # 디자인 토큰(색·그림자·타이포·간격) — 2026-07-12 전면 개편
└── utils/site.ts            # 사이트 상수·크리덴셜(한 곳에서 관리)
.claude/agents/               # planner·writer·reviewer·builder·maintainer (git에 있음)
.claude/skills/               # new-post·maintenance·update-page (git에 있음)
.claude/settings.json         # 무인 예약 세션용 도구 사전 허용 (git에 있음 — §4-2)
supabase/                    # setup.sql(재실행 안전, 이거 하나만 유지) + SETUP-GUIDE.md
scripts/                     # fetch-news.mjs·fetch-videos.mjs·fetch-gov-programs.mjs·fetch-events.mjs·gen-assets.mjs
│                            # search-lab/(검색 시험 문제와 점수 도구, §5-30)
public/                      # favicon, og-default.png, fonts/pretendard-subset/(동적 서브셋 92개 청크)
src/assets/fonts/            # 통짜 Pretendard — OG 이미지 생성 전용(빌드 때만 읽힘, 배포 안 됨)
```

> **예약 작업은 저장소 안이 아니라 `C:\Users\a\.claude\scheduled-tasks\`에 있다**
> (`daily-blog-post/`, `site-health-check/`). git에 없으므로 새 컴퓨터에서 재생성 필요(§4-2·4-3).

## 7-1. 상단 메뉴 구성 (2026-07-27 기준, 10개)

홈 · 소개 · 블로그 · AI 뉴스 · 정부 지원사업 · AI 교육·행사 · 강의노트 · 추천 영상 · 실무 팁 · 입문 가이드

- **'AI로 만든 앱'을 메뉴에서 뺐다(오너 지시 2026-07-22, 비공개 처리).** 상단 메뉴·홈 피드·입문가이드 링크에서 제거하고 `noindex`+사이트맵 제외했다. **페이지(`/ai-apps/`)·관리자 업로드 기능·Supabase 데이터는 그대로 살아 있다** — 직접 주소로만 접근되며 언제든 되돌릴 수 있다(공개 노출 5곳 복구). 자세한 위치는 그 커밋 참조.
- **메뉴 개수 10개 유지가 오너 결정(2026-07-20)이다.** 07-22에 'AI로 만든 앱'을 비공개로 내려 9개가 됐다가, 07-27에 'AI 교육·행사'가 들어와 다시 10개가 됐다. **10개를 넘기려면 오너에게 확인할 것.**
- **문의는 상단 메뉴에서 뺐다**(2026-07-12, 메뉴 밀도 완화). 페이지(`/contact/`)와 주소는 그대로 살아 있고, 푸터 사이트맵과 홈 하단 밴드로 들어간다.
- 용어사전·FAQ·체크리스트는 상단에 없다 — 입문 가이드의 "더 볼 자료"와 푸터 사이트맵에서 연결한다.

## 8. 현재 미완료 · 오너 확인 필요 (2026-07-16 기준)

- [x] ~~**네이버 SMTP 앱 비밀번호 재발급**~~ — 2026-07-16 완료. 새 앱 비밀번호로 `naver-smtp.xml` 재생성 + 실제 발송 확인.
- [ ] (오너 확인 필요) **`cyhodr-dotcom` 계정의 정체**: 이사 때 이 컴퓨터에 이 GitHub 계정이 로그인돼 있어 push가 403으로 막혔다. gh는 BuminAI로 다시 로그인해 해결했지만, 이 계정이 오너의 다른 계정인지 제3자 것인지는 확인되지 않았다. 브라우저 쪽에도 남아 있을 수 있다.
- [ ] **`setup.sql` 재실행**: 홈 화면 "이어지는 소식"에 강의노트가 뜨려면 비회원에게 제목·날짜만 공개하는 정책이 필요하다(본문은 계속 회원 전용). Supabase SQL Editor에 `setup.sql`을 다시 붙여넣고 Run 하면 적용된다. **안 해도 사이트는 정상**이고 블로그·AI 앱만 표시된다.
- [ ] **새 글 이메일 알림(Resend)이 아직 한 번도 동작한 적 없음**: GitHub 저장소에 `RESEND_API_KEY`·`SUPABASE_SERVICE_ROLE_KEY`가 등록되지 않아 배포 때마다 조용히 건너뛴다(사이트 배포 자체는 정상). 2026-09-13부로 `site-health-check.yml`(§4-1-2)의 주간 점검 보고 메일도 같은 시크릿을 쓰도록 만들어 놨으니, 등록하면 둘 다 한 번에 켜진다. 켜려면 `supabase/SETUP-GUIDE.md` 4-1 참고.
- [x] ~~**site-health-check 로컬 예약 작업이 5주간 조용히 멈춰 있었음**~~ — 2026-09-13 GitHub Actions(`site-health-check.yml`)로 이관해 해결(§4-1-2). 네이버 SMTP(`send-report.ps1`·`naver-smtp.xml`)는 더 이상 쓰지 않음.
- [ ] **검색엔진 사이트맵 제출**: 네이버 서치어드바이저·구글 서치 콘솔에서 소유확인 후 `sitemap-index.xml` 제출 여부 확인.
- [ ] **관리자 비밀번호**: 변경 완료했는지 확인.
- [ ] (선택) 개인정보 처리방침 보호책임자 실명 기재 여부 검토.
- [x] **소개 페이지 약력 타임라인**: 2026-11-09 오너 지시로 '종합병원 17년·기획 7년'을 전 언어판에서 삭제(약력 섹션·사이드바 경력 줄·구조화 데이터·llms.txt·글 4편).
- [x] ~~(오너 결정 대기) **상단 메뉴 추가 축소**~~ — 2026-07-20 오너 결정: **10개로 유지**(축소하지 않음). §7-1 참조.
- [ ] (오너 확인 필요) **정부 지원사업에 시·도 자치단체 추가**: 현재 보건복지부·한국보건산업진흥원·정보통신산업진흥원(NIPA, 2026-08-20 추가)·대한병원협회를 수집한다. 자치단체 17곳은 사이트 구조가 제각각이라 개별 파서가 필요하고, 중앙·지방을 한 번에 주는 **기업마당/공공데이터포털 오픈API는 오너 명의 회원가입 후 인증키 발급**이 필요하다(키는 GitHub Secrets에 넣어야 함). 발급해 주면 붙일 수 있다.
- [ ] (후속 조사 필요) **러시아어판 지원사업 자동화**: jGrants급 공개 API를 못 찾았다. 러시아 연방/지역 보조금 포털에 병원 대상 공개 신청형 프로그램이 있는지 별도 조사 필요(§5-3 참조).
- [ ] (오너 확인 필요) **러시아어판 메뉴 개수 정책**: 한국어판은 10개 상한이 오너 결정 사항이다(§7-1). 러시아어판도 같은 상한을 적용할지 확인 필요 — 현재는 6개(홈·소개·용어집·FAQ·체크리스트·가이드).

- [x] **AI 프로그램 심사실 5개 언어판(2026-10-24)**: `/ai-judge/`(ko)·`/ja/ai-judge/`·`/ru/ai-judge/`·`/id/ai-judge/`·`/tw/ai-judge/`는 **생성물**이다. 화면·채점 로직은 `scripts/ai-judge/template.html` 한 곳, 언어별 문구는 `scripts/ai-judge/lang/{ko,ja,ru,id,tw}.py`에 있고, `python scripts/ai-judge/build.py`가 다섯 파일을 만든다(빠진 키·자리표시자 불일치는 빌드 스크립트가 잡는다). `public/**/ai-judge/index.html`을 직접 고치지 말 것. 새 문구를 더하면 다섯 언어 파일에 같은 키를 모두 넣는다. 제출(Supabase) 로직·보관 1개월·동의 문구는 모든 언어판이 같다(저장되는 등급 글자는 관리자 화면이 한국어라 전 언어에서 한국어로 고정). 메뉴는 각 언어 `src/data/<lang>/content/nav.json`의 `aiJudge` 항목. **심사 기준 v2.0(2026-10-28, 오너 위임으로 전면 재설계)**: ① 먼저 심사 대상 확인 — 실행되는 코드가 있는 프로그램만 채점하고 PDF·문서·이미지·화면만 있는 HTML은 '심사 대상 아님'(점수·제출 없음). ② 필수요건(비밀값·개인정보 노출)은 점수와 무관하게 등급 보류. ③ 14개 항목 100점(안전성 35·신뢰성 30·사용성 15·유지보수 10·이식성 10)을 올린 코드의 분석 결과(`M`)로만 계산 — 프로그램명·제출자·소속·설명서·답변은 `score()`가 읽지 않는다. ④ 심사위원 3명 제도는 폐지(단일 공개 기준). ⑤ 등급 상한: 실행 오류 시 B 이하, 실제 실행 검사를 못 하면 S 불가. ⑥ 결과 ID = SHA-256(코드+기준 버전) 앞 12자리, 같은 코드면 항상 같은 ID·점수. 기준을 바꾸면 `RUBRIC_VER`을 올릴 것. HTML 안의 JS 문자열에 `<!--`를 단독으로 쓰면 HTML 파서가 스크립트를 삼키니 `'<!'+'--'`처럼 쪼갠다. ⚠️ `supabase/setup.sql`을 아직 실행하지 않았다면 전 언어판의 제출이 실패한다(결과 화면은 정상).

## 9. 반드시 지키는 원칙

- **사실 검증 절대 원칙**: 모든 사실 주장에 객관적 출처. 할루시네이션 금지. 조금이라도 의심되면 싣지 않는다. (CLAUDE.md 참조)
- **누구나 이해하기 쉽게 쓴다**: 전문·통계 용어는 풀어서 설명. 블로그·소개 등 모든 글에 공통 적용.
- 저자 관련 사실은 briefing.md에 있는 것만.
  - **저자 표기는 「경제학박사(Ph.D.) CAi」(2026-12-16 오너 지시, 실명 삭제). 학력(통계학 석사·경제학 박사)은 2026-07-27 오너 지시로 공개 전환**했다(SEO/GEO 작업).
    현재 `/about/` 화면, JSON-LD(SchemaOrg.astro), `llms.txt` 세 곳에 나간다. 근거는 briefing.md에 기록됨.
  - **SAS KOREA 수상 이력은 계속 비공개.** 위 공개 전환의 승인 범위가 아니었다. 공개하려면 오너에게 따로 확인할 것.
  - ⚠️ 구조화 데이터·llms.txt는 검색엔진·AI가 기계 수집하므로, 되돌려도 외부 캐시·학습분은 남을 수 있다.
- 새 글은 draft로 시작 → 브랜치 + PR → 오너 머지가 기본. 단, 예약 자동 발행 글은 사실 검증 통과 시 예외적으로 바로 발행(§4-2). 커밋 메시지는 한국어, 큰따옴표 금지(§6).

### 5-9. 인도네시아어판 실무 가이드·환자 코너·매일 갱신 (2026-10-31, 오너 지시: 대만어판과 같은 방법으로)
- 새 페이지: `/id/{dx-roadmap,rme-checklist,cyber-checklist,calendar,templates,practice,updates}/`, `/id/patients/{index,ai-health-consult,ai-in-hospital,hak-rekam-medis}/`. 홈 전면 재구성(`id-home.css`·`id-refresh.css`·`id-guide.css`, 진한 적색 팔레트). 메뉴는 주종 2단(`IdLayout` PRIMARY_KEYS).
- 사실의 출처는 JDIH Kemenkes/Komdigi 원문 PDF·HTML을 직접 읽은 조문만(UU 17/2023 Pasal 4·276·345~351, PP 28/2024 Pasal 966, Permenkes 24/2022 Pasal 9·12·20~22·26·29·30·39·45, UU 27/2022 Pasal 4·5~14·20·30·32·35~40·46·56·57·74, Kepmenkes 951/2026). `src/data/id/guides/milestones.ts`에 모여 있다. **PP 33/2026 등 공식 본문을 못 연 항목은 쓰지 않았다.**
- 자동 수집·점검(전부 GitHub Actions, 2026-10-31 수동 실행으로 러너에서도 정상 확인): `update-id-gov.yml`(JDIH Kemenkes 신규 규정 → `gov-notices.json`, 하루 3회), `update-id-videos.yml`(공적·보도 채널 allowlist), `check-id-links.yml`(링크 63건 모두 정상), `check-id-laws.yml`(근거 규정 4건의 JDIH 효력 상태·관계 규정 지문 비교 → `law-watch.json`, 달라지면 푸터에 「재확인 중」).
- ⚠️ `fetch-id-news.mjs` 필터를 풀었다: 보건·디지털 태그(satusehat 등)는 제목에 DIGITAL_RE가 없어도 HEALTH_TECH_RE면 채택. 이전 필터가 10/15 이후 2주간 새 기사를 0건으로 만들고 있었다(워크플로는 계속 success).
- 한계: JDIH 관계 규정 표는 사람이 입력해 개정 반영에 시차가 있다. 신규 규정 수집은 제목에 주제어가 있는 것만 받아 양이 적다(2026-10 기준 4건). 인도네시아 원어민 감수는 받지 않았다.

### 5-10. 러시아어판 실무 가이드·환자 코너·매일 갱신·럭셔리 디자인 (2026-10-31, 오너 지시: 대만·인도네시아어판과 같은 방법 + 인도네시아판의 흑색·금색 디자인)
- 새 페이지: `/ru/{dx-roadmap,data-checklist,documents-checklist,calendar,templates,practice,updates,fakty}/`, `/ru/patients/{index,ai-health-consult,ai-in-hospital,medical-records}/`. 홈은 id 홈 구조로 재구성(`src/pages/ru/index.astro`), 테마는 `ru-luxe.css`(전 페이지 강제 다크), `ru-home.css`, `ru-guide.css`, `ru-refresh.css`. 상단 메뉴 2단(`PRIMARY_KEYS`).
- 사실 출처는 КонсультантПлюс 조문별 페이지(루트 페이지 목차에서 40자리 해시를 뽑아 `cons_doc_LAW_<n>/<hash>/`), rg.ru·legalacts.ru·Контур.Норматив 전문, publication.pravo.gov.ru만. 근거 데이터는 `src/data/ru/guides/{milestones,facts}.ts`. AI 관련 2차 출처(gxpnews 등)에서 온 주장은 싣지 않았다.
- 자동 점검(GitHub Actions, 2026-10-31 수동 실행으로 러너 접속 확인): `update-ru-gov.yml`(publication.pravo.gov.ru 신규 문서 → `gov-notices.json`, 하루 3회; 러시아엔 보조금 피드가 없어 「Новые акты」로 표기), `check-ru-laws.yml`(핵심 법령 5건 КонсультантПлюс 개정일 대조 → `law-watch.json`, 변경되면 푸터 안내만 켜고 본문은 자동 수정하지 않음), `check-ru-links.yml`(404/410만 죽은 링크, 나머지는 unknown), `update-ru-videos.yml`(채널 화이트리스트 — 후보 0건, 확대 필요).
- AEO/GEO: `src/utils/ru-aeo.ts`(요약 제목 Главное|Коротко|Итог|Основные выводы|Вывод), 글 상단 `ru-answer` 상자 + abstract/about/mentions/speakable, 사실 허브 `/ru/fakty/`, `src/pages/ru/llms-full.txt.ts`, `public/ru/llms.txt`.
- 기존 글 대조(전수 아님): 4편을 1차 출처로 바로잡음 — AI법은 243-ФЗ(2026-07-26)이며 조문 1~12에 здравоохранение·медицина 언급이 없음, 1684호 기한(50/31/25일)은 Контур 전문으로 확인하되 «5일» 서술과 «요건» 표현 삭제, 152-ФЗ 동의 요건에 예외 명시(ст.10 ч.2 п.4), КИИ 목록 제출 기한은 개정에 따라 5일/10일로 달라 단정 삭제, ГОСТ 59921은 gostinfo 원문에서 확인되는 것만 남김. 뉴스 기반 약 30편(Медвестник·Vademecum 요약)은 문장 단위 대조를 하지 않았다.
- 한계: 모국어 검수 없음. base.garant.ru는 접속 차단이라 우회하지 않음. 달력의 «Предстоящие сроки»는 1차 확인된 미래 기한이 없어 비어 있음.
- 2026-10-31 후속: 러시아어 글 나머지 약 33편의 숫자 전수 대조(각 글 본문의 숫자를 인용 출처 본문에서 찾는 스크립트)를 돌려 누락 숫자를 직접 열어 확인했다. 오류는 CONCERN 연구 글의 «отношение рисков» → HR(мгновенный риск) 표현 1건뿐, 나머지는 출처와 일치(문장 의미 대조까지는 아님). 영상 수집기 허용 채널에 Интерфакс·Вести·НТВ·ВШЭ 등 공적·보도 기관을 추가했으나 실측 후보는 여전히 0건 — 제목(AI+의료 신호)·조회수·기간·광고성 필터를 통과하는 공적 채널 영상이 드물다. 정책(개인·기업·병원 채널 제외)은 유지.
- 2026-10-31 영상 수집 범위 확대(오너 지시): 러시아어권 전체(카자흐스탄·벨라루스·우즈베키스탄·키르기스스탄·아르메니아 등)의 공적·보도 기관 채널을 허용(CHANNEL_ALLOW)하고 검색어 8개를 추가. 정책(개인·기업·병원 채널 제외)은 그대로이며, /ru/videos/ 설명문에 «다른 나라 규범은 러시아와 다르다»를 밝혔다. 첫 실행에서 24kz 영상 2건이 추가됨.


---

## 광폭 수집기 (2026-11-14, 오너 지시: "각 언어판의 AI 뉴스·정부 프로그램·추천 영상·교육 및 행사를 그 나라 유명 매체 전체에서, 조회수 많은 것 위주로, 매일")

### 무엇이 달라졌나
| 구분 | 이전 | 지금 |
|---|---|---|
| 뉴스 출처 | 언어판마다 2~3곳 | 언어판마다 20~30개 RSS(`scripts/wide-sources.mjs`) — 의료 전문·IT·종합 일간지·통신사·정부 |
| 영상 수집 | 한 번에 2건, 누적 60건 | 한 번에 8건, 누적 500건(한국어판 600건). 후보가 모자라면 기간 365→730일, 조회수 1000→300(일본어 3000→900)으로 **완화** |
| 정부·행사 | 한국·인도네시아·대만 일부 | 같은 RSS에서 지원사업·교육 행사 단어로 분류해 기존 `gov-*.json`·`events.json`에 누적(파일이 있는 판만) |
| 보관 상한 | 뉴스 300건 등 | 뉴스 1000·정부 400·행사 300 |

### 구성
- `scripts/lib/wide.mjs` — 피드 파싱(RSS/RDF/Atom, 인코딩 선언 존중), 언어별 키워드(`TERMS`·`GRANT`·`EVENT`·`NOT_AI`), 판정(`judge`·`select`), 병합(`mergeItems`).
- `scripts/wide-sources.mjs` — 언어판별 출처 목록. `topic`: `health`(의료 전문: AI 단어만), `tech`·`general`(AI+의료 단어, 둘 중 하나는 제목에), `gov`(AI 또는 디지털+의료). `popular:true`는 '많이 본 기사' 피드.
- `scripts/wide-collect.mjs <ko|ja|ru|id|tw|en|in|sg|all> [news|gov|events|all] [--dry]` — 실행기. 기존 워크플로(`update-*-news/gov/events.yml`)의 기존 수집 단계 **바로 뒤**에 한 단계로 붙어 있어, 한 파일을 쓰는 워크플로가 하나로 유지된다(충돌 방지).
- 출력 스키마는 기존과 같다(`title·link·source·pubDate`). 추가 필드: `popular`·`rank`(많이 본 기사 피드에서 온 항목), `tier:'B'`(보충 등급).

### 지켜야 할 것
- **뉴스 목록은 의료 AI 전용**이다. 일반 AI 기사는 `ai-digest`(`fetch-ai-digest.mjs`)로 분리돼 있다(2026-09-10 오너 지시: 섞으면 주제가 흐려진다). 이 수집기가 그 경계를 허물지 않게 `topic`별 판정을 유지할 것.
- **출처를 바꾸면** 그 언어판의 `news.astro`(description·lead·하단)·`i18n/*.json` FAQ·`public/llms.txt` 문구를 함께 고친다. 이번에 일곱 언어판을 `wide-sources.mjs` 라벨과 맞췄다.
- **빈 목록 방지**: ① 한 출처가 죽어도 나머지는 계속, ② 모든 출처가 응답하지 않으면 기존 파일을 그대로 둔다(종료 코드 1), ③ 기존 항목은 지우지 않는다, ④ 최근 7일 뉴스가 12건 미만이면 의료 매체의 디지털헬스 기사를 `tier:'B'`로 보충한다.
- 기사 본문은 옮기지 않는다. 제목·링크·날짜·매체명만.

### 실측으로 알게 된 것 (다음 사람이 다시 겪지 않게)
- **UA**: 브라우저 UA에 봇 이름을 덧붙인 문자열(`Mozilla/5.0 … hospital-ai-lab-news-collector`)은 한국 신문 CMS(의협신문·병원신문·의약뉴스)에서 **302로 막힌다**. 정직한 봇 UA(`hospital-ai-lab news fetcher (+https://hospital-ai-lab.com)`)는 통과한다. 우회가 아니라 오히려 정직하게 밝히는 쪽이 통한다.
- **한국 지역신문 CMS**(청년의사·의협신문·히트뉴스·의학신문·라포르시안·e-의료정보·메디칼업저버·약사공론·팜스투데이·병원신문·AI타임스·디지털투데이 등): `/rss/allArticle.xml`(최신 50건), `/rss/clickTop.xml`(조회수 상위 10건). **뉴스 '조회수 순위'를 공개 피드로 받을 수 있는 곳은 사실상 이 계열뿐**이다. 다른 나라 매체는 대부분 순위 피드가 없어 최신순이다.
- **`algorithm`·`алгоритм`·`알고리즘`은 AI 단어로 쓰지 않는다**: 간호 처치 글("알고리즘 행동")이 AI로 걸렸다(러시아어 Zdrav.ru). `고병원성 AI`·`조류인플루엔자`는 `NOT_AI`로 제외한다.
- **수량의 현실**: 하루에 쏟아지는 기사 중 "AI와 의료가 함께 있는" 글은 적다(예: 러시아어 2,828행 중 AI 115·의료 99·둘 다 2). 영어(미국) 하루 ≈96, 한국어 ≈90, 인도 ≈20, 러시아어·일본어 ≈15~19, 대만어 ≈7, 싱가포르 ≈3~8, 인도네시아어 ≈1~2. **이 차이는 그 나라 의료 AI 보도량의 차이**이며, 필터를 풀면 늘지만 주제가 흐려진다.
- **응답 안 하는 곳(다시 시험하지 말 것, 2026-11-14)**: 경제산업성·HHS·Business Standard·Tech in Asia(403), 메디게이트·데일리메디·보건뉴스·의학신문 일부(RSS 없음/빈 응답), Becker's·MobiHealth·Healthcare IT News·HealthLeaders(403, Becker's는 기존 수집기가 따로 읽음), Healthcare Asia(RSS의 `<title>`이 기사 제목이 아닌 문장 조각이라 **쓸 수 없음**), 러시아 보건부·디지털부(해외 접속 시간 초과).
- **Bing/Google 뉴스 RSS는 쓰지 않는다**: 검색 결과를 자동 수집하는 것이 약관상 비상업적 개인 용도로 제한돼 있고(광고가 붙은 이 사이트는 해당 안 됨), 구글은 링크가 리다이렉트다. 출처 매체의 **자기 RSS**만 쓴다.
- **영상 허용 채널 정책은 그대로**: 공공기관·방송·주요 언론·병원협회·전문 협회만. 병원·대학 채널은 의료광고 우려로 자동 수집하지 않는다(확대 과정에서 Mayo Clinic·Harvard를 실수로 넣었다가 바로 뺐다).
- **영상 수집기 버그(같은 날 발견·수정)**: 정규식의 `\b`가 파일에 제어문자(백스페이스)로 저장돼 `daysAgo()`가 항상 99999를 돌려주었고, 그래서 영어(미국)·인도·싱가포르판의 영상 자동 수집이 한 건도 못 했다. 영상 수집기·AEO 모듈 8개 파일을 바로잡았다.

### 한계(정직하게)
- 일본어·한국어·대만어판에는 `ai-digest`(일반 AI 동향) 페이지가 없다. 일반 AI 기사가 풍부한 나라이므로 신설을 검토할 만하다.
- 교육·행사 자동 수집은 한국어·인도네시아어·대만어판에만 데이터 파일이 있다. 일본어·러시아어·영어(미국·인도·싱가포르)판은 `content/events.json`이 손으로 쓴 목록이라 자동 항목을 받을 자리가 없다(페이지 개편이 필요).
- 정부 지원사업은 부처 RSS가 있는 곳(한국 복지부, 대만 위생복리부, 미국 FDA·Federal Register, 러시아 Росздравнадзор)에서만 광폭 수집으로 더해진다. 나머지는 기존 전용 수집기(jGrants·JDIH·KHIDI 등)가 맡는다.

### 광폭 수집기 2차 확대 (2026-11-15, 오너 지시: 인도네시아·싱가포르·대만에 출처 추가)
- 출처 수: id 24→71, sg 17→28, tw 21→43. 하루 통과(오늘 한 번 실행 기준): id 2→7(detikHealth 5), sg 3→13(Healthcare Asia 9), tw 정부 공고 7→8(엄격화 후), 뉴스는 ≈14.
- **`pageTitle: true` 출처 옵션 신설**: RSS의 `<title>`이 헤드라인이 아닌 부제 문장인 매체(Healthcare Asia). 판정은 부제+주소 슬러그로 하고, 통과한 항목만 `resolveTitles()`가 기사 페이지의 og:title을 읽어 제목으로 쓴다(못 읽으면 버림, 이미 가진 링크는 다시 읽지 않음, 1회 최대 40건, 요청 간 0.7초).
- **인도네시아**: detik 계열은 `*.detik.com/rss`(섹션별 100건, 정직한 UA로 응답)이고 `rss.detik.com/index.php/…`는 연결이 끊긴다. 건강 섹션 `health.detik.com/rss`가 의료 전문 출처로 가장 효과가 컸다. ANTARA는 `/rss`에 섹션 목록이 있다(kesehatan·tekno-terkini는 없음). 의료 단체 RSS는 KARS·PORMIKI·PERSI만 살아 있다(IDI·PPNI·BPJS·Kemenkes는 404/없음).
- **싱가포르**: CNA는 `rssfeeds/<번호>`와 `api/v1/rss-outbound-feed?category=<번호>` 두 형식이 있고 서로 겹친다. 보건 전용 피드는 없다(ST 태그 `healthcare`·`hospitals`는 1건짜리). Healthcare Asia는 아시아·중동 의료 AI 소식이라 싱가포르 외 지역 기사도 섞인다(페이지 설명에 'Asia-Pacific'를 밝힘). 응답 없음: Today·OpenGov(403), GovInsider·SBR 섹션·MOH·HSA·IMDA(RSS 없음).
- **대만**: 중앙사는 feedburner 섹션별(`rsscna/*`), 자유시보는 `news.ltn.com.tw/rss/<섹션>.xml`, 위복부는 `mohw.gov.tw/rss-<번호>-1.html`(16 뉴스, 17 해명·알림, 18 공고·보조 징구). **`udn.com/rssfeed/…`는 봇에게 빈 항목을 준다(쓸 수 없음)**, `money.udn.com/rssfeed/…`는 된다. Heho健康이 의료 전문 출처로 쓸 만하다.
- **지원사업 단어를 좁혔다**(`GRANT`): '공고'·'계획'·'program'·'award' 같은 흔한 말만으로 정부 항목이 통과하던 것을 고쳤다(대만 위복부가 주차장 공청회까지, 영어는 FDA "Grants accelerated approval"의 동사 grant까지 걸렸다). 도입 이후 들어온 gov 항목 17건을 새 기준으로 다시 걸러 제거했다(한국 4·대만 6·러시아 1·영어 6).

## 5-24. 공공 포털 › 병상가동현황 (2026-11-21, 오너 지시: "공공 포털 메뉴를 만들어 개인 대시보드(cyhodr-dotcom/bumin-dashboard)의 병상가동현황을 하위 메뉴로. 부민병원 기준·반경 없이 전국 모든 병원을 지자체 드롭다운으로")

한국어판에만 있다(다른 언어판에는 같은 자료가 없어 메뉴를 넣지 않았다).

- **메뉴**: `src/data/site-nav.ts`의 '공공 포털'(`/portal/`)에 `children`(하위 메뉴)을 두는 구조를 새로 만들었다. 상단 메뉴(BaseLayout)는 `has-sub` 드롭다운(데스크톱 hover·키보드 focus, 모바일은 펼침). 상위 항목도 안내 페이지로 연결된다. 새 공공 자료는 `children`에 추가하고 `src/pages/portal/`에 페이지를 만든다. '강의노트'는 메뉴에서만 뺐다(페이지·홈 소식 항목은 그대로).
- **데이터**: `scripts/fetch-beds.mjs`(워크플로 `update-beds.yml`, 3시간마다 UTC :11) → `src/data/portal/beds.json`. 국립중앙의료원 응급의료기관 OpenAPI(공공데이터포털)를 **전국 한 번**에 받는다(기관 목록 + 입원실 실시간 병상). 계산 규칙(병상수 = 입원실 hvs38 + 중환자실 계열, 재원, 가동률)은 대시보드 `scripts/lib/beds.js`와 같다. 반경·기준 병원·고정 병원은 없다.
- **인증키**: GitHub Secret `DATA_GO_KR_KEY` 필요(없으면 수집을 건너뛰고 페이지는 '자료 준비 중'). 키는 대시보드와 같은 공공데이터포털 키를 써도 된다(하루 한도 1,000건, 이 수집은 회당 2건).
- **범위의 한계**: 응급의료기관만 포함(약 400곳). '전국 모든 병원'이 아니다 — 페이지 안내문에 적었다. 입원실 병상 자료가 없는 기관은 제외하고 개수만 `withoutData`에 남긴다.
- **페이지**: 빌드 때 표를 구워 정적으로 배포(JS 없이도 전체 표가 보임). 시도·시군구 드롭다운이 행을 거른다(`?sido=…&sigungu=…`로 공유 가능). 세종처럼 시군구가 없는 주소는 시군구 칸이 '—'.
- 기준 저장소 `bumin-dashboard`(Cloudflare Pages + D1, 로그인 필요)는 건드리지 않았다. 거기서는 `server/bedslive.js`가 같은 API를 쓰며, 키는 `DATA_GO_KR_KEY`다.

## 5-25. 공공 포털 › 응급실 사용현황 (2026-11-21, 오너 지시: "동일한 방식으로 bumin-dashboard의 응급실 사용현황을 공공 포털 하위 메뉴로. 부민병원 기준·고정 없이 전국, 지자체 드롭다운")

5-24(병상가동현황)와 같은 메뉴 구조(`site-nav.ts`의 `children`)에 `/portal/er/`를 더했다. 한국어판 전용.

- **자료**: 중앙응급의료센터 mediboard('내 손안의 응급실') `…/api/v1/search/handy?searchCondition=regional&bjdcd1=<시도코드>` — **인증키 불필요**. 시도 코드 16개(11 서울·12 전남광주통합특별시·26·27·28·30·31·36·41·43·44·47·48·50·51·52)를 순서대로 호출(요청 사이 0.4초)해 전국 416곳을 모은다. 합계가 350 미만이면 코드가 바뀐 것으로 보고 10~60을 전부 훑는다. 참조용 대시보드의 `functions/api/er.js`와 같은 호출이며, 그쪽의 구글 앱스스크립트 예비 경로는 쓰지 않는다.
- **갱신 방식이 병상가동현황과 다르다**: 몇 분 단위로 바뀌는 실시간 값이라 사이트를 다시 빌드·배포하지 않는다. `update-er.yml`(15분마다)이 `scripts/fetch-er.mjs`로 만든 `er.json`을 **`portal-data` 브랜치에 매번 커밋 하나로 덮어써(--force)** 올리고, 페이지가 브라우저에서 `raw.githubusercontent.com/cyhodr02/hospital-ai-lab/portal-data/er.json`을 읽어 표를 그린다(저장소가 공개라서 가능, CORS 허용). 5분마다 다시 받고, 자료 시각이 90분 넘게 낡으면 경고를 띄운다.
- **함정**: 예약 실행은 GitHub 사정으로 늦거나 건너뛴다(그래서 '자료 시각'을 그대로 보여 준다). GitHub 러너에서 mediboard가 막히면(대시보드는 Cloudflare 엣지에서 호출하며 '직접 받기가 막히면' 예비 경로를 둔 흔적이 있다) 수집이 실패 — 이 경우 로그에 `HTTP` 오류가 남고 `portal-data`는 마지막 성공본을 유지한다. 첫 실행 전에는 페이지가 '불러오지 못했습니다'로 보인다.
- 병원 우선·고정 표시와 반경·권역 탭은 없다. 표는 시도→시군구→기관명 순, 열 머리를 눌러 가용 병상으로 정렬. 안내 열: 이송 우회·진료 불가 진료과·사유(줄여서)·전화.

## 5-26. 공공 포털 › 규모·인력 비교 (2026-11-21, 오너 지시: "bumin-dashboard의 경쟁환경 현황-규모·인력 비교를 하위 메뉴로. 부민병원 기준·고정 없이 전국 모든 병원, 지자체 드롭다운, 있는 정보 모두, 구글 평점 삭제, 자료 기준일은 상단에 한 번만")

한국어판 전용(`/portal/hospitals/`). 5-24·5-25와 같은 메뉴 구조.

- **자료**: 심평원 OpenAPI 두 개 — 병원정보서비스 `getHospBasisList`(목록·의사 구성)와 의료기관별상세정보서비스 2.8. **두 서비스 모두 공공데이터포털에서 따로 활용신청·승인**이 필요하다(같은 인증키 `DATA_GO_KR_KEY`; 승인 직후엔 몇 분~수 시간 `SERVICE_KEY_IS_NOT_REGISTERED_ERROR`가 난다). 대시보드가 쓰던 심평원 홈페이지 조회 주소(`/ra/hosp/hospInfoAjax.do` 등)는 2026-11 현재 404라 못 쓴다.
- **범위**: 병원급 이상 4,214곳(상급종합 47·종합병원 338·병원 1,433·요양병원 1,269·정신병원 260·치과병원 247·한방병원 620). 의원·약국 제외.
- **함정 — 조회 이름이 직관과 다르다**: 병상·시설은 `getEqpInfo2.8`(permSbdCnt 허가병상, stdSickbdCnt 일반, hghrSickbdCnt 상급, aduChldSprmCnt 성인 중환자, chldSprmCnt 소아, nbySprmCnt 신생아, isnrSbdCnt 격리, emymCnt 응급실, soprmCnt 수술실, partumCnt 분만실, ptrmCnt 물리치료실, psydept* 정신과), **의료장비는 `getMedOftInfo2.8`**, 전문과목별 전문의는 `getSpcSbjtSdrInfo2.8`, 물리치료사 등 인력은 `getEtcHstInfo2.8`. 의사 구성은 목록 API(mdept* 의과, dety* 치과, cmdc* 한방, drTotCnt 총, pnursCnt 조산사). 병상 합계는 대시보드와 같은 규칙(허가병상 = 일반+상급+중환자+격리+무균+임종+정신과)과 일치함을 샘플로 확인.
- **수집 방식**: `scripts/fetch-hospitals.mjs`(워크플로 `update-hospitals.yml`, 매일 UTC 15:23=한국 00:23, 수동 실행 시 `budget` 입력 가능). 목록은 17회로 전 병원, 상세는 병원 1곳당 항목마다 1회라 하루 한도(기본 1,000건)로 한 번에 못 채운다 → **항목 하나를 전 병원에 채운 뒤 다음 항목으로**, 큰 병원(상급종합→종합→병원…)부터, 실행마다 예산 900회까지 이어 채운다(이전 결과는 `portal-hospitals` 브랜치에서 읽음). 항목 8개 전부 채우는 데 약 40일(한도 증설 시 단축). 90일 지난 항목은 오래된 병원부터 다시 받는다.
- **속도**: 심평원 응답이 호출당 수 초~십수 초라 동시에 4건 받는다(실측 120회에 약 10분, 재시도 약 20%). 연결 풀 부족(resultCode 99) 등 일시 오류는 최대 4번 재시도(재시도도 호출 수에 포함).
- **게시**: 결과는 `portal-hospitals` 브랜치의 `hospitals.json`(약 2MB 목록 + 항목이 채워질수록 커짐)으로 force-push, 페이지가 `raw.githubusercontent.com`에서 읽는다(CSP connect-src에 허용됨). 사이트는 재배포하지 않는다.
- **페이지**: 시도→시군구·종별 드롭다운, 기관명 검색, 열 머리 정렬, 150곳씩 더 보기. 표 열은 허가 병상·의사(의과)·전문의·정형외과·신경외과·물리치료사·중환자 병상·수술실·응급실이고, '상세'에서 의사 구성·병상 세부·전문과목별 전문의·기타 인력·식대가산 인력·의료장비·간호등급·특수진료·지정까지 모두 본다. **자료 기준일은 맨 위에 한 번만**(갱신 시점), 수집 진행 상황도 한 줄로 안내. 구글 평점 없음.
- 넣지 않은 것: 교통·진료시간·주차(`getTrnsprtInfo2.8`·`getDtlInfo2.8`)와 진료과목 목록(`getDgsbjtInfo2.8`, 전문과목별 전문의와 겹침)은 규모·인력 비교가 아니라서 호출 한도를 아끼려고 뺐다.

## 5-27. 공공 포털 › 비급여 진료비 (2026-11-21, 오너 지시: "비급여 진료비도 동일하게 공공 포털 하위 메뉴로")

한국어판 전용(`/portal/npay/`). 개인 대시보드(bumin-dashboard) '비급여 진료비' 화면과 같은 심평원 API를 쓰되, '우리 병원' 고정·초록 강조를 없애고 시도→시군구 드롭다운을 더했다.

- **자료**: 심평원 비급여진료비정보조회서비스(`apis.data.go.kr/B551182/nonPaymentDamtInfoService/`) — `getNonPaymentItemCodeList2`(항목 코드표 943개, 이 인증키로 열림 확인)와 `getNonPaymentItemHospDtlList`(전 병원 항목별 가격, 약 28만 줄, 쪽당 최대 1만 줄). 대시보드 `server/npay.js`의 방식과 같다.
- **⚠️ 2026-11-21 실측: `getNonPaymentItemHospDtlList`가 공공데이터포털 게이트웨이 60초 제한으로 504(SERVICETIMEOUT_ERROR)** — 필터 없이 1줄만 달라고 해도, `npayCd`·`sidoCdNm` 필터를 줘도 마찬가지(간헐적으로 resultCode 99 '연결 풀 부족'). **`sidoCd`·`clCd`·`yadmNm` 필터는 오류 없이 0줄을 돌려준다**(시도별로 나눠 받는 길은 막힘). `getNonPaymentItemHospList2`는 어떤 인자에도 0줄. 그래서 수집기는 줄 수 확인이 실패하면 40쪽까지 받고, 쪽이 계속 실패하면 5등분하며, 호출 실패 시 최대 2분 간격으로 6~7번 재시도한다. **실제 가격 수집이 성공하는 것은 아직 한 번도 확인하지 못했다**(항목 코드표까지만 확인).
- **수집**: `scripts/fetch-npay.mjs`(워크플로 `update-npay.yml`) — 매일 한국시간 0시에 `scripts/live-loop.sh`가 한 번만 실행한다(자체 cron 없음, 2026-12-28 오너 지시). `portal-npay` 브랜치의 `index.json` 갱신일을 보고 6일 안이면 끝, 아니면 새로 받는다(0줄 등 수집 실패는 실행이 실패로 표시되고 이전 자료 유지·다음 0시 재시도, 수동 실행 `force`). 결과는 `index.json`(병원 목록·항목 목록) + `items/<코드>.json`(한 항목의 병원별 가격 `[병원 번호, 가격, 병원 표기 항목명, 적용 시작일]`)을 매번 단일 커밋으로 force-push. 페이지가 `raw.githubusercontent.com`에서 index를 먼저 읽고 항목을 고르면 그 항목 파일만 읽는다(CSP connect-src 허용됨).
- **페이지**: 왼쪽 항목 목록(대분류별, 검색) → 오른쪽 가격 비교(최저·중앙값·평균·최고, 시도→시군구·종별 드롭다운, 병원명 검색, 정렬, CSV, 200곳씩 더 보기). 시도는 정식 이름(서울특별시…)으로, 시군구는 시도 접두어(`인천연수구`→`연수구`)를 떼어 표시. 자료 갱신 시점은 맨 위에 한 번만.

## 5-28. 공공 포털 › 선별급여·한정급여 (2026-11-21, 오너 지시: "선별급여·한정급여·평가유예 신의료기술 조회도 추가")

한국어판 전용(`/portal/benefit/`). 개인 대시보드(bumin-dashboard) `/benefit/` 화면에 해당한다. 병원·지역이 없는 고시 항목 목록이라 지자체 드롭다운은 없다.

- **자료**: 보건복지부 고시를 사람이 정리한 구글 시트('세부급여목록'·'고시개정감시' 탭)를 내려주는 **구글 앱스스크립트 웹 앱**(대시보드 `config.json benefit.gasUrl`)이 원천이다. 243건(선별급여 186·한시적 비급여 55·한정급여 2, 2026-11-21 기준). 2026-11-21에 그 웹 앱에서 받은 스냅샷을 `src/data/portal/benefit.json`으로 처음 만들었다(`scripts/fetch-benefit.mjs --file`).
- **정리 규칙**: 법제처 API 주소에 섞인 신청자 식별값(OC)을 지우고 공개 주소(`law.go.kr/LSW/admRulInfoP.do?admRulSeq=…`)로 바꿈(6건). 시트 안의 상대 경로(`./….pdf#page=32`)는 이 사이트에서 열리지 않아 비우고, 화면에서는 고시 페이지(선별급여 지정 및 실시 등에 관한 기준 / 평가유예 신의료기술 고시의 법제처 주소)로 연결한다. 개인 대시보드와 같은 방식.
- **갱신**: `update-benefit.yml`(주 1회)이 GitHub Secret **`BENEFIT_GAS_URL`**(앱스스크립트 웹 앱 주소)이 있을 때만 `fetch-benefit.mjs`로 파일을 갱신·커밋·배포한다. **Secret이 없으면 아무 일도 하지 않으므로 지금은 스냅샷이 그대로다**(주소는 공개 저장소에 적지 않는다). 시트를 고치면 Secret을 등록하거나 스냅샷을 다시 만들어야 반영된다.
- **페이지**: 빌드 때 표를 구워 정적으로 배포하고(JS 없이도 전체 표), 구분·적용상태·검색·열 머리 정렬은 브라우저에서 한다. '종료·중지·전환' 판정은 대시보드와 같은 규칙(이름·코드의 급여중지·비급여전환 표시, 마감일이 오늘 이전)이며 **빌드 시점 기준**이다.

## 5-22. 2026-11-29 전 언어판 SEO/AEO/GEO 재점검

- dist 749쪽 점검: canonical·hreflang 상호참조·h1·og·사이트맵·내부 링크·FAQ 표시 일치(625건)는 이상 없음.
- 고친 것: ko·ja·tw `llms-full.txt` 신설(`src/pages/**/llms-full.txt.ts`), robots.txt에 Applebot·meta-webindexer·meta-externalfetcher·MistralAI-Index·MistralAI-User·DuckAssistBot 명시(각 사 공식 문서 확인), 영어권 판의 중복 제목·설명에 나라 표기, AI 심사실의 긴 설명(ru·id)·RSS 링크, ru 요약 상자가 같은 낱말로 시작하는 본문 소제목에 걸려 빠지던 것(`ru-aeo.ts`).
- 같은 날 추가: `/fr/ai-judge/` 화면을 프랑스어로 번역(`lang/fr.py`와 ux*.py의 fr 블록, 상단 라벨은 build.py), 요약이 없던 글 5편(ko 1·ru 4)에 요약 추가.
- Genspark·Higgsfield는 공식 크롤러 안내를 찾지 못해 별도 설정 없음(`*` 허용으로 접근 가능).

## 5-31. 공공 포털 › 고시·급여기준 변경 조회와 병원 의무 일정표 (2026-12-26, 오너 지시: "조회 도구부터")

한국어판 전용. 방문자가 반복해서 찾아올 이유가 되는 조회 화면 두 개다. 목록은 빌드 때 그려 두고 거르기·검색만 브라우저에서 한다(`LookupFilter.astro`, `portal-lookup.css` 공용).

- **`/portal/notices/`**: 보건복지부 훈령·예규·고시 공식 RSS(최신 30건만 줌)와 심평원 보험인정기준 목록(최근 1년)을 `scripts/fetch-notices.mjs`가 모아 `src/data/portal/notices.json`에 쌓는다. 워크플로 `update-notices.yml`(하루 네 번, 바뀐 것이 있을 때만 커밋·배포). 복지부 게시판 화면(`/board.es`)은 robots.txt가 막으므로 긁지 않는다. RSS의 작성자 개인 이름은 저장하지 않는다. 시행일은 안내문에 적힌 경우만 싣고, 심평원 날짜는 '게시'로만 적는다(시행일이라고 쓰지 말 것).
- **`/portal/duties/`**: `src/data/portal/duties.json` 52건. **조문을 직접 읽고 쓴 것**이며 항목마다 `phrase`(근거 문구 그대로)가 있다. `scripts/check-duty-laws.mjs`(워크플로 `check-duty-laws.yml`, 월요일)가 국가법령정보센터 현행 조문과 대조해 `duty-check.json`에 적고, 문구가 사라진 항목은 화면에 '조문 변경 확인 중'이 뜬다. **내용은 자동으로 고치지 않는다** — 조문을 다시 읽고 글과 `phrase`를 함께 고친다. 자동 대조는 `phrase`만 보므로 `detail`을 고칠 때는 조문을 직접 확인한다. 별표 안의 숫자(안전보건교육 시간, 특수의료장비 검사 주기 등)는 읽지 못해 적지 않았다.
- **받는 파일**: `/portal/duties.csv`(엑셀용, 담당자·완료일 빈칸), `/portal/duties.ics`(달력용, 해마다·달마다 반복, 7일 전 알림).

## 5-32. 내려받는 서식 /forms/ (2026-12-26, 방문 늘리기 3번: AI 도입 검토표·인수인계·전산장애 대응표)
- **내용은 `src/data/forms.json` 한 곳에만 있다.** 화면(`src/pages/forms/`)과 내려받는 파일(엑셀·한글)이 모두 이 파일에서 나온다.
- 고치는 순서: `forms.json` 수정 → `python scripts/build-forms.py`(openpyxl 필요, npm과 무관) → `public/forms/*.xlsx|hwpx`와 `src/data/forms-built.json`이 새로 생김 → 세 가지를 함께 커밋. 파일을 다시 만들지 않으면 빌드가 멈춘다(화면과 파일이 달라지는 것을 막는 장치, `src/utils/forms.ts`).
- 미리 보기 그림 `public/forms/<slug>.webp`(1200×849)는 엑셀 파일을 PDF로 내보내 한 쪽을 그림으로 바꾼 것이다. 표 모양이 크게 바뀌면 다시 만든다. 자동으로 바뀌지 않는다.
- ⚠️ 전산장애 대응표에는 **신고 전화·기한·조문**이 들어 있다. 법이 바뀌거나 의료정보보호센터 번호가 바뀌면 이미 내려받은 파일은 고칠 수 없으므로, 확인일(`checked`)을 화면과 파일에 함께 적었다. 분기마다 law.go.kr·hisc.or.kr과 대조한다.
- 한글 파일(hwpx)은 라이브러리 없이 XML을 직접 쓴 것이다. 고친 뒤에는 한글 프로그램으로 한 번 열어 본다.
- 받은 횟수는 따로 세지 않는다. 공개 누적 조회수가 부풀기 때문이다. 서식 화면의 조회수로 본다.

## 5-33. 일본어판 내려받는 서식 /ja/forms/ (2026-12-27, 오너 선택: 네, 일본어부터)
- 엑셀 3종: ICU·HCU·SCU 경과조치 확인 시트(1-12), 2년 주기 신고 취합표(1-15), G-MIS 정기보고 준비표.
- 내용은 `src/data/forms-ja.json`, 생성은 `python scripts/build-forms-ja.py`(openpyxl). 고친 뒤 다시 돌리지 않으면 빌드가 멈춘다.
- 판정 수식의 숫자는 스크립트에 있다(criteria 문장과 함께 고친다). 근거는 2026-12-04 사무연락 별지(그림이라 눈으로 읽음).
- 미리 보기 webp는 엑셀을 PDF로 내보내 만든다. '남은 날수'는 지우고 내보낸다(그림은 갱신되지 않는다).
- 1월 마감이 지나면 앞의 두 서식을 내리거나 다음 마감(3-31·5-31 경과조치)으로 바꾼다.

## 5-34. 언어판 점검표 엑셀 내려받기 (2026-12-27, 오너 지시: 다른 언어판도 모두)
- 11개 판의 점검표 31개에 '엑셀로 받기' 단추. 파일은 빌드할 때 `/checklists/<언어>-<점검표>.xlsx`로 만들어진다(저장소에 파일 없음).
- 내용은 화면의 `groups`(*-checklist.astro)와 `data/<언어>/content/checklist.json`을 그대로 읽는다. 점검표를 고치면 파일도 함께 바뀐다.
- 코드: `src/utils/checklist-xlsx.ts`(판별 말 포함), `src/components/XlsxDownload.astro`, `src/pages/checklists/[file].xlsx.ts`.
- `groups` 배열 안에는 다른 변수를 쓰지 않는다(글자 그대로만). `const title`·`const total` 줄 이름을 바꾸면 빌드가 멈춘다.

### 5-35. 연초 마감 서식 4개 판 (2026-12-27)

- 자료: src/data/deadline-forms.ts 하나(화면·엑셀 공용). 화면 src/pages/{ru,ph,tw,en}/forms/, 엑셀은 /checklists/<언어>-<slug>.xlsx 로 빌드 때 생성.
- 마감: 러시아 Форма №30 1/20(국공립, 서식에 적힌 기한), 필리핀 PhilHealth 갱신 1/29, 대만 管制藥品 1월 중, 미국 OSHA 300A 2/1·HIPAA 500명 미만 3/1·OSHA 전자제출 3/2.
- 인도·싱가포르·UAE·아일랜드·프랑스·인도네시아는 확인된 1월 병원 마감이 없어 만들지 않았다. 추측으로 채우지 않는다.
- 마감이 지나면 오너에게 묻고 내리거나 다음 해 내용으로 바꾼다(메뉴 nav.json의 forms 항목 포함).

## 5-29. 애드센스 '가치가 별로 없는 콘텐츠' 대응 — 외국어 9개 판 색인·광고 제외 (2026-12-02, 오너 선택)

- **상황**: 애드센스 hospital-ai-lab.com 승인 상태 '주의 필요 — 가치가 별로 없는 콘텐츠'(2026-11-30 재검토; ads.txt는 승인됨). 2026-12-02 점검(빌드 산출물 765쪽): 한국어 156쪽·일본어 78·대만어 72는 본문 글자 수 중앙값 1,900~3,300자, 러시아어·인도네시아어·영어(en/in/sg/ae/ie)·필리핀어·프랑스어 9개 판은 쪽당 약 700단어, 영어권 6개 판 사이 60% 이상 겹치는 쪽 쌍 43개, 400자 미만 목록·허브 쪽 약 90장.
- **조치(오너가 '외국어 9개 판 noindex+광고 제외'를 선택)**: 목록 한 곳 `src/utils/noindex-editions.mjs`의 `NOINDEX_EDITIONS`(ru·id·en·in·sg·ph·ae·ie·fr)를 따라 ① 그 판 모든 HTML에 `noindex, follow`(astro.config.mjs의 `noindex-editions` 통합이 빌드 뒤 HTML을 고친다 — 레이아웃 9개와 따로 만든 정적 페이지(AI 심사실)를 한곳에서 처리), ② 광고 코드 제외(`adsAllowed`가 false → 레이아웃이 `adsbygoogle.js`를 내지 않음), ③ 사이트맵(`sitemapFilter`·`locale-sitemaps.mjs`)과 robots.txt의 사이트맵 목록에서 제외. 페이지·주소·글·hreflang은 그대로다. `audit-site.mjs`는 그 판들의 '핵심 페이지' 대조를 건너뛴다.
- **되돌리기**: `NOINDEX_EDITIONS`에서 그 판 코드를 지우거나 비운다(한 줄). 사이트맵·광고·noindex가 모두 따라 돌아온다. 색인에서 이미 빠진 쪽은 다시 크롤링될 때까지 시간이 걸린다.
- **남은 후보(오너가 이번에 고르지 않음)**: 400자 미만 목록·허브 쪽 noindex(모든 판 약 90장), 한국어판 자동 모음 목록(뉴스·지원사업·행사·영상) noindex. 애드센스 재검토를 요청하려면 AdSense › 사이트에서 hospital-ai-lab.com의 '검토 요청'을 누른다(구글은 보통 며칠~2주).

## 5-30. 한국어판 메인의 사이트 검색 (2026-12-26, 오너 지시: "메인 화면에 이 홈페이지에 대한 검색엔진을 넣어줘. 너의 능력으로 최고의 엔진을 만들어줘. 그리고 다각도로 시뮬레이션을 해서 자동으로 개선해줘")

메인 첫 화면의 검색창이 한국어판에 공개된 글 전체를 찾는다. 서버·유료 API·새 라이브러리 없이 방문자의 브라우저 안에서만 돈다. `/ai-tools/`(GitHub 프로그램 찾기)와는 코드도 자료도 섞이지 않는다.

- **찾는 대상**: 메뉴 화면, 블로그, 실무 팁, FAQ(메인·공공 포털의 문답 포함), 용어, 입문 가이드, 체크리스트, 연재, 신사업 기획안, AI 뉴스, 교육·행사, 지원사업·보도자료, 추천 영상, 의료 기술·논문, 선별급여 항목. 뉴스·영상처럼 모아 온 자료는 제목·매체·날짜만 찾는다. **빠지는 것**: 초안 글, 그리고 noindex로 둔 화면(관리자·로그인·가입·수신거부·강의노트·AI로 만든 앱·비급여 비교).
- **색인은 빌드할 때마다 저절로 새로 만들어진다**(`src/pages/search/[shard].json.ts` → `/search/core.json`·`feeds.json`·`body.json`). 글·뉴스를 올릴 때 따로 할 일은 없다. 새 메뉴를 만들면 `src/search/collect.ts`의 `PAGE_WORDS`에 그 화면을 부르는 말을 한 줄 더한다(없어도 이름과 설명으로는 찾는다). 새로운 종류의 자료를 넣을 때는 `collect.ts`·`src/utils/search-index.ts`·`scripts/search-lab/load.mjs`를 함께 고친다.
- **메인이 느려지지 않게**: 엔진과 색인은 검색창을 처음 누르거나 글자를 칠 때 받는다. 제목·요약(core) → 뉴스 등(feeds) → 본문(body) 순서로 받으면서 결과가 채워진다. 메인 화면이 처음 받는 양은 압축 약 3KB만 늘었다.
- **글이 쌓이면**: 매일 글·팁·질문을 하나씩 올리면 본문 색인(body)이 1년에 압축 약 0.8MB 늘어난다(2026-12-26 기준 0.19MB). 결과는 제목·요약부터 먼저 나오므로 쓰는 데 지장은 없지만, 느린 휴대폰에서 본문까지 다 찾는 시간이 길어진다. `body.json`이 압축 0.5MB를 넘으면 오래된 글의 본문을 따로 나눠 나중에 받게 하는 것이 좋다.
- **개인정보**: 검색어는 브라우저 안에서만 쓰고, 보내거나 모으지 않는다. 방문 통계·광고 코드가 주소를 읽으므로 **주소에도 검색어를 넣지 않는다**(입력 칸에 `name`도 두지 않았다). '뒤로 가기'로 되살리는 값은 그 탭의 방문 기록(`history.state`)에만 있다. 방문자의 검색어를 모으는 기능은 개인정보 처리방침과 얽히므로 오너 확인이 먼저다.
- **잘 못 찾는 말이 있을 때**: ① 사람들이 다르게 부르는 말이면 `src/search/ko-words.ts`의 비슷한 말에 한 줄, ② 어떤 글이 평소 말로 물을 때 안 나오면 `src/search/asks.ts`에 그 글을 부를 만한 말 한 줄, ③ 멀쩡한 말을 오타로 고치면 `ko-words.ts`의 `REAL_WORDS`에 그 낱말. 고친 뒤 `node scripts/search-lab/explain.mjs "검색어"`로 왜 그 순서인지 보고, `node scripts/search-lab/run.mjs tune tune2 tune3 tune-none`으로 다른 문제가 틀어지지 않았는지, `node scripts/search-lab/drift.mjs`로 자료가 바뀌어도 버티는지 본다(모두 전체 빌드 없이 된다).
- **시험 문제 세 묶음**(`scripts/search-lab/queries/`): 고칠 때 들여다보는 tune, 점수만 보는 confirm, 첫 버전과 마지막 버전에 한 번씩만 돌린 final. **confirm·final의 문제를 열어 보고 맞추지 않는다** — 그러면 점수가 실력이 아니라 외운 결과가 된다. 점수 기록은 `scripts/search-lab/scores.jsonl`.
- **점수(2026-12-26, 같은 자료로 첫 버전과 마지막 버전을 견줌. 1등 / 3등 안 / 결과 없음, %)**

| 시험 문제 | 첫 버전 | 마지막 버전 |
|---|---|---|
| 마지막 확인용, 사람이 칠 만한 검색어(88문제) | 89.8 / 92.0 / 0 | **97.7 / 98.9 / 0** |
| 마지막 확인용, 에둘러 묻는 말(39문제) | 33.3 / 38.5 / 2.6 | **71.8 / 87.2 / 0** |
| 마지막 확인용, 제목을 자동으로 바꾼 것(1,429문제: 오타·자판·초성·띄어쓰기 등) | 92.4 / 96.4 / 1.0 | **92.9 / 97.2 / 0.3** |
| 사이트에 없는 주제를 '없다'고 답함(23문제) | 22개 | 21개 |

  이 PC에서 한 번 찾는 데 보통 0.005초, 느려도 0.02초쯤이고 두 버전이 비슷하다. 색인 압축 크기는 340KB → 349KB(제목·요약 65 → 74, 뉴스 등 89, 본문 186). 실제 크롬에서 검색창을 누르고 첫 결과가 나올 때까지 PC 0.2초, 느린 휴대폰 1.6초(느린 4G면 2.2초).
- **남은 약점**: ① 에둘러 묻는 말은 열 번에 세 번꼴로 1등이 아니다. `asks.ts`에 줄이 없는 새 글은 이 비율이 더 낮다(확인용 1등 81.5% → 64.6%). ② 치다 만 낱말(1등 84%)과 오타(87%)가 가장 약하다. ③ 사이트에 없는 주제인데 낱말만 겹치면 맞는 글처럼 보여 줄 때가 있다('수능 날짜', '주차 요금 안내'). ④ 시험 문제는 모두 Claude가 만들었다. 방문자가 실제로 치는 말은 모으지 않으므로 실제 점수는 다를 수 있다.
- **다른 언어판에 붙이려면**: 엔진(`engine.ts`)과 화면(`ui.ts`)은 언어와 무관하다. 그 언어의 낱말 규칙(`ko.ts`·`ko-words.ts`에 해당)과 화면 문구(`ko-look.ts`에 해당), 그 판의 자료를 모으는 부분을 새로 만들면 된다. 2026-12-26 기준 한국어판에만 있다.

## 2026-12-13 방향 전환 — 애드센스 중단, 유입·조회수 집중
- 오너 지시: 애드센스는 3번 보류돼 당분간 접는다. 목표는 유입·조회수 증가.
- `src/utils/noindex-editions.mjs`의 `NOINDEX_EDITIONS`를 비웠다 → ru·id·en·in·sg·ph·ae·ie·fr 9개 판이 다시 색인 허용, 사이트맵·robots 사이트맵 목록 복귀(예전 목록은 그 파일 주석). 광고 코드는 그대로(애드센스 승인 전에는 아무것도 안 뜸).
- 같은 날 빙 웹마스터 권장('메타 설명이 짧음')에 따라 ko·ja·tw 짧은 설명문 40여 곳 보강. '인바운드 링크 부족'은 사이트 밖 과제.
- 주의: 영어권 6개 판은 서로 겹치는 글이 많아(2026-12-02 점검) 구글이 하나만 고를 수 있다 — 판마다 그 나라 제도에 맞춘 글을 유지할 것.
