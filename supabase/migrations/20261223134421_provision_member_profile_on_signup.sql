-- Recovered verbatim from Supabase migration history.
-- Original version: 20261223134421
-- Original name: provision_member_profile_on_signup

create unique index if not exists profile_created_by_id_unique
on public.profile (created_by_id)
where created_by_id is not null;

create unique index if not exists profile_slug_unique
on public.profile (slug)
where slug is not null and slug <> '';

create or replace function private.provision_visibilite_pulse_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  display_label text;
  slug_base text;
  generated_slug text;
begin
  if tg_op = 'INSERT' then
    insert into public.user_roles (user_id, role)
    values (new.id, 'member')
    on conflict (user_id) do nothing;

    display_label := coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
      nullif(split_part(coalesce(new.email, ''), '@', 1), ''),
      'Membre'
    );

    slug_base := trim(both '-' from regexp_replace(lower(display_label), '[^a-z0-9]+', '-', 'g'));
    if slug_base = '' then slug_base := 'membre'; end if;
    generated_slug := left(slug_base, 48) || '-' || left(replace(new.id::text, '-', ''), 8);

    insert into public.profile (
      created_by_id, display_name, contact_email, slug, status
    ) values (
      new.id,
      display_label,
      new.email,
      generated_slug,
      case when new.email_confirmed_at is not null then 'actif' else 'en_attente' end
    )
    on conflict (created_by_id) where created_by_id is not null
    do nothing;

  elsif tg_op = 'UPDATE'
    and old.email_confirmed_at is null
    and new.email_confirmed_at is not null then
    update public.profile
    set status = 'actif', updated_date = now()
    where created_by_id = new.id and status = 'en_attente';
  end if;

  return new;
end;
$$;

revoke all on function private.provision_visibilite_pulse_user() from public, anon, authenticated;

drop trigger if exists on_auth_user_created_visibilite_pulse on auth.users;
create trigger on_auth_user_created_visibilite_pulse
after insert on auth.users
for each row execute function private.provision_visibilite_pulse_user();

drop trigger if exists on_auth_user_confirmed_visibilite_pulse on auth.users;
create trigger on_auth_user_confirmed_visibilite_pulse
after update of email_confirmed_at on auth.users
for each row execute function private.provision_visibilite_pulse_user();
