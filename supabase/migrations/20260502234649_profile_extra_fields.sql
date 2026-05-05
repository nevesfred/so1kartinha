-- so1kartinha — extensão do perfil
-- Adiciona bio, phone e contacto preferido (método + valor) a public.profiles.
-- Estes campos pré-preenchem novos anúncios e enriquecem o perfil público.

alter table public.profiles
  add column bio text,
  add column phone text,
  add column default_contact_method public.contact_method,
  add column default_contact_value text,
  add constraint profiles_bio_length check (bio is null or char_length(bio) <= 500),
  add constraint profiles_phone_length check (phone is null or char_length(phone) <= 30),
  add constraint profiles_default_contact_value_length
    check (default_contact_value is null or char_length(default_contact_value) <= 120),
  add constraint profiles_default_contact_pair
    check (
      (default_contact_method is null and default_contact_value is null)
      or (default_contact_method is not null and default_contact_value is not null)
    );
