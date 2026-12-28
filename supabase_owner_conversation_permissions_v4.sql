-- BRAVIC v4: owner-only execution grants for audited private-message review RPCs.
-- Idempotent: safe to run again. Each function must retain its internal
-- bravic_admin_require_owner() guard and fixed search_path.
revoke all on function public.bravic_admin_list_conversations() from public, anon;
revoke all on function public.bravic_admin_read_conversation(uuid, uuid, integer) from public, anon;
revoke all on function public.bravic_admin_read_member_messages(uuid, text, text, integer) from public, anon;

grant execute on function public.bravic_admin_list_conversations() to authenticated;
grant execute on function public.bravic_admin_read_conversation(uuid, uuid, integer) to authenticated;
grant execute on function public.bravic_admin_read_member_messages(uuid, text, text, integer) to authenticated;

-- Do not grant direct execution of the owner-check helper.
revoke all on function public.bravic_admin_require_owner() from public, anon, authenticated;
