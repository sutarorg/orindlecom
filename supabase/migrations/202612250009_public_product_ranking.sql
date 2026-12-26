-- ORINDLE 009: rank all published products before pagination; never rank by ad spend.
begin;
create or replace function public.public_product_ranking(p_category text,p_pricing text,p_search text,p_start timestamptz,p_end timestamptz,p_sort text,p_page integer,p_size integer)
returns table(id uuid,total bigint) language plpgsql stable security definer set search_path=public as $$
begin
  if p_page<1 or p_page>1000 or p_size<1 or p_size>100 then raise exception 'Invalid product page'; end if;
  if p_sort not in ('popular','newest','trending') then raise exception 'Invalid product sort'; end if;
  return query with ranked as (
    select p.id,p.published_at,count(v.user_id) votes from public.products p
    left join public.product_votes v on v.product_id=p.id
    where p.status='published'
      and (p_category is null or p.category_id=p_category)
      and (p_pricing is null or p.pricing_type=p_pricing)
      and (p_search is null or p.name ilike '%'||p_search||'%' or p.tagline ilike '%'||p_search||'%' or p.description ilike '%'||p_search||'%')
      and (p_start is null or p.published_at>=p_start) and (p_end is null or p.published_at<p_end)
    group by p.id,p.published_at
  ), totals as (select count(*) matches from ranked), ordered as (
    select r.id,row_number() over(order by case when p_sort='newest' then r.published_at end desc,case when p_sort<>'newest' then r.votes end desc,r.published_at desc,r.id asc) position from ranked r
  ), page as (select o.id,o.position from ordered o where o.position>(p_page-1)*p_size and o.position<=p_page*p_size)
  select page.id,totals.matches from totals left join page on true order by page.position;
end; $$;
revoke all on function public.public_product_ranking(text,text,text,timestamptz,timestamptz,text,integer,integer) from public,anon,authenticated;
grant execute on function public.public_product_ranking(text,text,text,timestamptz,timestamptz,text,integer,integer) to service_role;
commit;
