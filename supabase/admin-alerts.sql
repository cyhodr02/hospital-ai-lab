-- 관리자 로그 + 텔레그램 알림 (2026-12-30)
-- Supabase 대시보드 → SQL Editor 에 전체를 붙여넣고 Run. 몇 번 다시 실행해도 안전합니다.
-- setup.sql 을 먼저 실행한 프로젝트에서만 동작합니다(is_admin, profiles, admin_secrets 사용).
--
-- 텔레그램 봇 토큰과 채팅 ID는 이 파일에 적지 않습니다. 관리자 화면(/admin/)의
-- '텔레그램 알림' 칸에 저장하면 admin_secrets(관리자만 읽기)에 들어갑니다.

create extension if not exists pg_net;
create extension if not exists pg_cron;

-- ── 활동 로그 ────────────────────────────────────────────────
create table if not exists public.activity_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  kind text not null,       -- member, subscriber, judge, note, app, setting, report
  message text not null     -- 개인정보(이름·이메일·전화)는 넣지 않는다
);
alter table public.activity_log enable row level security;
revoke all on public.activity_log from anon, authenticated;
grant select on public.activity_log to authenticated;
drop policy if exists "activity_log_select_admin" on public.activity_log;
create policy "activity_log_select_admin" on public.activity_log
  for select using (public.is_admin());

-- ── 텔레그램 보내기(서버 안에서만 실행) ──────────────────────
create or replace function public.telegram_send(p_text text)
returns bigint
language plpgsql security definer set search_path = public
as $$
declare
  v_token text;
  v_chat text;
begin
  select value into v_token from admin_secrets where key = 'telegram_bot_token';
  select value into v_chat from admin_secrets where key = 'telegram_chat_id';
  if v_token is null or v_chat is null then
    return null;
  end if;
  return net.http_post(
    url := 'https://api.telegram.org/bot' || v_token || '/sendMessage',
    body := jsonb_build_object('chat_id', v_chat, 'text', left(p_text, 3800), 'disable_web_page_preview', true)
  );
end
$$;
revoke all on function public.telegram_send(text) from public, anon, authenticated;

-- 로그 한 줄이 쌓일 때마다 알림. 누구나 넣을 수 있는 심사 제출로 도배되지 않게 1시간 30건까지만 보낸다.
create or replace function public.activity_notify()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if new.kind <> 'report'
     and (select count(*) from activity_log where at > now() - interval '1 hour') <= 30 then
    begin
      perform telegram_send('[병원 AI 연구소] ' || new.message);
    exception when others then
      null; -- 알림이 실패해도 가입·저장은 그대로 진행한다
    end;
  end if;
  return new;
end
$$;
revoke all on function public.activity_notify() from public, anon, authenticated;
drop trigger if exists activity_log_notify on public.activity_log;
create trigger activity_log_notify after insert on public.activity_log
  for each row execute function public.activity_notify();

-- ── 변경을 로그에 남기는 트리거 ──────────────────────────────
create or replace function public.activity_record()
returns trigger
language plpgsql security definer set search_path = public
as $$
declare
  v_kind text := tg_argv[0];
  v_label text := tg_argv[1];
  v_verb text := case tg_op when 'INSERT' then '추가' when 'UPDATE' then '수정' else '삭제' end;
  v_extra text := '';
  v_row jsonb;
begin
  begin
    if tg_table_name = 'profiles' then
      v_verb := case tg_op when 'INSERT' then '가입' when 'UPDATE' then '정보 수정' else '탈퇴·삭제' end;
      v_extra := ' (현재 회원 ' || (select count(*) from profiles) || '명)';
    elsif tg_table_name = 'admin_secrets' then
      if tg_op = 'DELETE' then v_row := to_jsonb(old); else v_row := to_jsonb(new); end if;
      v_extra := ': ' || (v_row ->> 'key');
    end if;
    insert into activity_log(kind, message) values (v_kind, v_label || ' ' || v_verb || v_extra);
  exception when others then
    null; -- 로그가 실패해도 원래 작업은 막지 않는다
  end;
  return null;
