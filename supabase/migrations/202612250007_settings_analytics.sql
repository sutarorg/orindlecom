begin;
create table public.system_settings (key text primary key, value jsonb not null default '{}', updated_at timestamptz not null default now());
create trigger system_settings_updated before update on public.system_settings for each row execute function public.set_updated_at();
alter table public.system_settings enable row level security;
revoke all on public.system_settings from anon,authenticated; grant select,insert,update,delete on public.system_settings to service_role; grant select on public.system_settings to authenticated;
create policy system_settings_admin on public.system_settings for select to authenticated using(public.is_admin());
create or replace function public.analytics_summary(p_since timestamptz) returns table(visitors bigint,page_views bigint,visits_sent bigint) language sql stable security definer set search_path=public as $$ select count(distinct session_hash) filter(where kind='page_view'),count(*) filter(where kind='page_view'),count(*) filter(where kind='outbound') from public.analytics_events where occurred_at>=p_since; $$;
revoke all on function public.analytics_summary(timestamptz) from public,anon,authenticated; grant execute on function public.analytics_summary(timestamptz) to service_role;
commit;
