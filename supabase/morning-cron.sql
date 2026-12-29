-- Run AFTER deploying functions and a successful owner-only acceptance test.
-- Store project_url and morning_job_secret in Supabase Vault first.
-- morning_job_secret must equal the Edge Function MORNING_JOB_SECRET.
-- Never paste actual secret values into this repository.
create extension if not exists pg_cron;
create extension if not exists pg_net with schema extensions;

-- pg_cron schedules are UTC: 22:00 UTC = 07:00 Asia/Seoul the next day.
-- One batch/minute, 07:00–07:59; transient failures retry with a stable mail key.
select cron.schedule('morning-delivery', '* 22 * * *', $job$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name='project_url') || '/functions/v1/morning-dispatch',
    headers := jsonb_build_object('Content-Type','application/json','Authorization','Bearer ' ||
      (select decrypted_secret from vault.decrypted_secrets where name='morning_job_secret')),
    body := '{}'::jsonb,
    timeout_milliseconds := 55000
  );
$job$);
select cron.schedule('morning-cleanup', '15 * * * *', $job$
  delete from public.morning_subscribers where confirmed_at is null and consented_at < now()-interval '7 days';
  delete from public.morning_deliveries where edition_date < current_date-30;
  delete from public.morning_confirmation_budget where day < current_date-7;
$job$);