end
$$;
revoke all on function public.activity_record() from public, anon, authenticated;

do $$
declare
  r record;
begin
  for r in select * from (values
    ('profiles', 'member', '회원', 'insert or update or delete'),
    ('newsletter_subscribers', 'subscriber', '새 글 알림 구독', 'insert or delete'),
    ('morning_subscribers', 'subscriber', '아침 구독', 'insert or delete'),
    ('ai_judge_submissions', 'judge', 'AI 심사 제출', 'insert or delete'),
    ('lecture_notes', 'note', '강의노트', 'insert or update or delete'),
    ('ai_apps', 'app', 'AI로 만든 앱', 'insert or update or delete'),
    ('admin_secrets', 'setting', '관리자 설정', 'insert or update or delete')
  ) as t(tbl, kind, label, ops)
  loop
    if to_regclass('public.' || r.tbl) is not null then
      execute format('drop trigger if exists activity_record on public.%I', r.tbl);
      execute format(
        'create trigger activity_record after %s on public.%I for each row execute function public.activity_record(%L, %L)',
        r.ops, r.tbl, r.kind, r.label);
    end if;
  end loop;
end
$$;

-- ── 관리자 화면에서 부르는 조회 ──────────────────────────────
create or replace function public.admin_login_log()
returns table(email text, created_at timestamptz, last_sign_in_at timestamptz)
language plpgsql security definer set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'not authorized'; end if;
  return query
    select u.email::text, u.created_at, u.last_sign_in_at
    from auth.users u order by u.last_sign_in_at desc nulls last limit 100;
end
$$;

create or replace function public.admin_subscriber_log()
returns table(list text, email text, consented_at timestamptz, confirmed_at timestamptz)
language plpgsql security definer set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'not authorized'; end if;
  if to_regclass('public.newsletter_subscribers') is not null then
    return query select '새 글 알림'::text, s.email, s.consented_at, s.confirmed_at
      from newsletter_subscribers s order by s.consented_at desc limit 100;
  end if;
  if to_regclass('public.morning_subscribers') is not null then
    return query select '아침 구독'::text, s.email, s.consented_at, s.confirmed_at
      from morning_subscribers s order by s.consented_at desc limit 100;
  end if;
end
$$;

create or replace function public.admin_telegram_test()
returns text
language plpgsql security definer set search_path = public
as $$
begin
  if not public.is_admin() then raise exception 'not authorized'; end if;
  if telegram_send('[병원 AI 연구소] 텔레그램 알림 시험 메시지입니다.') is null then
    return '토큰이나 채팅 ID가 저장돼 있지 않습니다.';
  end if;
  return '보냈습니다. 텔레그램을 확인해 주세요.';
end
$$;

revoke all on function public.admin_login_log(), public.admin_subscriber_log(), public.admin_telegram_test() from public, anon;
grant execute on function public.admin_login_log(), public.admin_subscriber_log(), public.admin_telegram_test() to authenticated;

-- ── 매일 아침 보고(오전 9시, 한국 시각) ──────────────────────
-- pg_net 은 요청을 보낸 뒤 답이 나중에 오므로 두 단계로 나눈다: 8:55 조회 요청, 9:00 정리해 발송.
create table if not exists public.report_requests (
  name text primary key,
  request_id bigint,
  asked_at timestamptz not null default now()
);
alter table public.report_requests enable row level security;
revoke all on public.report_requests from anon, authenticated;

