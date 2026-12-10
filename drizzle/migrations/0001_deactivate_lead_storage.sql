drop policy if exists "Admins can read requests" on public.solicitacoes_atendimento;
drop policy if exists "Admins can update requests" on public.solicitacoes_atendimento;
drop policy if exists "Admins can delete requests" on public.solicitacoes_atendimento;
drop policy if exists "Users can read their own roles" on public.user_roles;
revoke all on public.solicitacoes_atendimento from anon, authenticated;
revoke all on public.user_roles from anon, authenticated;
revoke execute on function public.has_role(uuid, public.app_role) from authenticated;
comment on table public.solicitacoes_atendimento is 'DEPRECATED: the site no longer stores contact requests; empty and unused.';
comment on table public.user_roles is 'DEPRECATED: the admin panel was removed; empty and unused.';