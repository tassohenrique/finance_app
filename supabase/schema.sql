-- Execute este arquivo inteiro no SQL Editor do seu projeto Supabase
-- (painel do projeto → SQL Editor → New query → cole tudo → Run).

-- ============================================================
-- PERFIS (nome + avatar de cada usuário)
-- ============================================================
create table if not exists public.profiles (
  id uuid references auth.users on delete cascade primary key,
  name text not null default 'Você',
  avatar_type text check (avatar_type in ('photo', 'preset')) default 'preset',
  avatar_value text default 'fox',
  updated_at timestamptz default now()
);

alter table public.profiles enable row level security;

create policy "Usuários veem o próprio perfil"
  on public.profiles for select
  using (auth.uid() = id);

create policy "Usuários criam o próprio perfil"
  on public.profiles for insert
  with check (auth.uid() = id);

create policy "Usuários atualizam o próprio perfil"
  on public.profiles for update
  using (auth.uid() = id);

-- Cria o perfil automaticamente assim que alguém se cadastra
create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name)
  values (new.id, coalesce(new.raw_user_meta_data->>'name', 'Você'));
  return new;
end;
$$ language plpgsql security definer;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ============================================================
-- TRANSAÇÕES
-- ============================================================
create table if not exists public.transactions (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  description text not null,
  amount numeric(12, 2) not null check (amount > 0),
  type text not null check (type in ('receita', 'despesa')),
  date date not null,
  category text not null,
  recurring_id uuid,
  created_at timestamptz default now()
);

alter table public.transactions enable row level security;

create policy "Usuários veem suas transações"
  on public.transactions for select using (auth.uid() = user_id);
create policy "Usuários criam suas transações"
  on public.transactions for insert with check (auth.uid() = user_id);
create policy "Usuários atualizam suas transações"
  on public.transactions for update using (auth.uid() = user_id);
create policy "Usuários excluem suas transações"
  on public.transactions for delete using (auth.uid() = user_id);

create index if not exists transactions_user_date_idx
  on public.transactions (user_id, date desc);

-- ============================================================
-- LANÇAMENTOS RECORRENTES (templates: aluguel, assinaturas etc.)
-- ============================================================
create table if not exists public.recurring_templates (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  description text not null,
  amount numeric(12, 2) not null check (amount > 0),
  type text not null check (type in ('receita', 'despesa')),
  category text not null,
  day_of_month int not null check (day_of_month between 1 and 31),
  start_month text not null,
  active boolean not null default true,
  created_at timestamptz default now()
);

alter table public.recurring_templates enable row level security;

create policy "Usuários veem seus templates"
  on public.recurring_templates for select using (auth.uid() = user_id);
create policy "Usuários criam seus templates"
  on public.recurring_templates for insert with check (auth.uid() = user_id);
create policy "Usuários atualizam seus templates"
  on public.recurring_templates for update using (auth.uid() = user_id);

-- ============================================================
-- FOTOS DE PERFIL (Storage)
-- ============================================================
insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

create policy "Avatares são publicamente visíveis"
  on storage.objects for select
  using (bucket_id = 'avatars');

create policy "Usuários enviam seus próprios avatares"
  on storage.objects for insert
  with check (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Usuários atualizam seus próprios avatares"
  on storage.objects for update
  using (bucket_id = 'avatars' and auth.uid()::text = (storage.foldername(name))[1]);
