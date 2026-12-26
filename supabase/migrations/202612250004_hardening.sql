begin;
alter table public.products add constraint products_owner_profile_fk foreign key(owner_id) references public.profiles(id);
alter table public.comments add constraint comments_user_profile_fk foreign key(user_id) references public.profiles(id);
alter table public.ad_campaigns add constraint campaigns_advertiser_profile_fk foreign key(advertiser_id) references public.profiles(id);
alter table public.booking_reservations add constraint reservations_advertiser_profile_fk foreign key(advertiser_id) references public.profiles(id);
alter table public.ad_subscriptions add constraint subscriptions_advertiser_profile_fk foreign key(advertiser_id) references public.profiles(id);
alter table public.payment_transactions add constraint transactions_advertiser_profile_fk foreign key(advertiser_id) references public.profiles(id);
alter table public.crawl_jobs add constraint crawl_owner_profile_fk foreign key(owner_id) references public.profiles(id);
alter table public.admin_audit_logs add constraint audit_actor_profile_fk foreign key(actor_id) references public.profiles(id);
alter table public.product_reports add constraint product_report_user_profile_fk foreign key(user_id) references public.profiles(id);
alter table public.comment_reports add constraint comment_report_user_profile_fk foreign key(user_id) references public.profiles(id);
alter table public.payment_transactions add column if not exists provider_subscription_id text;
alter table public.payment_webhook_events add column if not exists processing_at timestamptz;
create index if not exists payment_provider_subscription on public.payment_transactions(provider_subscription_id);
create or replace function public.claim_payment_event(p_id text,p_type text,p_payload jsonb) returns boolean language plpgsql security definer set search_path=public as $$ declare claimed uuid; begin insert into public.payment_webhook_events(provider_event_id,type,payload,processing_at) values(p_id,p_type,p_payload,now()) on conflict(provider_event_id) do update set processing_at=now() where payment_webhook_events.processed_at is null and (payment_webhook_events.processing_at is null or payment_webhook_events.processing_at<now()-interval '2 minutes') returning id into claimed; return claimed is not null; end; $$;
revoke all on function public.claim_payment_event(text,text,jsonb) from public,anon,authenticated; grant execute on function public.claim_payment_event(text,text,jsonb) to service_role;
-- Direct product updates cannot mark removed or manipulate SEO; publication is validated by the API.
drop policy if exists products_update on public.products;
create policy products_update on public.products for update to authenticated using(owner_id=auth.uid()) with check(owner_id=auth.uid() and status in ('published','archived'));
-- API publishes with a service-role transaction; direct inserts still cannot set indexability.
create or replace function public.product_visibility_guard() returns trigger language plpgsql as $$ begin if new.status='published' and new.published_at is null then new.published_at=now(); end if; if new.description is distinct from old.description or new.tagline is distinct from old.tagline or new.website_url is distinct from old.website_url then new.seo_indexable=false; new.indexability_reason='insufficient_original_information'; end if; return new; end; $$;
-- The API computes the flag explicitly, so the guard is applied only to authenticated direct writes.
create or replace function public.product_direct_guard() returns trigger language plpgsql as $$ begin if current_user in ('anon','authenticated') then if new.status='published' and new.published_at is null then new.published_at=now(); end if; if new.description is distinct from old.description or new.tagline is distinct from old.tagline or new.website_url is distinct from old.website_url then new.seo_indexable=false; new.indexability_reason='insufficient_original_information'; end if; end if; return new; end; $$;
create trigger product_direct_guard before update on public.products for each row execute function public.product_direct_guard();
-- Publication and edits use the verified API transaction; direct client writes cannot bypass it.
revoke insert,update on public.products from authenticated;
-- Keep the active cap atomic even when an administrator edits the split.
create or replace function public.inventory_guard() returns trigger language plpgsql as $$ declare sidebar integer; spotlight integer; begin if new.sidebar_campaign_limit is not null and new.spotlight_campaign_limit is not null and new.sidebar_campaign_limit+new.spotlight_campaign_limit>20 then raise exception 'Combined campaign capacity cannot exceed 20'; end if; select count(*) into sidebar from public.ad_campaigns where placement_type='sidebar' and status='active' and entitled; select count(*) into spotlight from public.ad_campaigns where placement_type='spotlight' and status='active' and entitled; if (new.sidebar_campaign_limit is not null and new.sidebar_campaign_limit<sidebar) or (new.spotlight_campaign_limit is not null and new.spotlight_campaign_limit<spotlight) then raise exception 'Allocation cannot be lower than active entitled campaigns'; end if; return new; end; $$;
create trigger inventory_guard before update on public.ad_inventory_config for each row execute function public.inventory_guard();
commit;
