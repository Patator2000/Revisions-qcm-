-- Emploi du temps : l'export agenda (iCal) de edt.univ-lyon1.fr se lit sans connexion avec le numéro de ressource
-- de l'étudiant, mais pas depuis un autre site. La base le récupère pour l'utilisateur connecté (15 jours à venir).
alter table public.tomuss add column if not exists edt_res integer check (edt_res is null or edt_res between 1 and 99999999);

create or replace function public.edt_feed()
returns text language plpgsql security definer set search_path = public, extensions as $$
declare res integer; r extensions.http_response; d1 text; d2 text;
begin
  if auth.uid() is null then raise exception 'non connecté'; end if;
  select edt_res into res from public.tomuss where user_id = auth.uid();
  if res is null then return null; end if;
  d1 := to_char(date_trunc('week', now() at time zone 'Europe/Paris'), 'YYYY-MM-DD');
  d2 := to_char(now() at time zone 'Europe/Paris' + interval '28 days', 'YYYY-MM-DD');
  perform extensions.http_set_curlopt('CURLOPT_TIMEOUT_MS', '8000');
  r := extensions.http_get('https://edt.univ-lyon1.fr/jsp/custom/modules/plannings/anonymous_cal.jsp?resources=' || res
       || '&projectId=1&calType=ical&firstDate=' || d1 || '&lastDate=' || d2);
  if r.status <> 200 then raise exception 'EDT a répondu %', r.status; end if;
  return left(r.content, 300000);
end $$;
revoke all on function public.edt_feed() from public, anon;
grant execute on function public.edt_feed() to authenticated;

-- Cours retirés à la main (annulés…) : identifiants UID de l'agenda, synchronisés entre appareils
alter table public.tomuss add column if not exists edt_off jsonb not null default '[]'::jsonb;
alter table public.tomuss drop constraint if exists tomuss_edt_off_size;
alter table public.tomuss add constraint tomuss_edt_off_size check (pg_column_size(edt_off) < 50000);
