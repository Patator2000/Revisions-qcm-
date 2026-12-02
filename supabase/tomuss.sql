-- Notes TOMUSS : le flux RSS de TOMUSS n'autorise pas la lecture depuis un autre site (pas d'en-tête CORS).
-- La base va donc le chercher elle-même, côté serveur, pour l'utilisateur connecté.
-- Le jeton du flux (la fin du lien .../rss/<jeton>) donne accès aux notes sans mot de passe :
-- il est rangé dans une table que seul son propriétaire peut lire, jamais dans le code du site.

create extension if not exists http with schema extensions;

create table if not exists public.tomuss (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  token      text not null check (token ~ '^[0-9a-f]{8,64}$'),
  updated_at timestamptz not null default now()
);
alter table public.tomuss enable row level security;
drop policy if exists "tomuss: le sien" on public.tomuss;
create policy "tomuss: le sien" on public.tomuss
  for all to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Renvoie le flux RSS d'un semestre (ex. '2026/Automne') pour l'utilisateur connecté.
-- L'adresse est fabriquée ici : seul tomuss.univ-lyon1.fr peut être interrogé.
create or replace function public.tomuss_feed(sem text)
returns text language plpgsql security definer set search_path = public, extensions as $$
declare tok text; r extensions.http_response;
begin
  if auth.uid() is null then raise exception 'non connecté'; end if;
  if sem !~ '^20[0-9]{2}/(Automne|Printemps)$' then raise exception 'semestre invalide'; end if;
  select token into tok from public.tomuss where user_id = auth.uid();
  if tok is null then return null; end if;
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '8000');
  r := extensions.http_get('https://tomuss.univ-lyon1.fr/S/' || sem || '/rss/' || tok);
  if r.status <> 200 then raise exception 'TOMUSS a répondu %', r.status; end if;
  return left(r.content, 200000);
end $$;
revoke all on function public.tomuss_feed(text) from public, anon;
grant execute on function public.tomuss_feed(text) to authenticated;

-- Historique complet des notes (le flux n'en donne que 10) : gardé ici pour tous les appareils
alter table public.tomuss add column if not exists notes jsonb not null default '[]'::jsonb;
alter table public.tomuss drop constraint if exists tomuss_notes_size;
alter table public.tomuss add constraint tomuss_notes_size check (pg_column_size(notes) < 200000);
