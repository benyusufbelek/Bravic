-- BRAVIC Toplu Yönetim Paneli v2 - Supabase SQL
-- Bu migration mevcut owner kontrol fonksiyonunu kullanır.
-- Güvenlik: service_role anahtarını asla tarayıcıya koymayın.

create or replace function public.bravic_admin_list_content(p_query text default '')
returns table(content_type text,id uuid,title_or_body text,owner_id uuid,created_at timestamptz,is_removed boolean,is_locked boolean)
language plpgsql security definer set search_path=''
as $$
begin
 perform public.bravic_admin_require_owner();
 insert into private.bravic_admin_audit(actor_id,action,target_type,details)
 values ((select auth.uid()),'content_list_view','content',jsonb_build_object('query',left(coalesce(p_query,''),100)));
 return query
 select 'topic'::text,t.id,t.title,t.created_by,t.created_at,false,t.is_locked
 from public.topics t where coalesce(p_query,'')='' or t.title ilike '%'||left(p_query,100)||'%'
 union all
 select 'entry'::text,e.id,left(e.body,500),e.author_id,e.created_at,e.is_removed,false
 from public.entries e where coalesce(p_query,'')='' or e.body ilike '%'||left(p_query,100)||'%'
 order by 5 desc limit 300;
end; $$;

create or replace function public.bravic_admin_moderate_entry(p_entry_id uuid,p_action text)
returns boolean language plpgsql security definer set search_path=''
as $$
begin
 perform public.bravic_admin_require_owner();
 if p_action not in ('hide','restore') then raise exception 'invalid_action'; end if;
 update public.entries set is_removed=(p_action='hide'),updated_at=now() where id=p_entry_id;
 if not found then raise exception 'entry_not_found'; end if;
 insert into private.bravic_admin_audit(actor_id,action,target_type,target_id,details)
 values ((select auth.uid()),'entry_'||p_action,'entry',p_entry_id::text,'{}'::jsonb);
 return true;
end; $$;

create or replace function public.bravic_admin_set_topic_lock(p_topic_id uuid,p_locked boolean)
returns boolean language plpgsql security definer set search_path=''
as $$
begin
 perform public.bravic_admin_require_owner();
 update public.topics set is_locked=p_locked where id=p_topic_id;
 if not found then raise exception 'topic_not_found'; end if;
 insert into private.bravic_admin_audit(actor_id,action,target_type,target_id,details)
 values ((select auth.uid()),case when p_locked then 'topic_locked' else 'topic_unlocked' end,'topic',p_topic_id::text,'{}'::jsonb);
 return true;
end; $$;

create or replace function public.bravic_admin_update_report(p_report_id uuid,p_status text)
returns boolean language plpgsql security definer set search_path=''
as $$
begin
 perform public.bravic_admin_require_owner();
 if p_status not in ('pending','reviewing','resolved','rejected') then raise exception 'invalid_status'; end if;
 update public.entry_reports set status=p_status where id=p_report_id;
 if not found then raise exception 'report_not_found'; end if;
 insert into private.bravic_admin_audit(actor_id,action,target_type,target_id,details)
 values ((select auth.uid()),'report_status_updated','entry_report',p_report_id::text,jsonb_build_object('status',p_status));
 return true;
end; $$;

create or replace function public.bravic_admin_list_legal_requests()
returns table(id uuid,authority_name text,authority_type text,official_reference text,legal_basis text,requested_scope text,requested_from timestamptz,requested_until timestamptz,status text,submitted_at timestamptz,review_note text,expires_at timestamptz,fulfilled_at timestamptz)
language plpgsql security definer set search_path=''
as $$
begin
 perform public.bravic_admin_require_owner();
 insert into private.bravic_admin_audit(actor_id,action,target_type,details)
 values ((select auth.uid()),'legal_requests_view','legal_access_requests','{}'::jsonb);
 return query select l.id,l.authority_name,l.authority_type,l.official_reference,l.legal_basis,l.requested_scope,l.requested_from,l.requested_until,l.status,l.submitted_at,l.review_note,l.expires_at,l.fulfilled_at
 from private.legal_access_requests l order by l.submitted_at desc limit 300;
end; $$;

