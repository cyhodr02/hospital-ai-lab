-- 이메일만 넣는 새 글 알림 구독자 (회원가입과 별개). Supabase SQL Editor에 붙여넣고 Run.
create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  token uuid not null unique default gen_random_uuid(), -- 확인·수신거부 링크용
  consented_at timestamptz not null default now(),      -- 동의 일시
  confirmed_at timestamptz,                             -- 확인 메일의 버튼을 누른 일시
  mail_sent_at timestamptz                              -- 확인 메일을 마지막으로 보낸 일시
);

-- 정책을 하나도 만들지 않으므로 브라우저(anon·로그인 사용자)는 읽지도 쓰지도 못한다.
-- Edge Function과 GitHub Actions가 service_role 키로만 다룬다.
alter table public.newsletter_subscribers enable row level security;
revoke all on public.newsletter_subscribers from anon, authenticated;
