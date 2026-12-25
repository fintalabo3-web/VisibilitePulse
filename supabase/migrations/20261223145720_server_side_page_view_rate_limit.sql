-- Recovered verbatim from Supabase migration history.
-- Original version: 20261223145720
-- Original name: server_side_page_view_rate_limit

create table if not exists private.page_view_rate_events (
  id bigint generated always as identity primary key,
  ip_hash text not null,
  occurred_at timestamptz not null default now()
);
create index if not exists page_view_rate_events_ip_time_idx
  on private.page_view_rate_events (ip_hash, occurred_at desc);

create or replace function public.vp_track_public_visit(p_path text, p_ip_hash text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := now();
  v_recent_10m integer;
  v_recent_day integer;
begin
  if p_path is null or p_path !~ '^/[^?#[:cntrl:]]{0,119}$'
     or p_ip_hash is null or p_ip_hash !~ '^[0-9a-f]{64}$' then
    return jsonb_build_object('ok', false, 'reason', 'invalid');
  end if;

  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_ip_hash, 0));

  select count(*) into v_recent_10m
  from private.page_view_rate_events
  where ip_hash = p_ip_hash and occurred_at > v_now - interval '10 minutes';

  if v_recent_10m >= 20 then
    return jsonb_build_object('ok', false, 'reason', 'rate_limited');
  end if;

  select count(*) into v_recent_day
  from private.page_view_rate_events
  where ip_hash = p_ip_hash and occurred_at > v_now - interval '24 hours';

  if v_recent_day >= 100 then
    return jsonb_build_object('ok', false, 'reason', 'rate_limited');
  end if;

  insert into private.page_view_rate_events (ip_hash, occurred_at) values (p_ip_hash, v_now);
  insert into public.page_view (path, day, count)
  values (p_path, pg_catalog.to_char(v_now at time zone 'UTC', 'YYYY-MM-DD'), 1);

  delete from private.page_view_rate_events
  where occurred_at < v_now - interval '48 hours';

  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.vp_track_public_visit(text, text) from public, anon, authenticated;
grant execute on function public.vp_track_public_visit(text, text) to service_role;
revoke all on table private.page_view_rate_events from public, anon, authenticated;

