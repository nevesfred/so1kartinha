-- Adiciona o conceito de "kind" ao listing:
--   offer  = viajante oferece espaço (com price_cents > 0, valor por kg)
--   request = alguém procura viajante (price_cents null, negociação fora da app)

create type public.listing_kind as enum ('offer', 'request');

alter table public.listings
  add column kind public.listing_kind not null default 'offer';

create index listings_kind_idx on public.listings(kind);

alter table public.listings
  alter column price_cents drop not null;

alter table public.listings
  drop constraint listings_price_cents_check;

alter table public.listings
  add constraint listings_price_by_kind_check check (
    (kind = 'offer'   and price_cents is not null and price_cents > 0)
    or (kind = 'request' and price_cents is null)
  );