create or replace function public.daily_report_prepare()
returns void
language plpgsql security definer set search_path = public
as $$
declare
  v_today timestamptz := date_trunc('day', now() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul';
  v_yday timestamptz;
  v_month timestamptz;
  v_gc text;
  v_gh text;
  v_url text := 'https://hospital-ai-lab.goatcounter.com/api/v0/stats/total';
  v_fmt text := 'YYYY-MM-DD"T"HH24:MI:SS"Z"';
  v_headers jsonb;
begin
  v_yday := v_today - interval '1 day';
  v_month := date_trunc('month', v_yday at time zone 'Asia/Seoul') at time zone 'Asia/Seoul';
  delete from report_requests;

  select value into v_gc from admin_secrets where key = 'goatcounter_token';
  if v_gc is not null then
    v_headers := jsonb_build_object('Authorization', 'Bearer ' || v_gc, 'Content-Type', 'application/json');
    insert into report_requests(name, request_id) values
      ('day', net.http_get(url := v_url, headers := v_headers, params := jsonb_build_object(
        'start', to_char(v_yday at time zone 'UTC', v_fmt), 'end', to_char(v_today at time zone 'UTC', v_fmt))));
    insert into report_requests(name, request_id) values
      ('month', net.http_get(url := v_url, headers := v_headers, params := jsonb_build_object(
        'start', to_char(v_month at time zone 'UTC', v_fmt), 'end', to_char(v_today at time zone 'UTC', v_fmt))));
  end if;

  select value into v_gh from admin_secrets where key = 'github_pat';
  v_headers := jsonb_build_object('User-Agent', 'admin-report', 'Accept', 'application/vnd.github+json');
  if v_gh is not null then
    v_headers := v_headers || jsonb_build_object('Authorization', 'Bearer ' || v_gh);
  end if;
  insert into report_requests(name, request_id) values
    ('commits', net.http_get(url := 'https://api.github.com/repos/cyhodr02/hospital-ai-lab/commits',
      headers := v_headers, params := jsonb_build_object(
        'since', to_char(v_yday at time zone 'UTC', v_fmt), 'until', to_char(v_today at time zone 'UTC', v_fmt), 'per_page', '100')));
end
$$;

create or replace function public.daily_report_send()
returns void
language plpgsql security definer set search_path = public
as $$
declare
  v_today timestamptz := date_trunc('day', now() at time zone 'Asia/Seoul') at time zone 'Asia/Seoul';
  v_yday timestamptz := v_today - interval '1 day';
  v_day text := '확인 못 함';
  v_month text := '확인 못 함';
  v_commits jsonb;
  v_list text := '';
  v_text text;
  r record;
begin
  for r in
    select q.name, h.content from report_requests q
    join net._http_response h on h.id = q.request_id
    where h.status_code = 200
  loop
    begin
      if r.name = 'day' then v_day := ((r.content::jsonb) ->> 'total') || '회';
      elsif r.name = 'month' then v_month := ((r.content::jsonb) ->> 'total') || '회';
      else v_commits := r.content::jsonb;
      end if;
    exception when others then null;
    end;
  end loop;

  if v_commits is not null then
    select coalesce(string_agg('· ' || m, E'\n'), '') into v_list from (
      select split_part(c -> 'commit' ->> 'message', E'\n', 1) as m
      from jsonb_array_elements(v_commits) c
      where (c -> 'commit' ->> 'message') !~ '^유지보수'
      limit 10) t;
  end if;

  v_text := '[병원 AI 연구소] ' || to_char(v_yday at time zone 'Asia/Seoul', 'MM월 DD일') || ' 보고'
    || E'\n접속: ' || v_day || ' / 이번 달 누적: ' || v_month
    || E'\n새 회원: ' || (select count(*) from profiles where created_at >= v_yday and created_at < v_today)
    || '명 / 전체 ' || (select count(*) from profiles) || '명'
    || E'\nAI 심사 제출: ' || (select count(*) from ai_judge_submissions where created_at >= v_yday and created_at < v_today) || '건'
    || E'\n사이트 변경: ' || coalesce(jsonb_array_length(v_commits)::text || '건', '확인 못 함');
  if v_list <> '' then
    v_text := v_text || E'\n' || v_list;
  end if;

  perform telegram_send(v_text);
  insert into activity_log(kind, message) values ('report', v_text);
end
$$;
revoke all on function public.daily_report_prepare(), public.daily_report_send() from public, anon, authenticated;

select cron.schedule('admin-report-prepare', '55 23 * * *', 'select public.daily_report_prepare()');
select cron.schedule('admin-report-send', '0 0 * * *', 'select public.daily_report_send()');
