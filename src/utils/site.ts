import { isNoindexEdition } from './noindex-editions.mjs';

/** base 설정(GitHub Pages 하위 경로 등)을 끝 슬래시 없이 정규화한 값. base가 '/'이면 빈 문자열. */
export const BASE = import.meta.env.BASE_URL.replace(/\/+$/, '');

/** 내부 링크 경로 앞에 base를 붙인다. 예: withBase('/blog/') → '/저장소명/blog/' */
export function withBase(path: string): string {
  const normalized = path.startsWith('/') ? path : `/${path}`;
  return `${BASE}${normalized}`;
}

/** 현재 pathname에서 base를 떼어낸 사이트 내부 경로를 돌려준다. */
export function stripBase(pathname: string): string {
  const stripped =
    BASE && pathname.startsWith(BASE) ? pathname.slice(BASE.length) : pathname;
  return stripped || '/';
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

// ── 검색엔진 소유 확인 코드 ──────────────────────────────────
// 각 서비스에서 발급받은 메타태그의 content 값만 넣으면
// 모든 페이지 <head>에 확인용 메타태그가 자동으로 들어간다. 비우면 출력 안 함.
// 예: <meta name="naver-site-verification" content="abc123" /> → 'abc123'
export const NAVER_SITE_VERIFICATION = 'f98a7fd2869d359cbadc089f5403db28d5cadd70';

// ── 방문자 통계 (GoatCounter) ────────────────────────────────
// goatcounter.com 가입 시 정한 코드를 넣으면 전 페이지에 집계 스크립트가 붙고,
// 블로그 카드에 글별 조회수도 표시된다(공개 카운터 API, 인증 불필요).
// 예: 코드가 'hospital-ai-lab'이면 대시보드는 https://hospital-ai-lab.goatcounter.com
// 필수: GoatCounter 사이트 설정에서 "Allow using the visitor counter"를 켜야
// 조회수 API(/counter/*.json)가 동작한다 (기본값은 꺼짐).
export const GOATCOUNTER_CODE = 'hospital-ai-lab';

// ── 회원 기능 (Supabase) ─────────────────────────────────────
// Supabase 프로젝트를 만든 뒤 Project Settings → API의 URL과 anon public 키를 넣는다.
// 비어 있으면 회원가입·로그인·강의노트는 "준비 중"으로 표시된다.
export const SUPABASE_URL = 'https://qasjbbkegjqilrqylvdb.supabase.co';
export const SUPABASE_ANON_KEY =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFhc2piYmtlZ2pxaWxycXlsdmRiIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODMxNDQwMzgsImV4cCI6MjA5ODcyMDAzOH0.s9KhnZjvcIaPxOdiT0yFwcR2VeAXzJMqdLZn0TiQvdg';
// 개인정보 처리방침 버전 (방침 개정 시 날짜 갱신 — 동의 기록에 함께 저장됨)
// 2026-07-11: 휴대폰번호의 이용 목적에 "서비스 관련 중요 안내·알림 전달" 추가
// 2026-09-13: 구글 애드센스 도입에 따라 "쿠키와 광고" 절 신설
export const PRIVACY_POLICY_VERSION = '2026-09-13';
// 관리자(오너) 이메일 — supabase/setup.sql의 is_admin()과 일치해야 한다
export const ADMIN_EMAIL = 'choyj80@naver.com';
export const GOOGLE_SITE_VERIFICATION = '5zd4BPyIzNe4dZJnx59GxYhFTkVoNQmcRoIJ9YS_f4Q';

// ── 구글 애드센스 (2026-09-13 신설) ──────────────────────────
// 이 코드가 모든 페이지 <head>에 들어가면 그 자체로 애드센스 사이트
// 소유 확인(코드 스니펫 방식)도 함께 해결된다. 광고 단위 배치는 이후
// 애드센스가 "자동 광고"로 알아서 넣거나, 별도로 슬롯을 만들어야 한다.
export const ADSENSE_CLIENT = 'ca-pub-5343478987026041';

// 광고를 싣지 않는 모음 페이지(2026-11-26, 오너 지시): 주로 다른 곳의 제목·링크·자료를 모아 보여 주는 화면.
// 게시자 정책은 부가 가치 없이 타인의 콘텐츠를 옮긴 화면의 광고를 금지한다. 모든 언어판에 같은 주소 규칙을 쓴다.
const NO_AD_PAGES = /\/(news|events|gov-support|subsidies|ai-digest|videos|youtube|research)\/?$/;
// 애드센스 심사 대비(2026-11-26): 게시자 콘텐츠가 중심이 아닌 화면 — 목록·메뉴 허브, 자동 모음, 자료 조회 화면,
// 회원 전용 안내, 문의·개인정보 쪽 — 에도 광고를 싣지 않는다. 글·가이드·점검표·용어·문답에는 싣는다.
const NO_AD_HUBS = /\/(blog|series|tips|practice|patients|calendar|updates|notes|contact|privacy)\/?$/;
// 비행기 지도(/flights/, 2026-12-27)는 외부 공개 자료를 보여 주는 조회 화면이라 같은 규칙.
const NO_AD_SECTIONS = /^(\/[a-z]{2})?\/(portal|series|flights|blog\/category)(\/|$)/;
// 색인에서 뺀 언어판(src/utils/noindex-editions.mjs)에도 광고를 싣지 않는다(2026-12-02, 애드센스 '가치가 별로 없는 콘텐츠' 대응).
export const adsAllowed = (pathname: string) =>
  !isNoindexEdition(pathname) && !NO_AD_PAGES.test(pathname) && !NO_AD_HUBS.test(pathname) && !NO_AD_SECTIONS.test(pathname);

export const SITE_TITLE = '병원 AI 연구소';
export const SITE_TAGLINE = '의료 현장의 문제를 AI로 풉니다.';

// 홈 화면 하단에는 "계속 업데이트되고 있습니다 · 마지막 업데이트 {날짜}"만
// 표시한다. 날짜는 마지막 git 커밋에서 빌드 시 자동으로 구한다(index.astro).
// 방문자에게 의미 없는 버전 숫자(v0.9)는 2026-07-12에 뺐다.
export const CONTACT_EMAIL = 'choyj80@naver.com';
export const YOUTUBE_CHANNEL_URL = 'https://www.youtube.com/@HospitalAILAB';
// 오너의 네이버 블로그(2026-11-20 오너가 알려 준 주소). 푸터 링크와 구조화 데이터 sameAs에 함께 쓴다.
export const NAVER_BLOG_URL = 'https://blog.naver.com/choyj80';
// 구조화 데이터(Person·Organization)의 sameAs: 같은 운영자의 공식 채널. 검색·답변 엔진이 한 개체로 묶는 근거다.
export const SAME_AS = [YOUTUBE_CHANNEL_URL, NAVER_BLOG_URL];
export const DISCLAIMER =
  '본 사이트의 콘텐츠는 일반적인 정보 제공과 연구·교육 목적이며, 특정 환자에 대한 의학적 진단이나 조언을 대신하지 않습니다.';

// ── 새 글 알림 메일 발송 상태 (2026-09-20) ───────────────────
// 글 하단·연재·점검표 구독 안내(SubscribeCta)가 "메일로 받기"를 내세울지 정한다.
// ⚠️ RESEND_API_KEY·SUPABASE_SERVICE_ROLE_KEY가 GitHub Secrets에 등록되고 도메인
//    인증까지 끝나 실제로 메일이 나가는 걸 확인한 **뒤에만** true로 바꿀 것.
//    false인 지금은 발송이 한 번도 된 적 없으므로 메일 알림을 약속하지 않고
//    RSS·회원가입(강의노트)만 안내한다. (HANDOFF §8 참고)
export const EMAIL_NEWSLETTER_LIVE = false;
// 이메일만 넣는 구독칸(2026-12-29). supabase/NEWSLETTER-GUIDE.md의 설치를 마치고
// 실제 메일이 오는 것을 확인할 수 있을 때 true로 바꾼다. false면 입력칸과 처리방침의 구독 항목이 숨는다.
export const NEWSLETTER_FORM_LIVE = false;

// ── 콘텐츠 보안 정책(CSP, 2026-10-24) ─────────────────────────────
// GitHub Pages는 응답 헤더를 못 바꿔서 <meta http-equiv>로 넣는다(frame-ancestors는 메타로 불가).
// 허용 출처는 사이트가 실제로 쓰는 곳뿐이다: 광고(AdSense)·방문자 통계(GoatCounter)·회원/저장소(Supabase)·
// 관리자 GitHub API·관리자 페이지의 supabase-js(jsDelivr)·유튜브 임베드. 'unsafe-inline'은 Astro 인라인 스크립트 때문에
// 남겨 두었다 — 그래도 임의의 외부 스크립트 로드·외부로 데이터 전송·객체/베이스 주소 바꿔치기는 막힌다.
// ⚠️ 새 외부 서비스를 쓰면 여기에 출처를 더하지 않으면 브라우저가 차단한다.
export const CSP =
  "default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://pagead2.googlesyndication.com https://*.googlesyndication.com https://*.doubleclick.net https://*.google.com https://*.adtrafficquality.google https://www.googletagservices.com https://adservice.google.com https://partner.googleadservices.com https://gc.zgo.at https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' data: https://fonts.gstatic.com; img-src 'self' data: blob: https:; media-src 'self' https:; connect-src 'self' https://*.supabase.co wss://*.supabase.co https://api.github.com https://raw.githubusercontent.com https://*.goatcounter.com https://gc.zgo.at https://cdn.jsdelivr.net https://*.google.com https://*.googlesyndication.com https://*.doubleclick.net https://*.adtrafficquality.google; frame-src https://www.youtube.com https://www.youtube-nocookie.com https://*.google.com https://*.doubleclick.net https://*.googlesyndication.com; object-src 'none'; base-uri 'self'; form-action 'self' https://*.supabase.co";
