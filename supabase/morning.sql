-- 별도 일간 구독: 기존 회원/새 글 구독자를 이 표로 복사하지 않는다.
begin;
create table if not exists public.morning_settings (
  id boolean primary key default true check(id),
  enabled boolean not null default false,
  daily_confirm_limit integer not null default 20 check(daily_confirm_limit between 1 and 1000)
);
insert into public.morning_settings(id) values(true) on conflict do nothing;
create table if not exists public.morning_subscribers (
  id uuid primary key default gen_random_uuid(), email text not null unique,
  confirm_token uuid not null default gen_random_uuid() unique,
  stop_token uuid not null default gen_random_uuid() unique,
  consent_version text not null, consented_at timestamptz not null default now(),
  confirmed_at timestamptz, last_confirmation_at timestamptz
);
create table if not exists public.morning_confirmation_budget (
  day date primary key, used integer not null default 0
);
create table if not exists public.morning_editions (
  date date primary key, manifest jsonb not null,
  pdf_path text not null, created_at timestamptz not null default now(),
  revoked_at timestamptz
);
create table if not exists public.morning_deliveries (
  edition_date date references public.morning_editions(date) on delete cascade,
  subscriber_id uuid references public.morning_subscribers(id) on delete cascade,
  state text not null default 'pending' check(state in ('pending','sending','sent')),
  leased_at timestamptz, provider_id text, sent_at timestamptz,
  primary key(edition_date,subscriber_id)
);
alter table public.morning_settings enable row level security;
alter table public.morning_subscribers enable row level security;
alter table public.morning_confirmation_budget enable row level security;
alter table public.morning_editions enable row level security;
alter table public.morning_deliveries enable row level security;
revoke all on public.morning_settings, public.morning_subscribers, public.morning_confirmation_budget, public.morning_editions, public.morning_deliveries from anon, authenticated;
grant all on public.morning_settings, public.morning_subscribers, public.morning_confirmation_budget, public.morning_editions, public.morning_deliveries to service_role;

-- Serialized budget and reservation: concurrent bot requests cannot overspend the cap.
create or replace function public.morning_reserve_confirmation(p_email text, p_version text)
returns setof public.morning_subscribers language plpgsql security definer set search_path=public as $$
declare s public.morning_subscribers; lim integer; used_count integer; day_kst date := (now() at time zone 'Asia/Seoul')::date;
begin
  select daily_confirm_limit into lim from morning_settings where id and enabled for update;
  if not found then raise exception 'disabled'; end if;
  delete from morning_subscribers where confirmed_at is null and consented_at < now()-interval '7 days';
  select * into s from morning_subscribers where email=p_email for update;
  if found and (s.confirmed_at is not null or s.last_confirmation_at > now()-interval '10 minutes') then return; end if;
  insert into morning_confirmation_budget(day) values(day_kst) on conflict do nothing;
  select used into used_count from morning_confirmation_budget where day=day_kst for update;
  if used_count >= lim then raise exception 'confirmation limit'; end if;
  insert into morning_subscribers(email,consent_version,last_confirmation_at) values(p_email,p_version,now())
    on conflict(email) do update set last_confirmation_at=now() returning * into s;
  update morning_confirmation_budget set used=used+1 where day=day_kst;
  return next s;
end $$;

create or replace function public.morning_claim(p_day date)
returns table(subscriber_id uuid,email text,stop_token uuid) language plpgsql security definer set search_path=public as $$
begin
  if p_day <> (now() at time zone 'Asia/Seoul')::date
    or extract(hour from now() at time zone 'Asia/Seoul') <> 7
    or not exists(select 1 from morning_settings where id and enabled)
    or not exists(select 1 from morning_editions where date=p_day and revoked_at is null) then return; end if;
  insert into morning_deliveries(edition_date,subscriber_id)
    select p_day,s.id from morning_subscribers s where s.confirmed_at is not null
      and s.confirmed_at < ((p_day::timestamp at time zone 'Asia/Seoul') + interval '7 hours')
    on conflict do nothing;
  return query
    with batch as (
      select d.subscriber_id from morning_deliveries d
      where d.edition_date=p_day and (d.state='pending' or (d.state='sending' and d.leased_at<now()-interval '5 minutes'))
      order by d.subscriber_id for update skip locked limit 20
    ), claimed as (
      update morning_deliveries d set state='sending',leased_at=now()
      from batch b where d.edition_date=p_day and d.subscriber_id=b.subscriber_id returning d.subscriber_id
    ) select s.id,s.email,s.stop_token from claimed c join morning_subscribers s on s.id=c.subscriber_id;
end $$;
revoke all on function public.morning_reserve_confirmation(text,text), public.morning_claim(date) from public, anon, authenticated;
grant execute on function public.morning_reserve_confirmation(text,text), public.morning_claim(date) to service_role;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('morning-private','morning-private',false,8388608,array['application/pdf','application/json','text/plain'])
on conflict(id) do nothing;
commit;

-- Run cleanup independently of subscriptions and deliveries (pg_cron must be enabled).
-- select cron.schedule('morning-cleanup','15 * * * *', $job$
--   delete from public.morning_subscribers where confirmed_at is null and consented_at < now()-interval '7 days';
--   delete from public.morning_deliveries where edition_date < current_date-30;
--   delete from public.morning_confirmation_budget where day < current_date-7;
-- $job$);
