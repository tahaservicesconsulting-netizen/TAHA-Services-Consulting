-- TAHA SERVICES CONSULTING 710 — schéma initial Supabase
-- À exécuter dans Supabase > SQL Editor.
create extension if not exists pgcrypto;

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  sort_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.realisations (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  location text,
  image_url text,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.site_settings (
  id integer primary key check (id = 1),
  company_name text not null default 'TAHA SERVICES CONSULTING 710',
  phone text not null default '+221 76 931 55 18',
  address text not null default 'Mbour II, Thiès, Sénégal',
  email text,
  whatsapp text default '221769315518'
);
insert into public.site_settings(id) values (1) on conflict (id) do nothing;

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;
alter table public.services enable row level security;
alter table public.realisations enable row level security;
alter table public.site_settings enable row level security;
alter table public.messages enable row level security;

-- L'administrateur ne peut lire que sa propre inscription.
drop policy if exists "admin can read own row" on public.admins;
create policy "admin can read own row" on public.admins for select to authenticated using (user_id = auth.uid());

-- Contenu public en lecture ; écriture réservée à l'administrateur inscrit.
drop policy if exists "public read services" on public.services;
create policy "public read services" on public.services for select to anon, authenticated using (active = true or exists (select 1 from public.admins a where a.user_id = auth.uid()));
drop policy if exists "admin manage services" on public.services;
create policy "admin manage services" on public.services for all to authenticated using (exists (select 1 from public.admins a where a.user_id = auth.uid())) with check (exists (select 1 from public.admins a where a.user_id = auth.uid()));

drop policy if exists "public read realisations" on public.realisations;
create policy "public read realisations" on public.realisations for select to anon, authenticated using (active = true or exists (select 1 from public.admins a where a.user_id = auth.uid()));
drop policy if exists "admin manage realisations" on public.realisations;
create policy "admin manage realisations" on public.realisations for all to authenticated using (exists (select 1 from public.admins a where a.user_id = auth.uid())) with check (exists (select 1 from public.admins a where a.user_id = auth.uid()));

drop policy if exists "public read settings" on public.site_settings;
create policy "public read settings" on public.site_settings for select to anon, authenticated using (true);
drop policy if exists "admin update settings" on public.site_settings;
create policy "admin update settings" on public.site_settings for all to authenticated using (exists (select 1 from public.admins a where a.user_id = auth.uid())) with check (exists (select 1 from public.admins a where a.user_id = auth.uid()));

-- Le public peut envoyer une demande, mais ne peut pas lire ni modifier les messages.
drop policy if exists "anyone can send message" on public.messages;
create policy "anyone can send message" on public.messages for insert to anon, authenticated with check (char_length(name) between 2 and 120 and char_length(phone) between 6 and 30 and char_length(message) between 5 and 5000);
drop policy if exists "admin read messages" on public.messages;
create policy "admin read messages" on public.messages for select to authenticated using (exists (select 1 from public.admins a where a.user_id = auth.uid()));

-- Stockage public des images ; seul l'administrateur peut téléverser / supprimer.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values ('realisations','realisations',true,6291456,array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set public = true, file_size_limit = 6291456, allowed_mime_types = array['image/jpeg','image/png','image/webp'];

drop policy if exists "public view project photos" on storage.objects;
create policy "public view project photos" on storage.objects for select to anon, authenticated using (bucket_id = 'realisations');
drop policy if exists "admin upload project photos" on storage.objects;
create policy "admin upload project photos" on storage.objects for insert to authenticated with check (bucket_id = 'realisations' and exists (select 1 from public.admins a where a.user_id = auth.uid()));
drop policy if exists "admin update project photos" on storage.objects;
create policy "admin update project photos" on storage.objects for update to authenticated using (bucket_id = 'realisations' and exists (select 1 from public.admins a where a.user_id = auth.uid())) with check (bucket_id = 'realisations' and exists (select 1 from public.admins a where a.user_id = auth.uid()));
drop policy if exists "admin delete project photos" on storage.objects;
create policy "admin delete project photos" on storage.objects for delete to authenticated using (bucket_id = 'realisations' and exists (select 1 from public.admins a where a.user_id = auth.uid()));

-- Données initiales basées sur les informations communiquées par la cliente.
insert into public.services(title,description,sort_order) values
('Conception & réalisation','Conception suivie de la réalisation de bâtiments.',1),
('Plans d’architecture et béton armé','Élaboration de plans d’architecture et de plans béton armé.',2),
('Suivi administratif','Dépôt de bail, autorisations, enregistrement et dossiers liés aux autorisations.',3)
on conflict do nothing;
