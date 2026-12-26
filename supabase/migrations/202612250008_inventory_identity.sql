-- ORINDLE 008: bind reservations to campaign ownership, placement and idempotency identity.
begin;
create or replace function public.reserve_inventory(p_user uuid,p_campaign uuid,p_type text,p_key text,p_minutes integer default 15) returns uuid language plpgsql security definer set search_path=public as $$
declare cfg record; campaign record; existing record; total integer; capacity integer; used integer; reservation uuid; begin
 if p_type not in ('sidebar','spotlight') or p_minutes<1 or p_minutes>30 then raise exception 'Invalid reservation'; end if;
 select * into cfg from public.ad_inventory_config where id=1 for update;
 if cfg.active is not true then raise exception 'Inventory is inactive'; end if;
 select * into campaign from public.ad_campaigns where id=p_campaign for update;
 if campaign.id is null or campaign.advertiser_id<>p_user then raise exception 'Campaign does not belong to this advertiser'; end if;
 if campaign.placement_type<>p_type then raise exception 'Campaign placement does not match the requested type'; end if;
 select id,campaign_id,placement_type into existing from public.booking_reservations where advertiser_id=p_user and idempotency_key=p_key and status='reserved' and expires_at>now();
 if existing.id is not null then
  if existing.campaign_id<>p_campaign or existing.placement_type<>p_type then raise exception 'Reservation key belongs to a different campaign or placement'; end if;
  return existing.id;
 end if;
 if campaign.entitled and campaign.status='active' and (campaign.effective_until is null or campaign.effective_until>now()) then raise exception 'Campaign is already booked'; end if;
 select count(*) into total from public.ad_campaigns c where c.status='active' and c.entitled and (c.effective_until is null or c.effective_until>now());
 total:=total+(select count(*) from public.booking_reservations where status='reserved' and expires_at>now());
 if total>=cfg.total_campaign_limit then raise exception 'Advertising inventory is full'; end if;
 capacity:=case when p_type='sidebar' then cfg.sidebar_campaign_limit else cfg.spotlight_campaign_limit end;
 if capacity is null then raise exception 'Advertising allocation is not configured'; end if;
 select count(*) into used from public.ad_campaigns c where c.placement_type=p_type and c.status='active' and c.entitled and (c.effective_until is null or c.effective_until>now());
 used:=used+(select count(*) from public.booking_reservations where placement_type=p_type and status='reserved' and expires_at>now());
 if used>=capacity then raise exception 'This placement is full'; end if;
 insert into public.booking_reservations(advertiser_id,campaign_id,placement_type,idempotency_key,expires_at) values(p_user,p_campaign,p_type,p_key,now()+make_interval(mins=>p_minutes)) returning id into reservation; return reservation;
end; $$;
revoke all on function public.reserve_inventory(uuid,uuid,text,text,integer) from public,anon,authenticated;
grant execute on function public.reserve_inventory(uuid,uuid,text,text,integer) to service_role;
commit;
