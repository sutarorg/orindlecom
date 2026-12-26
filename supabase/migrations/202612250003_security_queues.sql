-- ORINDLE 003: least-privilege RLS, private storage and durable queues.
begin;
create extension if not exists pgmq;
select pgmq.create('orindle_crawl');
select pgmq.create('orindle_email');
select pgmq.create('orindle_aggregation');

create or replace function public.is_admin() returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.user_roles where user_id=auth.uid() and role in ('admin','super_admin')); $$;
create or replace function public.is_product_owner(p uuid) returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.products where id=p and owner_id=auth.uid()); $$;
create or replace function public.is_campaign_owner(p uuid) returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from public.ad_campaigns where id=p and advertiser_id=auth.uid()); $$;
revoke all on function public.is_admin() from public; grant execute on function public.is_admin() to anon,authenticated,service_role;
revoke all on function public.is_product_owner(uuid) from public; grant execute on function public.is_product_owner(uuid) to anon,authenticated,service_role;
revoke all on function public.is_campaign_owner(uuid) from public; grant execute on function public.is_campaign_owner(uuid) to anon,authenticated,service_role;

DO $$ DECLARE r record; BEGIN FOR r IN SELECT tablename FROM pg_tables WHERE schemaname='public' LOOP EXECUTE format('alter table public.%I enable row level security',r.tablename); EXECUTE format('revoke all on public.%I from anon,authenticated',r.tablename); EXECUTE format('grant select,insert,update,delete on public.%I to service_role',r.tablename); END LOOP; END $$;

-- Public, read-only surfaces. Publication and search eligibility are independent.
grant select on public.categories,public.ad_slots to anon,authenticated;
create policy categories_read on public.categories for select to anon,authenticated using(true);
create policy ad_slots_read on public.ad_slots for select to anon,authenticated using(true);
grant select on public.profiles to anon,authenticated; grant insert,update on public.profiles to authenticated;
create policy profiles_public on public.profiles for select to anon,authenticated using(public_profile or id=auth.uid() or public.is_admin());
create policy profiles_insert on public.profiles for insert to authenticated with check(id=auth.uid());
create policy profiles_update on public.profiles for update to authenticated using(id=auth.uid()) with check(id=auth.uid());
revoke update on public.profiles from authenticated; grant update(id,username,display_name,avatar_path,cover_path,bio,location,website,social,public_profile,public_email,updated_at) on public.profiles to authenticated;
-- Explicitly do not grant verified_maker updates to users.
grant select,insert,update on public.user_settings to authenticated;
create policy settings_owner on public.user_settings for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
grant select on public.user_roles to authenticated;
create policy roles_self on public.user_roles for select to authenticated using(user_id=auth.uid() or public.is_admin());

grant select on public.products to anon,authenticated; grant insert,update on public.products to authenticated;
create policy products_public on public.products for select to anon,authenticated using(status='published' or owner_id=auth.uid() or public.is_admin());
create policy products_insert on public.products for insert to authenticated with check(owner_id=auth.uid() and status='published' and published_at is not null);
create policy products_update on public.products for update to authenticated using(owner_id=auth.uid()) with check(owner_id=auth.uid());
revoke update on public.products from authenticated; grant update(slug,name,tagline,website_url,normalized_domain,description,category_id,pricing_type,starting_price,pricing_currency,pricing_url,platforms,social,status,meta_title,meta_description,canonical_url,updated_at) on public.products to authenticated;
revoke insert on public.products from authenticated; grant insert(owner_id,slug,name,tagline,website_url,normalized_domain,description,category_id,pricing_type,starting_price,pricing_currency,pricing_url,platforms,social,status,published_at,meta_title,meta_description) on public.products to authenticated;
revoke update on public.products from authenticated; grant update(slug,name,tagline,website_url,normalized_domain,description,category_id,pricing_type,starting_price,pricing_currency,pricing_url,platforms,social,status,meta_title,meta_description,updated_at) on public.products to authenticated;
grant select on public.product_slug_history to anon,authenticated;
create policy slug_public on public.product_slug_history for select to anon,authenticated using(true);
grant select on public.product_tags,public.product_tag_assignments,public.product_features,public.product_social_links,public.product_updates,public.product_update_media to anon,authenticated;
create policy tags_public on public.product_tags for select to anon,authenticated using(true);
create policy tag_assignments_public on public.product_tag_assignments for select to anon,authenticated using(exists(select 1 from public.products p where p.id=product_id and p.status='published') or public.is_product_owner(product_id));
create policy features_public on public.product_features for select to anon,authenticated using(exists(select 1 from public.products p where p.id=product_id and p.status='published') or public.is_product_owner(product_id));
create policy social_public on public.product_social_links for select to anon,authenticated using(exists(select 1 from public.products p where p.id=product_id and p.status='published') or public.is_product_owner(product_id));
create policy updates_public on public.product_updates for select to anon,authenticated using(exists(select 1 from public.products p where p.id=product_id and p.status='published') or public.is_product_owner(product_id));
create policy update_media_public on public.product_update_media for select to anon,authenticated using(exists(select 1 from public.product_updates u join public.products p on p.id=u.product_id where u.id=update_id and p.status='published') or exists(select 1 from public.product_updates u where u.id=update_id and public.is_product_owner(u.product_id)));

