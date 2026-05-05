-- so1kartinha — schema inicial
-- profiles, verifications, listings, listing_photos, listing_views, stripe_events
-- + storage buckets (listing-photos público, verification-documents privado)
-- + RLS, triggers, helpers

-- ============================================================================
-- ENUMS
-- ============================================================================

create type public.document_type as enum (
  'national_id',
  'passport',
  'drivers_license',
  'other'
);

create type public.verification_status as enum (
  'pending',
  'approved',
  'rejected'
);

create type public.listing_status as enum (
  'pending_payment',
  'active',
  'expired',
  'cancelled'
);

create type public.contact_method as enum (
  'whatsapp',
  'email',
  'instagram',
  'phone'
);

-- ============================================================================
-- HELPER: updated_at
-- ============================================================================

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ============================================================================
-- TABLE: profiles (1:1 com auth.users)
-- ============================================================================

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  avatar_url text,
  is_verified boolean not null default false,
  verified_at timestamptz,
  is_admin boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

-- Auto-cria profile quando user é criado em auth.users
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, display_name)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'display_name', split_part(new.email, '@', 1))
  );
  return new;
end;
$$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ============================================================================
-- HELPER: is_admin (security definer evita recursão de RLS no profiles).
-- Tem de vir DEPOIS de criar a tabela profiles (language sql valida o corpo
-- no momento do CREATE).
-- ============================================================================

create or replace function public.is_admin(uid uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select coalesce((select is_admin from public.profiles where id = uid), false);
$$;

-- ============================================================================
-- TABLE: verifications
-- ============================================================================

create table public.verifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  document_type public.document_type not null,
  document_path text not null,
  status public.verification_status not null default 'pending',
  submitted_at timestamptz not null default now(),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users(id) on delete set null,
  reviewer_notes text
);

create index verifications_user_id_idx on public.verifications(user_id);
create index verifications_status_idx on public.verifications(status);

-- Quando uma verificação é aprovada, marca o profile
create or replace function public.handle_verification_approved()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.status = 'approved' and (old.status is distinct from 'approved') then
    update public.profiles
    set is_verified = true,
        verified_at = now()
    where id = new.user_id;
  end if;
  return new;
end;
$$;

create trigger on_verification_approved
after update on public.verifications
for each row execute function public.handle_verification_approved();

-- ============================================================================
-- TABLE: listings
-- ============================================================================

create table public.listings (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  origin_city text not null,
  destination_city text not null,
  departure_date date not null,
  return_date date,
  available_kg numeric(5, 2) not null check (available_kg > 0),
  price_cents integer not null check (price_cents > 0),
  currency text not null default 'EUR',
  description text not null,
  contact_method public.contact_method not null,
  contact_value text not null,
  status public.listing_status not null default 'pending_payment',
  stripe_checkout_session_id text,
  stripe_payment_intent_id text,
  paid_at timestamptz,
  view_count integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (return_date is null or return_date >= departure_date)
);

create index listings_status_idx on public.listings(status);
create index listings_owner_id_idx on public.listings(owner_id);
create index listings_departure_date_idx on public.listings(departure_date);
create index listings_origin_destination_idx on public.listings(origin_city, destination_city);

create trigger listings_set_updated_at
before update on public.listings
for each row execute function public.set_updated_at();

-- ============================================================================
-- TABLE: listing_photos
-- ============================================================================

create table public.listing_photos (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references public.listings(id) on delete cascade,
  storage_path text not null,
  position integer not null default 0,
  created_at timestamptz not null default now()
);

create index listing_photos_listing_id_idx on public.listing_photos(listing_id);

-- ============================================================================
-- TABLE: listing_views (PK composta = unique por user/listing)
-- ============================================================================

create table public.listing_views (
  listing_id uuid not null references public.listings(id) on delete cascade,
  viewer_id uuid not null references auth.users(id) on delete cascade,
  first_viewed_at timestamptz not null default now(),
  primary key (listing_id, viewer_id)
);

-- Cada INSERT bem-sucedido = view nova → incrementa contador denormalizado
create or replace function public.handle_new_listing_view()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.listings
  set view_count = view_count + 1
  where id = new.listing_id;
  return new;
end;
$$;

create trigger on_new_listing_view
after insert on public.listing_views
for each row execute function public.handle_new_listing_view();

-- ============================================================================
-- TABLE: stripe_events (idempotência do webhook)
-- ============================================================================

create table public.stripe_events (
  id text primary key,
  type text not null,
  received_at timestamptz not null default now()
);

-- ============================================================================
-- RLS: profiles
-- ============================================================================

alter table public.profiles enable row level security;

create policy profiles_select_all on public.profiles
  for select using (true);