create or replace function public.bravic_admin_create_legal_request(
 p_authority_name text,p_authority_type text,p_official_reference text,p_legal_basis text,p_requested_scope text,
 p_requested_from timestamptz default null,p_requested_until timestamptz default null,p_review_note text default null
) returns uuid language plpgsql security definer set search_path=''
as $$
declare new_id uuid;
begin
 perform public.bravic_admin_require_owner();
 if length(trim(coalesce(p_authority_name,'')))<2 or length(trim(coalesce(p_official_reference,'')))<2
 or length(trim(coalesce(p_legal_basis,'')))<5 or length(trim(coalesce(p_requested_scope,'')))<5 then raise exception 'required_fields_missing'; end if;
 if p_requested_from is not null and p_requested_until is not null and p_requested_from>p_requested_until then raise exception 'invalid_date_range'; end if;
 insert into private.legal_access_requests(authority_name,authority_type,official_reference,legal_basis,requested_scope,requested_from,requested_until,status,reviewed_by,reviewed_at,review_note)
 values(left(trim(p_authority_name),200),left(trim(p_authority_type),100),left(trim(p_official_reference),200),left(trim(p_legal_basis),2000),left(trim(p_requested_scope),4000),p_requested_from,p_requested_until,'under_review',(select auth.uid()),now(),left(coalesce(p_review_note,''),4000))
 returning id into new_id;
 insert into private.bravic_admin_audit(actor_id,action,target_type,target_id,legal_request_id,details)
 values ((select auth.uid()),'legal_request_created','legal_access_request',new_id::text,new_id,jsonb_build_object('authority',left(p_authority_name,200),'reference',left(p_official_reference,200)));
 return new_id;
end; $$;

create or replace function public.bravic_admin_update_legal_request(p_request_id uuid,p_status text,p_note text default null,p_expiry timestamptz default null)
returns boolean language plpgsql security definer set search_path=''
as $$
begin
 perform public.bravic_admin_require_owner();
 if p_status not in ('under_review','approved','rejected','fulfilled','closed') then raise exception 'invalid_status'; end if;
 update private.legal_access_requests set status=p_status,reviewed_by=(select auth.uid()),reviewed_at=now(),review_note=left(coalesce(p_note,''),4000),expires_at=p_expiry,
 fulfilled_at=case when p_status='fulfilled' then now() else fulfilled_at end where id=p_request_id;
 if not found then raise exception 'request_not_found'; end if;
 insert into private.bravic_admin_audit(actor_id,action,target_type,target_id,legal_request_id,details)
 values ((select auth.uid()),'legal_request_status_updated','legal_access_request',p_request_id::text,p_request_id,jsonb_build_object('status',p_status));
 return true;
end; $$;

create or replace function public.bravic_admin_list_audit(p_limit integer default 100)
returns table(id bigint,actor_id uuid,action text,target_type text,target_id text,legal_request_id uuid,details jsonb,created_at timestamptz)
language plpgsql security definer set search_path=''
as $$
begin
 perform public.bravic_admin_require_owner();
 return query select a.id,a.actor_id,a.action,a.target_type,a.target_id,a.legal_request_id,a.details,a.created_at
 from private.bravic_admin_audit a order by a.created_at desc limit greatest(1,least(coalesce(p_limit,100),300));
end; $$;

revoke all on function public.bravic_admin_list_content(text) from public,anon;
revoke all on function public.bravic_admin_moderate_entry(uuid,text) from public,anon;
revoke all on function public.bravic_admin_set_topic_lock(uuid,boolean) from public,anon;
revoke all on function public.bravic_admin_update_report(uuid,text) from public,anon;
revoke all on function public.bravic_admin_list_legal_requests() from public,anon;
revoke all on function public.bravic_admin_create_legal_request(text,text,text,text,text,timestamptz,timestamptz,text) from public,anon;
revoke all on function public.bravic_admin_update_legal_request(uuid,text,text,timestamptz) from public,anon;
revoke all on function public.bravic_admin_list_audit(integer) from public,anon;

grant execute on function public.bravic_admin_list_content(text) to authenticated;
grant execute on function public.bravic_admin_moderate_entry(uuid,text) to authenticated;
grant execute on function public.bravic_admin_set_topic_lock(uuid,boolean) to authenticated;
grant execute on function public.bravic_admin_update_report(uuid,text) to authenticated;
grant execute on function public.bravic_admin_list_legal_requests() to authenticated;
grant execute on function public.bravic_admin_create_legal_request(text,text,text,text,text,timestamptz,timestamptz,text) to authenticated;
grant execute on function public.bravic_admin_update_legal_request(uuid,text,text,timestamptz) to authenticated;
grant execute on function public.bravic_admin_list_audit(integer) to authenticated;