grant select,insert,update,delete on public.product_media to authenticated;
create policy media_owner on public.product_media for all to authenticated using(owner_id=auth.uid()) with check(owner_id=auth.uid() and (product_id is null or public.is_product_owner(product_id)));
grant select on public.product_media to anon;
create policy media_public on public.product_media for select to anon using(product_id is not null and exists(select 1 from public.products p where p.id=product_id and p.status='published'));

grant select on public.comments to anon,authenticated; grant insert,update,delete on public.comments to authenticated;
create policy comments_public on public.comments for select to anon,authenticated using(status='published' and exists(select 1 from public.products p where p.id=product_id and p.status='published') or user_id=auth.uid() or public.is_admin());
create policy comments_create on public.comments for insert to authenticated with check(user_id=auth.uid() and status='published' and not pinned and exists(select 1 from public.products p where p.id=product_id and p.status='published'));
create policy comments_edit on public.comments for update to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid() and not pinned);
create policy comments_delete on public.comments for delete to authenticated using(user_id=auth.uid());
revoke update on public.comments from authenticated; grant update(content,updated_at) on public.comments to authenticated;
grant select,insert,delete on public.product_votes,public.product_bookmarks,public.comment_likes to authenticated;
create policy votes_owner on public.product_votes for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy bookmarks_owner on public.product_bookmarks for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
create policy likes_owner on public.comment_likes for all to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
grant select on public.product_votes,public.comment_likes to anon;
create policy votes_count on public.product_votes for select to anon using(exists(select 1 from public.products p where p.id=product_id and p.status='published'));
create policy likes_count on public.comment_likes for select to anon using(exists(select 1 from public.comments c join public.products p on p.id=c.product_id where c.id=comment_id and c.status='published' and p.status='published'));
grant insert on public.comment_reports,public.product_reports to authenticated;
create policy report_comment on public.comment_reports for insert to authenticated with check(user_id=auth.uid());
create policy report_product on public.product_reports for insert to authenticated with check(user_id=auth.uid());

grant select,insert on public.crawl_jobs to authenticated;
create policy crawl_owner on public.crawl_jobs for select to authenticated using(owner_id=auth.uid());
create policy crawl_submit on public.crawl_jobs for insert to authenticated with check(owner_id=auth.uid() and status='queued');
revoke insert on public.crawl_jobs from authenticated; grant insert(owner_id,submitted_url,normalized_host) on public.crawl_jobs to authenticated;
revoke update on public.crawl_jobs from authenticated;
grant select on public.crawl_sources,public.crawl_results,public.crawl_assets to authenticated;
create policy sources_owner on public.crawl_sources for select to authenticated using(exists(select 1 from public.crawl_jobs j where j.id=job_id and j.owner_id=auth.uid()));
create policy results_owner on public.crawl_results for select to authenticated using(exists(select 1 from public.crawl_jobs j where j.id=job_id and j.owner_id=auth.uid()));
create policy assets_owner on public.crawl_assets for select to authenticated using(exists(select 1 from public.crawl_jobs j where j.id=job_id and j.owner_id=auth.uid()));

