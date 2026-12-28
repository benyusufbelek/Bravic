-- BRAVIC v3: owner-only explicit global conversation access + profile-scoped review.
-- The functions themselves call bravic_admin_require_owner() before returning data.
revoke all on function public.bravic_admin_list_conversations() from public, anon;
revoke all on function public.bravic_admin_read_conversation(uuid,uuid,integer) from public, anon;
grant execute on function public.bravic_admin_list_conversations() to authenticated;
grant execute on function public.bravic_admin_read_conversation(uuid,uuid,integer) to authenticated;

-- Keep profile-scoped access available to the authenticated role; owner guard is inside.
revoke all on function public.bravic_admin_read_member_messages(uuid,text,text,integer) from public, anon;
grant execute on function public.bravic_admin_read_member_messages(uuid,text,text,integer) to authenticated;
