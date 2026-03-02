-- AppMasr initial production schema
-- Arabic-first SaaS with Supabase Auth + RLS

create extension if not exists "pgcrypto";

create type public.app_role as enum ('admin', 'moderator', 'member');
create type public.moderation_status as enum ('pending', 'approved', 'rejected');
create type public.subscription_tier as enum ('basic', 'pro', 'enterprise');
create type public.subscription_status as enum ('active', 'canceled', 'past_due', 'incomplete');
create type public.ad_placement as enum ('home_top', 'sidebar', 'content_inline');

create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  code public.app_role not null unique,
  name_ar text not null,
  name_en text not null,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text not null unique,
  role_id uuid not null references public.roles(id),
  locale text not null default 'ar-EG' check (locale in ('ar-EG', 'en')),
  avatar_url text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_ar text not null,
  name_en text not null,
  created_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.apps (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name_ar text not null,
  name_en text not null,
  short_description_ar text not null,
  short_description_en text not null,
  full_description_ar text not null,
  full_description_en text not null,
  category_id uuid not null references public.categories(id),
  version text not null,
  source_license text not null,
  is_open_source boolean not null default true check (is_open_source = true),
  is_premium boolean not null default false,
  is_featured boolean not null default false,
  moderation_status public.moderation_status not null default 'pending',
  published_at timestamptz,
  author_id uuid not null references public.users(id) on delete cascade,
  file_url text not null,
  cover_image_url text,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.tutorials (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title_ar text not null,
  title_en text not null,
  excerpt_ar text not null,
  excerpt_en text not null,
  body_ar text not null,
  body_en text not null,
  is_premium boolean not null default false,
  moderation_status public.moderation_status not null default 'pending',
  author_id uuid not null references public.users(id) on delete cascade,
  category_id uuid not null references public.categories(id),
  cover_image_url text,
  published_at timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.downloads (
  id uuid primary key default gen_random_uuid(),
  app_id uuid not null references public.apps(id) on delete cascade,
  user_id uuid references public.users(id) on delete set null,
  guest_identifier text,
  ip_hash text,
  created_at timestamptz not null default timezone('utc', now()),
  check ((user_id is not null) or (guest_identifier is not null))
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  tier public.subscription_tier not null,
  status public.subscription_status not null,
  provider text not null default 'stripe',
  provider_subscription_id text unique,
  current_period_start timestamptz,
  current_period_end timestamptz,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.ads (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  placement public.ad_placement not null,
  image_url text not null,
  target_url text not null,
  is_active boolean not null default true,
  starts_at timestamptz,
  ends_at timestamptz,
  created_by uuid not null references public.users(id) on delete cascade,
  created_at timestamptz not null default timezone('utc', now()),
  updated_at timestamptz not null default timezone('utc', now())
);

create table if not exists public.analytics (
  id uuid primary key default gen_random_uuid(),
  event_name text not null,
  user_id uuid references public.users(id) on delete set null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists idx_apps_moderation_status on public.apps(moderation_status);
create index if not exists idx_apps_published_at on public.apps(published_at desc);
create index if not exists idx_tutorials_moderation_status on public.tutorials(moderation_status);
create index if not exists idx_tutorials_published_at on public.tutorials(published_at desc);
create index if not exists idx_downloads_user_id_created_at on public.downloads(user_id, created_at desc);
create index if not exists idx_downloads_guest_identifier_created_at on public.downloads(guest_identifier, created_at desc);
create index if not exists idx_subscriptions_user_id on public.subscriptions(user_id);
create index if not exists idx_ads_placement_active on public.ads(placement, is_active);
create index if not exists idx_analytics_event_name_created_at on public.analytics(event_name, created_at desc);

insert into public.roles (code, name_ar, name_en)
values
  ('admin', 'مدير', 'Admin'),
  ('moderator', 'مشرف', 'Moderator'),
  ('member', 'عضو', 'Member')
on conflict (code) do update
set
  name_ar = excluded.name_ar,
  name_en = excluded.name_en;

insert into public.categories (slug, name_ar, name_en)
values
  ('android-tools', 'أدوات أندرويد', 'Android Tools'),
  ('repair-utilities', 'أدوات الصيانة', 'Repair Utilities'),
  ('flashing-guides', 'أدلة التفليش', 'Flashing Guides'),
  ('tutorials', 'شروحات', 'Tutorials')
on conflict (slug) do update
set
  name_ar = excluded.name_ar,
  name_en = excluded.name_en;

create or replace function public.update_timestamp()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = timezone('utc', now());
  return new;
end;
$$;

create or replace function public.is_admin(uid uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.users u
    join public.roles r on r.id = u.role_id
    where u.id = uid
      and r.code = 'admin'
  );
$$;

create or replace function public.is_moderator_or_admin(uid uuid default auth.uid())
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.users u
    join public.roles r on r.id = u.role_id
    where u.id = uid
      and r.code in ('admin', 'moderator')
  );
$$;

create or replace function public.handle_new_auth_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  member_role_id uuid;
begin
  select id into member_role_id
  from public.roles
  where code = 'member'
  limit 1;

  insert into public.users (id, full_name, email, role_id, locale)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    new.email,
    member_role_id,
    coalesce(new.raw_user_meta_data ->> 'locale', 'ar-EG')
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_auth_user();

drop trigger if exists users_set_updated_at on public.users;
create trigger users_set_updated_at
before update on public.users
for each row execute procedure public.update_timestamp();

drop trigger if exists apps_set_updated_at on public.apps;
create trigger apps_set_updated_at
before update on public.apps
for each row execute procedure public.update_timestamp();

drop trigger if exists tutorials_set_updated_at on public.tutorials;
create trigger tutorials_set_updated_at
before update on public.tutorials
for each row execute procedure public.update_timestamp();

drop trigger if exists subscriptions_set_updated_at on public.subscriptions;
create trigger subscriptions_set_updated_at
before update on public.subscriptions
for each row execute procedure public.update_timestamp();

drop trigger if exists ads_set_updated_at on public.ads;
create trigger ads_set_updated_at
before update on public.ads
for each row execute procedure public.update_timestamp();

alter table public.roles enable row level security;
alter table public.users enable row level security;
alter table public.categories enable row level security;
alter table public.apps enable row level security;
alter table public.tutorials enable row level security;
alter table public.downloads enable row level security;
alter table public.subscriptions enable row level security;
alter table public.ads enable row level security;
alter table public.analytics enable row level security;

drop policy if exists "roles_read_all" on public.roles;
create policy "roles_read_all" on public.roles
for select
using (true);

drop policy if exists "users_read_own_or_admin" on public.users;
create policy "users_read_own_or_admin" on public.users
for select
using ((id = auth.uid()) or public.is_admin());

drop policy if exists "users_update_own_or_admin" on public.users;
create policy "users_update_own_or_admin" on public.users
for update
using ((id = auth.uid()) or public.is_admin())
with check ((id = auth.uid()) or public.is_admin());

drop policy if exists "categories_read_all" on public.categories;
create policy "categories_read_all" on public.categories
for select
using (true);

drop policy if exists "categories_manage_admin_mod" on public.categories;
create policy "categories_manage_admin_mod" on public.categories
for all
using (public.is_moderator_or_admin())
with check (public.is_moderator_or_admin());

drop policy if exists "apps_read_public_approved" on public.apps;
create policy "apps_read_public_approved" on public.apps
for select
using (
  moderation_status = 'approved'
  and published_at is not null
);

drop policy if exists "apps_insert_author" on public.apps;
create policy "apps_insert_author" on public.apps
for insert
with check (
  auth.uid() = author_id
  and is_open_source = true
);

drop policy if exists "apps_update_author_or_mod" on public.apps;
create policy "apps_update_author_or_mod" on public.apps
for update
using ((auth.uid() = author_id) or public.is_moderator_or_admin())
with check ((auth.uid() = author_id) or public.is_moderator_or_admin());

drop policy if exists "tutorials_read_public_approved" on public.tutorials;
create policy "tutorials_read_public_approved" on public.tutorials
for select
using (
  moderation_status = 'approved'
  and published_at is not null
);

drop policy if exists "tutorials_insert_author" on public.tutorials;
create policy "tutorials_insert_author" on public.tutorials
for insert
with check (auth.uid() = author_id);

drop policy if exists "tutorials_update_author_or_mod" on public.tutorials;
create policy "tutorials_update_author_or_mod" on public.tutorials
for update
using ((auth.uid() = author_id) or public.is_moderator_or_admin())
with check ((auth.uid() = author_id) or public.is_moderator_or_admin());

drop policy if exists "downloads_read_own" on public.downloads;
create policy "downloads_read_own" on public.downloads
for select
using (user_id = auth.uid());

drop policy if exists "downloads_insert_authenticated" on public.downloads;
create policy "downloads_insert_authenticated" on public.downloads
for insert
with check (
  auth.role() = 'authenticated'
  and user_id = auth.uid()
);

drop policy if exists "downloads_insert_guest" on public.downloads;
create policy "downloads_insert_guest" on public.downloads
for insert
with check (
  auth.role() = 'anon'
  and user_id is null
  and guest_identifier is not null
);

drop policy if exists "subscriptions_read_own_or_admin" on public.subscriptions;
create policy "subscriptions_read_own_or_admin" on public.subscriptions
for select
using ((user_id = auth.uid()) or public.is_admin());

drop policy if exists "subscriptions_manage_admin" on public.subscriptions;
create policy "subscriptions_manage_admin" on public.subscriptions
for all
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "ads_read_active_public" on public.ads;
create policy "ads_read_active_public" on public.ads
for select
using (is_active = true);

drop policy if exists "ads_manage_admin" on public.ads;
create policy "ads_manage_admin" on public.ads
for all
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "analytics_insert_any" on public.analytics;
create policy "analytics_insert_any" on public.analytics
for insert
with check (true);

drop policy if exists "analytics_read_admin" on public.analytics;
create policy "analytics_read_admin" on public.analytics
for select
using (public.is_admin());

insert into storage.buckets (id, name, public)
values
  ('app-files', 'app-files', false),
  ('covers', 'covers', true)
on conflict (id) do nothing;

drop policy if exists "covers_public_read" on storage.objects;
create policy "covers_public_read" on storage.objects
for select
using (bucket_id = 'covers');

drop policy if exists "authenticated_upload_files" on storage.objects;
create policy "authenticated_upload_files" on storage.objects
for insert
with check (
  auth.role() = 'authenticated'
  and bucket_id in ('app-files', 'covers')
);

drop policy if exists "owner_update_files" on storage.objects;
create policy "owner_update_files" on storage.objects
for update
using (auth.uid() = owner)
with check (auth.uid() = owner);

drop policy if exists "admin_manage_storage" on storage.objects;
create policy "admin_manage_storage" on storage.objects
for all
using (public.is_admin())
with check (public.is_admin());
