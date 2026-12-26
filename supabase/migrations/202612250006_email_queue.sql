begin;
alter table public.email_logs add column if not exists idempotency_key text;
create unique index if not exists email_logs_idempotency on public.email_logs(idempotency_key);
create or replace function public.claim_email_queue(p_seconds integer default 180) returns table(message_id bigint,payload jsonb,read_ct integer) language plpgsql security definer set search_path=public as $$ declare message record; begin for message in select * from pgmq.read('orindle_email',p_seconds,1) loop return query select message.msg_id,message.message,message.read_ct; end loop; end; $$;
create or replace function public.finish_email_queue(p_message bigint) returns void language plpgsql security definer set search_path=public as $$ begin perform pgmq.delete('orindle_email',p_message); end; $$;
revoke all on function public.claim_email_queue(integer) from public,anon,authenticated; revoke all on function public.finish_email_queue(bigint) from public,anon,authenticated;
grant execute on function public.claim_email_queue(integer) to service_role; grant execute on function public.finish_email_queue(bigint) to service_role;
commit;
