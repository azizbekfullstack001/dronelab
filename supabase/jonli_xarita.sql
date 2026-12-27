-- Jonli xarita: VR tarmoq laboratoriyasida kim qayerda va nima qilayotganini FAQAT administrator ko'radi.
-- Supabase > SQL Editor ga TO'LIQ joylab, Run bosing. Avval schema.sql va tanga_reyting_admin.sql ishga tushirilgan bo'lishi kerak.
-- Bu faylni qayta ishga tushirish xavfsiz: hisoblar, tangalar va xonalarga tegmaydi.

-- har bir foydalanuvchining faqat oxirgi joyi saqlanadi, tarix yig'ilmaydi
create table if not exists public.live_pos (
  nick text primary key references public.app_users(nick) on delete cascade,
  lab text not null,
  since timestamptz not null default now(),
  at timestamptz not null default now(),
  data jsonb not null
);
-- administrator xaritani ochib turgan vaqt: shu paytda joylashuv tez-tez yuboriladi
create table if not exists public.live_watch (lab text primary key, until timestamptz not null);

alter table public.live_pos enable row level security;
alter table public.live_watch enable row level security;
revoke all on public.live_pos, public.live_watch from anon, authenticated;

-- o'z joyini yuborish. p_data = null: laboratoriyadan chiqdi. Javob: administrator hozir kuzatyaptimi
create or replace function public.live_ping(p_token text, p_lab text, p_data jsonb) returns boolean
language plpgsql security definer set search_path = public as $$
declare n text := public._nick_of(p_token);
begin
  if n is null then raise exception 'not_logged_in'; end if;
  if p_lab is distinct from 'oxu' then raise exception 'bad_items'; end if;
  if p_data is null then delete from public.live_pos where nick = n; return false; end if;
  if jsonb_typeof(p_data) <> 'object' or length(p_data::text) > 2000 then raise exception 'bad_items'; end if;
  insert into public.live_pos as l (nick, lab, data) values (n, p_lab, p_data)
  on conflict (nick) do update set lab = excluded.lab, data = excluded.data, at = now(),
    since = case when l.lab <> excluded.lab or l.at < now() - interval '2 minutes' then now() else l.since end;
  return exists (select 1 from public.live_watch w where w.lab = p_lab and w.until > now());
end $$;

-- ro'yxat: faqat administrator
create or replace function public.live_list(p_token text, p_lab text) returns json
language plpgsql security definer set search_path = public as $$
begin
  perform public._staff(p_token, true);
  if p_lab is distinct from 'oxu' then raise exception 'bad_items'; end if;
  insert into public.live_watch (lab, until) values (p_lab, now() + interval '20 seconds') on conflict (lab) do update set until = excluded.until;
  delete from public.live_pos where at < now() - interval '10 minutes';
  return (select coalesce(json_agg(json_build_object('nick', l.nick, 'name', u.full_name, 'grp', u.grp, 'role', u.role,
      'ago', round(extract(epoch from now() - l.at)::numeric, 2), 'mins', floor(extract(epoch from now() - l.since) / 60), 'data', l.data) order by l.nick), '[]'::json)
    from public.live_pos l join public.app_users u on u.nick = l.nick where l.lab = p_lab and l.at > now() - interval '90 seconds');
end $$;

revoke all on function public.live_ping(text, text, jsonb), public.live_list(text, text) from public;
grant execute on function public.live_ping(text, text, jsonb), public.live_list(text, text) to anon, authenticated;
