-- Para listings de kind=request, a data de partida é uma janela.
-- offer  -> departure_date_to é null (data única em departure_date).
-- request -> departure_date_to é obrigatório e >= departure_date.

alter table public.listings
  add column departure_date_to date;

alter table public.listings
  add constraint listings_departure_window_check check (
    (kind = 'offer'   and departure_date_to is null)
    or (kind = 'request' and departure_date_to is not null and departure_date_to >= departure_date)
  );

create index listings_departure_date_to_idx on public.listings(departure_date_to);
