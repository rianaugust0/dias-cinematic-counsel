create type public.app_role as enum ('admin');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users can read their own roles" on public.user_roles
  for select to authenticated using (user_id = auth.uid());

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.user_roles where user_id = _user_id and role = _role
  )
$$;

create table public.solicitacoes_atendimento (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  nome text not null check (char_length(nome) between 2 and 120),
  telefone text not null check (char_length(telefone) between 10 and 20),
  assunto text not null check (assunto in ('Empresarial', 'Trabalhista', 'Criminal', 'Outro assunto')),
  pagina text not null default 'home' check (char_length(pagina) <= 40),
  consentimento_em timestamptz not null default now(),
  status text not null default 'novo' check (status in ('novo', 'atendido'))
);
grant select, update, delete on public.solicitacoes_atendimento to authenticated;
grant all on public.solicitacoes_atendimento to service_role;
alter table public.solicitacoes_atendimento enable row level security;
create policy "Admins can read requests" on public.solicitacoes_atendimento
  for select to authenticated using (public.has_role(auth.uid(), 'admin'));
create policy "Admins can update requests" on public.solicitacoes_atendimento
  for update to authenticated using (public.has_role(auth.uid(), 'admin')) with check (public.has_role(auth.uid(), 'admin'));
create policy "Admins can delete requests" on public.solicitacoes_atendimento
  for delete to authenticated using (public.has_role(auth.uid(), 'admin'));

do $$
begin
  if exists (select 1 from pg_policies where roles && array['public', 'anon']::name[] and concat(qual, ' ', with_check) ~ '(^|[^A-Za-z0-9_.]|public\.)has_role\(') then
    raise exception 'a policy that calls has_role still applies to anon: add to authenticated before this revoke';
  end if;
end $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;