grant select on public.ad_campaigns,public.ad_creatives,public.ad_subscriptions,public.booking_reservations,public.payment_transactions,public.billing_customers to authenticated;
create policy campaigns_owner on public.ad_campaigns for select to authenticated using(advertiser_id=auth.uid() or public.is_admin());
create policy creatives_owner on public.ad_creatives for select to authenticated using(public.is_campaign_owner(campaign_id));
create policy subscriptions_owner on public.ad_subscriptions for select to authenticated using(advertiser_id=auth.uid() or public.is_admin());
create policy reservations_owner on public.booking_reservations for select to authenticated using(advertiser_id=auth.uid() or public.is_admin());
create policy transactions_owner on public.payment_transactions for select to authenticated using(advertiser_id=auth.uid() or public.is_admin());
create policy billing_customer_owner on public.billing_customers for select to authenticated using(user_id=auth.uid());
grant select on public.ad_inventory_config to authenticated;
create policy inventory_admin on public.ad_inventory_config for select to authenticated using(public.is_admin());
grant select on public.admin_audit_logs,public.moderation_actions,public.user_suspensions,public.system_events to authenticated;
create policy audit_admin on public.admin_audit_logs for select to authenticated using(public.is_admin());
create policy moderation_admin on public.moderation_actions for select to authenticated using(public.is_admin());
create policy suspensions_admin on public.user_suspensions for select to authenticated using(public.is_admin());
create policy events_admin on public.system_events for select to authenticated using(public.is_admin());
grant select,update on public.notifications to authenticated;
create policy notifications_owner on public.notifications for select to authenticated using(user_id=auth.uid());
create policy notifications_read on public.notifications for update to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
revoke update on public.notifications from authenticated; grant update(read_at) on public.notifications to authenticated;

-- Server-only queue access. Consumer leases are separate from product publication states.
create or replace function public.claim_crawl_queue(p_worker text,p_seconds integer default 180) returns table(message_id bigint,job_id uuid,read_ct integer) language plpgsql security definer set search_path=public as $$ declare message record; begin for message in select * from pgmq.read('orindle_crawl',p_seconds,1) loop update public.crawl_jobs set status='running',attempt_count=attempt_count+1,worker_lease=p_worker,leased_until=now()+make_interval(secs=>p_seconds),queue_message_id=message.msg_id where id=(message.message->>'jobId')::uuid and status in ('queued','failed','running') and (leased_until is null or leased_until<now()); if found then return query select message.msg_id,(message.message->>'jobId')::uuid,message.read_ct; else if not exists(select 1 from public.crawl_jobs j where j.id=(message.message->>'jobId')::uuid and j.status in ('queued','failed','running')) then perform pgmq.delete('orindle_crawl',message.msg_id); end if; end if; end loop; end; $$;
create or replace function public.finish_crawl_queue(p_message bigint,p_job uuid,p_status text,p_failure text default null) returns void language plpgsql security definer set search_path=public as $$ begin update public.crawl_jobs set status=p_status,failure_code=p_failure,worker_lease=null,leased_until=null,finished_at=case when p_status in ('completed','partial','failed','cancelled') then now() else null end where id=p_job; perform pgmq.delete('orindle_crawl',p_message); end; $$;
create or replace function public.enqueue_email(p_payload jsonb) returns bigint language plpgsql security definer set search_path=public as $$ declare mid bigint; begin select pgmq.send('orindle_email',p_payload) into mid; return mid; end; $$;
create or replace function public.enqueue_crawl(p_job uuid) returns bigint language plpgsql security definer set search_path=public as $$ declare mid bigint; begin select pgmq.send('orindle_crawl',jsonb_build_object('jobId',p_job)) into mid; update public.crawl_jobs set queue_message_id=mid where id=p_job; return mid; end; $$;
revoke all on function public.enqueue_crawl(uuid) from public,anon,authenticated; grant execute on function public.enqueue_crawl(uuid) to service_role;
revoke all on function public.claim_crawl_queue(text,integer) from public,anon,authenticated; revoke all on function public.finish_crawl_queue(bigint,uuid,text,text) from public,anon,authenticated; revoke all on function public.enqueue_email(jsonb) from public,anon,authenticated;
grant execute on function public.claim_crawl_queue(text,integer) to service_role; grant execute on function public.finish_crawl_queue(bigint,uuid,text,text) to service_role; grant execute on function public.enqueue_email(jsonb) to service_role;

insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types) values('orindle-media','orindle-media',false,5242880,array['image/png','image/jpeg','image/webp','image/gif']) on conflict(id) do update set public=false,file_size_limit=5242880,allowed_mime_types=excluded.allowed_mime_types;
create policy media_objects_owner_read on storage.objects for select to authenticated using(bucket_id='orindle-media' and (storage.foldername(name))[1]=auth.uid()::text);
create policy media_objects_owner_insert on storage.objects for insert to authenticated with check(bucket_id='orindle-media' and (storage.foldername(name))[1]=auth.uid()::text);
create policy media_objects_owner_update on storage.objects for update to authenticated using(bucket_id='orindle-media' and (storage.foldername(name))[1]=auth.uid()::text) with check(bucket_id='orindle-media' and (storage.foldername(name))[1]=auth.uid()::text);
create policy media_objects_owner_delete on storage.objects for delete to authenticated using(bucket_id='orindle-media' and (storage.foldername(name))[1]=auth.uid()::text);
commit;