create policy profiles_update_own on public.profiles
  for update using (auth.uid() = id)
  with check (auth.uid() = id);

-- Bloqueia user de modificar campos sensíveis (badge e admin)
revoke insert (is_verified, verified_at, is_admin) on public.profiles from authenticated, anon;
revoke update (is_verified, verified_at, is_admin) on public.profiles from authenticated, anon;

-- ============================================================================
-- RLS: verifications
-- ============================================================================

alter table public.verifications enable row level security;

create policy verifications_select_own_or_admin on public.verifications
  for select using (
    auth.uid() = user_id or public.is_admin(auth.uid())
  );

create policy verifications_insert_own on public.verifications
  for insert with check (auth.uid() = user_id);

create policy verifications_update_admin on public.verifications
  for update using (public.is_admin(auth.uid()))
  with check (public.is_admin(auth.uid()));

-- User não decide o status da própria verificação nem o reviewer
revoke insert (status, reviewed_at, reviewed_by, reviewer_notes) on public.verifications from authenticated, anon;

-- ============================================================================
-- RLS: listings
-- ============================================================================

alter table public.listings enable row level security;

create policy listings_select_active_or_owner_or_admin on public.listings
  for select using (
    status = 'active'
    or auth.uid() = owner_id
    or public.is_admin(auth.uid())
  );

create policy listings_insert_own on public.listings
  for insert with check (auth.uid() = owner_id);

create policy listings_update_own on public.listings
  for update using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

create policy listings_delete_own_or_admin on public.listings
  for delete using (
    auth.uid() = owner_id or public.is_admin(auth.uid())
  );

-- Status e campos de pagamento só pelo webhook (service_role bypassa RLS)
revoke insert (status, stripe_checkout_session_id, stripe_payment_intent_id, paid_at, view_count, currency)
  on public.listings from authenticated, anon;
revoke update (status, stripe_checkout_session_id, stripe_payment_intent_id, paid_at, view_count, currency)
  on public.listings from authenticated, anon;

-- ============================================================================
-- RLS: listing_photos
-- ============================================================================

alter table public.listing_photos enable row level security;

create policy listing_photos_select on public.listing_photos
  for select using (
    exists (
      select 1 from public.listings l
      where l.id = listing_id
        and (l.status = 'active' or l.owner_id = auth.uid() or public.is_admin(auth.uid()))
    )
  );

create policy listing_photos_insert_owner on public.listing_photos
  for insert with check (
    exists (
      select 1 from public.listings
      where id = listing_id and owner_id = auth.uid()
    )
  );

create policy listing_photos_delete_owner on public.listing_photos
  for delete using (
    exists (
      select 1 from public.listings
      where id = listing_id and owner_id = auth.uid()
    )
  );

-- ============================================================================
-- RLS: listing_views
-- ============================================================================

alter table public.listing_views enable row level security;

create policy listing_views_select_owner_or_admin on public.listing_views
  for select using (
    exists (
      select 1 from public.listings l
      where l.id = listing_id
        and (l.owner_id = auth.uid() or public.is_admin(auth.uid()))
    )
  );

create policy listing_views_insert_self on public.listing_views
  for insert with check (auth.uid() = viewer_id);

-- ============================================================================
-- RLS: stripe_events (sem policies — apenas service_role acessa)
-- ============================================================================

alter table public.stripe_events enable row level security;

-- ============================================================================
-- STORAGE BUCKETS
-- ============================================================================

insert into storage.buckets (id, name, public)
values ('listing-photos', 'listing-photos', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('verification-documents', 'verification-documents', false)
on conflict (id) do nothing;

-- listing-photos: leitura pública, escrita só pelo dono do upload
create policy "listing-photos public read"
on storage.objects for select
using (bucket_id = 'listing-photos');

create policy "listing-photos owner insert"
on storage.objects for insert
with check (bucket_id = 'listing-photos' and auth.uid() = owner);

create policy "listing-photos owner update"
on storage.objects for update
using (bucket_id = 'listing-photos' and auth.uid() = owner)
with check (bucket_id = 'listing-photos' and auth.uid() = owner);

create policy "listing-photos owner delete"
on storage.objects for delete
using (bucket_id = 'listing-photos' and auth.uid() = owner);

-- verification-documents: privado; dono lê o seu, admin lê tudo
create policy "verification-documents owner or admin read"
on storage.objects for select
using (
  bucket_id = 'verification-documents'
  and (auth.uid() = owner or public.is_admin(auth.uid()))
);

create policy "verification-documents owner insert"
on storage.objects for insert
with check (bucket_id = 'verification-documents' and auth.uid() = owner);

create policy "verification-documents owner delete"
on storage.objects for delete
using (bucket_id = 'verification-documents' and auth.uid() = owner);
