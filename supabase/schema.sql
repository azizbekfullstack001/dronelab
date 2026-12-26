-- Muhandislik laboratoriyasi: Supabase bazasi (SQL Editor ga to'liq joylab, RUN bosing).
-- Hisoblar nickname + parol bilan; parol bcrypt bilan serverda hashlanadi. Jadvallarga to'g'ridan-to'g'ri kirish yopiq —
-- hamma narsa quyidagi funksiyalar (RPC) orqali ishlaydi.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.app_users (
  nick text primary key check (nick ~ '^[a-z0-9_]{3,20}$'),
  pass_hash text not null,
  created_at timestamptz not null default now()
);
create table if not exists public.app_sessions (
  token text primary key,
  nick text not null references public.app_users(nick) on delete cascade,
  created_at timestamptz not null default now(),
  last_seen timestamptz not null default now()
);
create table if not exists public.rooms (
  code text primary key,
  lab text not null,
  owner text not null references public.app_users(nick) on delete cascade,
  title text,
  state jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.friends (
  a text not null references public.app_users(nick) on delete cascade,
  b text not null references public.app_users(nick) on delete cascade,
  primary key (a, b)
);
create table if not exists public.invites (
  id bigserial primary key,
  to_nick text not null references public.app_users(nick) on delete cascade,
  from_nick text not null,
  room text not null references public.rooms(code) on delete cascade,
  lab text not null,
  seen boolean not null default false,
  created_at timestamptz not null default now()
);

alter table public.app_users enable row level security;
alter table public.app_sessions enable row level security;
alter table public.rooms enable row level security;
alter table public.friends enable row level security;
alter table public.invites enable row level security;
revoke all on public.app_users, public.app_sessions, public.rooms, public.friends, public.invites from anon, authenticated;
revoke all on sequence public.invites_id_seq from anon, authenticated;

-- ---------- yordamchi ----------
create or replace function public._nick_of(p_token text) returns text
language sql security definer set search_path = public as $$
  select nick from public.app_sessions where token = p_token and created_at > now() - interval '90 days'
$$;
revoke all on function public._nick_of(text) from public, anon, authenticated;

create or replace function public._new_session(p_nick text) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare t text := encode(extensions.gen_random_bytes(24), 'hex');
begin
  insert into public.app_sessions(token, nick) values (t, p_nick);
  delete from public.app_sessions where nick = p_nick and last_seen < now() - interval '90 days';
  return t;
end $$;
revoke all on function public._new_session(text) from public, anon, authenticated;

-- ---------- hisob ----------
create or replace function public.nick_available(p_nick text) returns boolean
language sql security definer set search_path = public as $$
  select not exists (select 1 from public.app_users where nick = lower(trim(p_nick)))
$$;

create or replace function public.app_register(p_nick text, p_pass text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare n text := lower(trim(p_nick));
begin
  if n !~ '^[a-z0-9_]{3,20}$' then raise exception 'bad_nick'; end if;
  if length(coalesce(p_pass, '')) < 4 then raise exception 'short_pass'; end if;
  begin
    insert into public.app_users(nick, pass_hash) values (n, extensions.crypt(p_pass, extensions.gen_salt('bf', 10)));
  exception when unique_violation then raise exception 'nick_taken';
  end;
  return json_build_object('nick', n, 'token', public._new_session(n));
end $$;

create or replace function public.app_login(p_nick text, p_pass text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare n text := lower(trim(p_nick)); h text;
begin
  select pass_hash into h from public.app_users where nick = n;
  if h is null or extensions.crypt(p_pass, h) <> h then raise exception 'bad_login'; end if;
  return json_build_object('nick', n, 'token', public._new_session(n));
end $$;

create or replace function public.app_me(p_token text) returns json
language plpgsql security definer set search_path = public as $$
declare n text := public._nick_of(p_token);
begin
  if n is null then return null; end if;
  update public.app_sessions set last_seen = now() where token = p_token;
  return json_build_object('nick', n);
end $$;

create or replace function public.app_logout(p_token text) returns void
language sql security definer set search_path = public as $$
  delete from public.app_sessions where token = p_token
$$;

-- ---------- xonalar ----------
create or replace function public.room_create(p_token text, p_lab text, p_title text, p_state jsonb) returns text
language plpgsql security definer set search_path = public, extensions as $$
declare n text := public._nick_of(p_token); c text; alphabet text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; i int;
begin
  if n is null then raise exception 'not_logged_in'; end if;
  loop
    c := ''; for i in 1..6 loop c := c || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1); end loop;
    exit when not exists (select 1 from public.rooms where code = c);
  end loop;
  insert into public.rooms(code, lab, owner, title, state) values (c, p_lab, n, p_title, p_state);
  delete from public.rooms where updated_at < now() - interval '30 days';
  return c;
end $$;

create or replace function public.room_get(p_token text, p_code text) returns json
language plpgsql security definer set search_path = public as $$
declare r public.rooms;
begin
  if public._nick_of(p_token) is null then raise exception 'not_logged_in'; end if;
  select * into r from public.rooms where code = upper(trim(p_code));
  if not found then return null; end if;
  return json_build_object('code', r.code, 'lab', r.lab, 'owner', r.owner, 'title', r.title, 'state', r.state);
end $$;

create or replace function public.room_save(p_token text, p_code text, p_state jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare n text := public._nick_of(p_token); r public.rooms; ctl jsonb; ok boolean;
begin
  if n is null then raise exception 'not_logged_in'; end if;
  select * into r from public.rooms where code = upper(trim(p_code));
  if not found then return; end if;
  ctl := coalesce(r.state -> '_ctl', '{}'::jsonb);
  if n = r.owner then
    update public.rooms set state = p_state, updated_at = now() where code = r.code;     -- egasi: hamma narsani (ruxsatlarni ham) o'zgartiradi
  else
    ok := not coalesce((ctl ->> 'locked')::boolean, false) and (coalesce((ctl ->> 'open')::boolean, false) or (ctl -> 'editors') ? n);
    if ok then update public.rooms set state = jsonb_set(p_state, '{_ctl}', ctl), updated_at = now() where code = r.code; end if;   -- boshqalar: faqat ruxsat bo'lsa, ruxsatlarni o'zgartira olmaydi
  end if;
end $$;

-- ---------- do'stlar va takliflar ----------
create or replace function public.friend_add(p_token text, p_nick text) returns void
language plpgsql security definer set search_path = public as $$
declare me text := public._nick_of(p_token); f text := lower(trim(p_nick));
begin
  if me is null then raise exception 'not_logged_in'; end if;
  if f = me then raise exception 'self'; end if;
  if not exists (select 1 from public.app_users where nick = f) then raise exception 'no_such_user'; end if;
  insert into public.friends(a, b) values (me, f), (f, me) on conflict do nothing;
end $$;

create or replace function public.friend_remove(p_token text, p_nick text) returns void
language plpgsql security definer set search_path = public as $$
declare me text := public._nick_of(p_token);
begin
  if me is null then raise exception 'not_logged_in'; end if;
  delete from public.friends where (a = me and b = lower(trim(p_nick))) or (b = me and a = lower(trim(p_nick)));
end $$;

create or replace function public.friends_list(p_token text) returns json
language plpgsql security definer set search_path = public as $$
declare me text := public._nick_of(p_token);
begin
  if me is null then raise exception 'not_logged_in'; end if;
  return coalesce((select json_agg(b order by b) from public.friends where a = me), '[]'::json);
end $$;

create or replace function public.invite_send(p_token text, p_to text, p_code text) returns void
language plpgsql security definer set search_path = public as $$
declare me text := public._nick_of(p_token); r public.rooms;
begin
  if me is null then raise exception 'not_logged_in'; end if;
  select * into r from public.rooms where code = upper(trim(p_code));
  if not found then raise exception 'no_room'; end if;
  if not exists (select 1 from public.app_users where nick = lower(trim(p_to))) then raise exception 'no_such_user'; end if;
  insert into public.invites(to_nick, from_nick, room, lab) values (lower(trim(p_to)), me, r.code, r.lab);
end $$;

create or replace function public.invites_poll(p_token text) returns json
language plpgsql security definer set search_path = public as $$
declare me text := public._nick_of(p_token); res json;
begin
  if me is null then raise exception 'not_logged_in'; end if;
  select coalesce(json_agg(json_build_object('from', from_nick, 'room', room, 'lab', lab) order by id), '[]'::json) into res
    from public.invites where to_nick = me and not seen and created_at > now() - interval '1 day';
  update public.invites set seen = true where to_nick = me and not seen;
  return res;
end $$;

grant execute on function public.nick_available(text), public.app_register(text, text), public.app_login(text, text), public.app_me(text), public.app_logout(text),
  public.room_create(text, text, text, jsonb), public.room_get(text, text), public.room_save(text, text, jsonb),
  public.friend_add(text, text), public.friend_remove(text, text), public.friends_list(text), public.invite_send(text, text, text), public.invites_poll(text)
  to anon, authenticated;

-- Keyingi qadam: supabase/tanga_reyting_admin.sql ni ham RUN qiling (tanga, reyting, profil, admin panel). Bu fayl qayta ishga tushirilsa, uni ham qayta ishga tushiring.
