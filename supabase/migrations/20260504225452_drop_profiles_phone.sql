-- O contacto preferido (default_contact_method + default_contact_value) cobre
-- o caso do telefone — manter um campo "phone" solto duplica a informação.

alter table public.profiles
  drop constraint if exists profiles_phone_length,
  drop column if exists phone;
