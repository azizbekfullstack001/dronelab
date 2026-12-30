-- Tanga, daraja, reyting, profil va admin panel. Supabase > SQL Editor ga TO'LIQ joylab, Run bosing.
-- Avval schema.sql ishga tushirilgan bo'lishi kerak. Bu faylni qayta-qayta ishga tushirish xavfsiz: ma'lumotlar o'chmaydi.
-- MUHIM: schema.sql ni keyin yana ishga tushirsangiz, undan so'ng shu faylni ham qayta ishga tushiring.

create extension if not exists pgcrypto with schema extensions;

-- ---------- jadvallar ----------
alter table public.app_users add column if not exists role text not null default 'user';
alter table public.app_users add column if not exists blocked boolean not null default false;
alter table public.app_users add column if not exists block_until timestamptz;
alter table public.app_users add column if not exists block_reason text;
alter table public.app_users add column if not exists deny text[] not null default '{}';          -- yopilgan imkoniyatlar: rooms, friends, games, rating, lab:net …
alter table public.app_users add column if not exists mult numeric not null default 1;            -- tanga ko'paytmasi (imtiyoz)
alter table public.app_users add column if not exists badge text;                                 -- nishon (imtiyoz)
alter table public.app_users add column if not exists full_name text;
alter table public.app_users add column if not exists grp text;
alter table public.app_users add column if not exists bio text;
alter table public.app_users add column if not exists hue int;
alter table public.app_users add column if not exists last_seen timestamptz;
do $$ begin
  alter table public.app_users add constraint app_users_role_chk check (role in ('user', 'teacher', 'admin'));
exception when duplicate_object then null; end $$;
do $$ begin
  alter table public.app_users add constraint app_users_mult_chk check (mult between 1 and 3);
exception when duplicate_object then null; end $$;

create table if not exists public.tasks (
  lab text not null, task text not null, kind text not null, coins int not null, ord int not null,
  primary key (lab, task)
);
create table if not exists public.awards (
  nick text not null references public.app_users(nick) on delete cascade,
  lab text not null, task text not null, coins int not null, at timestamptz not null default now(),
  primary key (nick, lab, task)
);
create index if not exists awards_lab_at on public.awards (lab, at);
create table if not exists public.login_fails (nick text not null, at timestamptz not null default now());
create index if not exists login_fails_nick on public.login_fails (nick, at);
create table if not exists public.admin_log (
  id bigserial primary key, at timestamptz not null default now(), admin text not null, nick text, action text not null, detail text
);
alter table public.tasks add column if not exists fin boolean not null default false;      -- yo'nalish nishoni uchun shart bo'lgan ishlar
alter table public.tasks enable row level security;
alter table public.awards enable row level security;
alter table public.login_fails enable row level security;
alter table public.admin_log enable row level security;
revoke all on public.tasks, public.awards, public.login_fails, public.admin_log from anon, authenticated;
revoke all on sequence public.admin_log_id_seq from anon, authenticated;

-- ---------- vazifalar katalogi (js/common/tasks.js dan yasalgan) ----------
-- TASKS-BEGIN
delete from public.tasks;
insert into public.tasks(lab, task, kind, coins, ord, fin) values
  ('oxu','L1.1','step',5,1,false), ('oxu','L1.2','step',5,2,false), ('oxu','L1.3','step',5,3,false), ('oxu','L1.4','step',5,4,false), ('oxu','L1.5','step',5,5,false), ('oxu','L1.6','step',5,6,false),
  ('oxu','L1','lesson',40,7,true), ('oxu','L2.1','step',5,8,false), ('oxu','L2.2','step',5,9,false), ('oxu','L2.3','step',5,10,false), ('oxu','L2.4','step',5,11,false), ('oxu','L2.5','step',5,12,false),
  ('oxu','L2.6','step',5,13,false), ('oxu','L2','lesson',40,14,true), ('oxu','LSW.1','step',5,15,false), ('oxu','LSW.2','step',5,16,false), ('oxu','LSW.3','step',5,17,false), ('oxu','LSW.4','step',5,18,false),
  ('oxu','LSW.5','step',5,19,false), ('oxu','LSW.6','step',5,20,false), ('oxu','LSW.7','step',5,21,false), ('oxu','LSW.8','step',5,22,false), ('oxu','LSW.9','step',5,23,false), ('oxu','LSW.10','step',5,24,false),
  ('oxu','LSW','lesson',60,25,true), ('oxu','L3.1','step',5,26,false), ('oxu','L3.2','step',5,27,false), ('oxu','L3.3','step',5,28,false), ('oxu','L3','lesson',40,29,true), ('oxu','L4.1','step',5,30,false),
  ('oxu','L4.2','step',5,31,false), ('oxu','L4.3','step',5,32,false), ('oxu','L4.4','step',5,33,false), ('oxu','L4.5','step',5,34,false), ('oxu','L4','lesson',50,35,true), ('oxu','L5.1','step',5,36,false),
  ('oxu','L5.2','step',5,37,false), ('oxu','L5.3','step',5,38,false), ('oxu','L5.4','step',5,39,false), ('oxu','L5.5','step',5,40,false), ('oxu','L5.6','step',5,41,false), ('oxu','L5.7','step',5,42,false),
  ('oxu','L5','lesson',60,43,true), ('oxu','L6.1','step',5,44,false), ('oxu','L6.2','step',5,45,false), ('oxu','L6.3','step',5,46,false), ('oxu','L6.4','step',5,47,false), ('oxu','L6.5','step',5,48,false),
  ('oxu','L6.6','step',5,49,false), ('oxu','L6','lesson',60,50,true), ('oxu','L7.1','step',5,51,false), ('oxu','L7.2','step',5,52,false), ('oxu','L7.3','step',5,53,false), ('oxu','L7.4','step',5,54,false),
  ('oxu','L7.5','step',5,55,false), ('oxu','L7.6','step',5,56,false), ('oxu','L7.7','step',5,57,false), ('oxu','L7','lesson',80,58,true), ('oxu','L9.1','step',5,59,false), ('oxu','L9.2','step',5,60,false),
  ('oxu','L9.3','step',5,61,false), ('oxu','L9.4','step',5,62,false), ('oxu','L9.5','step',5,63,false), ('oxu','L9.6','step',5,64,false), ('oxu','L9','lesson',80,65,true), ('oxu','L8.1','step',5,66,false),
  ('oxu','L8.2','step',5,67,false), ('oxu','L8.3','step',5,68,false), ('oxu','L8.4','step',5,69,false), ('oxu','L8.5','step',5,70,false), ('oxu','L8.6','step',5,71,false), ('oxu','L8.7','step',5,72,false),
  ('oxu','L8','lesson',80,73,true), ('oxu','L11.1','step',5,74,false), ('oxu','L11.2','step',5,75,false), ('oxu','L11.3','step',5,76,false), ('oxu','L11.4','step',5,77,false), ('oxu','L11.5','step',5,78,false),
  ('oxu','L11.6','step',5,79,false), ('oxu','L11.7','step',5,80,false), ('oxu','L11.8','step',5,81,false), ('oxu','L11','lesson',80,82,false), ('oxu','L10.1','step',5,83,false), ('oxu','L10.2','step',5,84,false),
  ('oxu','L10.3','step',5,85,false), ('oxu','L10.4','step',5,86,false), ('oxu','L10.5','step',5,87,false), ('oxu','L10.6','step',5,88,false), ('oxu','L10.7','step',5,89,false), ('oxu','L10','lesson',90,90,true),
  ('oxu','b-mount','stage',15,91,false), ('oxu','b-core','stage',40,92,false), ('oxu','b-power','stage',25,93,false), ('oxu','b-tidy','stage',20,94,false), ('oxu','b-room','stage',100,95,false), ('oxu','b-cable1','stage',10,96,false),
  ('oxu','b-cable5','stage',30,97,false), ('oxu','b-cable12','stage',60,98,false), ('oxu','b-floors','stage',40,99,false), ('oxu','b-ping','stage',25,100,false), ('oxu','b-ping4','stage',50,101,false), ('oxu','b-pingfl','stage',50,102,false),
  ('oxu','b-route','stage',60,103,false), ('oxu','b-wifi','stage',50,104,false), ('oxu','b-name','stage',20,105,false), ('oxu','b-dhcp','stage',40,106,false), ('oxu','b-vlan','stage',50,107,false), ('oxu','b-wlc','stage',80,108,false),
  ('oxu','crimp-straight','step',15,109,false), ('oxu','crimp-cross','step',15,110,false), ('net','cable.1','step',5,1,false), ('net','cable.2','step',5,2,false), ('net','cable.3','step',5,3,false), ('net','cable.4','step',5,4,false),
  ('net','cable','lesson',40,5,true), ('net','lan.1','step',5,6,false), ('net','lan.2','step',5,7,false), ('net','lan.3','step',5,8,false), ('net','lan.4','step',5,9,false), ('net','lan.5','step',5,10,false),
  ('net','lan','lesson',40,11,true), ('net','console.1','step',5,12,false), ('net','console.2','step',5,13,false), ('net','console.3','step',5,14,false), ('net','console.4','step',5,15,false), ('net','console.5','step',5,16,false),
  ('net','console','lesson',40,17,true), ('net','router.1','step',5,18,false), ('net','router.2','step',5,19,false), ('net','router.3','step',5,20,false), ('net','router.4','step',5,21,false), ('net','router.5','step',5,22,false),
  ('net','router.6','step',5,23,false), ('net','router.7','step',5,24,false), ('net','router','lesson',50,25,true), ('net','web.1','step',5,26,false), ('net','web.2','step',5,27,false), ('net','web.3','step',5,28,false),
  ('net','web.4','step',5,29,false), ('net','web','lesson',50,30,true), ('net','dhcp.1','step',5,31,false), ('net','dhcp.2','step',5,32,false), ('net','dhcp.3','step',5,33,false), ('net','dhcp.4','step',5,34,false),
  ('net','dhcp.5','step',5,35,false), ('net','dhcp','lesson',60,36,true), ('net','vlan.1','step',5,37,false), ('net','vlan.2','step',5,38,false), ('net','vlan.3','step',5,39,false), ('net','vlan.4','step',5,40,false),
  ('net','vlan.5','step',5,41,false), ('net','vlan.6','step',5,42,false), ('net','vlan','lesson',60,43,true), ('net','portsec.1','step',5,44,false), ('net','portsec.2','step',5,45,false), ('net','portsec.3','step',5,46,false),
  ('net','portsec.4','step',5,47,false), ('net','portsec.5','step',5,48,false), ('net','portsec','lesson',60,49,true), ('net','static.1','step',5,50,false), ('net','static.2','step',5,51,false), ('net','static.3','step',5,52,false),
  ('net','static.4','step',5,53,false), ('net','static.5','step',5,54,false), ('net','static','lesson',70,55,true), ('net','roas.1','step',5,56,false), ('net','roas.2','step',5,57,false), ('net','roas.3','step',5,58,false),
  ('net','roas.4','step',5,59,false), ('net','roas.5','step',5,60,false), ('net','roas','lesson',80,61,true), ('vr','place','stage',20,1,true), ('vr','wire','stage',30,2,true), ('vr','usb','stage',10,3,true),
  ('vr','run','stage',40,4,true), ('vr','solder','lesson',60,5,true), ('vr','proj-1','lesson',30,6,false), ('vr','proj-3','lesson',50,7,false), ('vr','proj-5','lesson',70,8,true), ('vr','proj-10','lesson',90,9,false),
  ('vr','proj-20','lesson',110,10,false), ('circuit','sim-1','lesson',15,1,false), ('circuit','sim-3','lesson',25,2,false), ('circuit','sim-5','lesson',35,3,false), ('circuit','sim-10','lesson',45,4,true), ('circuit','sim-15','lesson',55,5,false),
  ('circuit','sim-20','lesson',65,6,false), ('circuit','sim-30','lesson',75,7,false), ('circuit','own-1','lesson',40,8,true), ('circuit','own-2','lesson',80,9,true), ('drone','parts','stage',20,1,true), ('drone','frame','stage',20,2,true),
  ('drone','motors','stage',20,3,true), ('drone','stack','stage',25,4,true), ('drone','solder','stage',40,5,true), ('drone','close','stage',20,6,true), ('drone','test','stage',30,7,true), ('drone','props','stage',20,8,true),
  ('drone','build','lesson',60,9,true), ('drone','mission','lesson',80,10,true), ('car','parts','stage',10,1,true), ('car','motors','stage',20,2,true), ('car','decks','stage',25,3,true), ('car','power','stage',20,4,true),
  ('car','wiring','stage',40,5,true), ('car','code','stage',30,6,true), ('car','drive','lesson',70,7,true), ('sort','konveyer','stage',20,1,true), ('sort','qol','stage',25,2,true), ('sort','elektronika','stage',20,3,true),
  ('sort','ulash','stage',40,4,true), ('sort','kalibr','stage',30,5,true), ('sort','kod','stage',40,6,true), ('sort','ishga','lesson',70,7,true), ('fire','shassi','stage',20,1,true), ('fire','suv','stage',25,2,true),
  ('fire','sensor','stage',20,3,true), ('fire','ulash','stage',40,4,true), ('fire','kod','stage',40,5,true), ('fire','ishga','lesson',70,6,true), ('game','kabel-1','game',20,1,true), ('game','kabel-2','game',35,2,true),
  ('game','kabel-3','game',50,3,true), ('game','paket-1','game',25,4,true), ('game','paket-2','game',40,5,true), ('game','paket-3','game',55,6,true), ('game','subnet-1','game',25,7,true), ('game','subnet-2','game',40,8,true),
  ('game','subnet-3','game',55,9,true), ('game','port-1','game',20,10,true), ('game','port-2','game',35,11,true), ('game','port-3','game',50,12,true), ('game','rezistor-1','game',20,13,true), ('game','rezistor-2','game',35,14,true),
  ('game','rezistor-3','game',50,15,true);
-- TASKS-END

-- ---------- yordamchi ----------
create or replace function public._is_blocked(u public.app_users) returns boolean
language sql stable set search_path = public as $$ select u.blocked and (u.block_until is null or u.block_until > now()) $$;

-- bloklangan foydalanuvchining sessiyasi hech bir funksiyada ishlamaydi
create or replace function public._nick_of(p_token text) returns text
language sql security definer set search_path = public as $$
  select s.nick from public.app_sessions s join public.app_users u on u.nick = s.nick
  where s.token = p_token and s.created_at > now() - interval '90 days' and not public._is_blocked(u)
$$;
create or replace function public._level(p_coins bigint) returns int
language sql immutable as $$ select floor((1 + sqrt(1 + 2 * greatest(0, p_coins)::numeric / 15)) / 2)::int $$;
create or replace function public._coins(p_nick text) returns bigint
language sql stable security definer set search_path = public as $$ select coalesce(sum(coins), 0)::bigint from public.awards where nick = p_nick $$;
-- tugatilgan yo'nalishlar: shart bo'lgan hamma ishi bajarilgan laboratoriyalar
create or replace function public._medals(p_nick text) returns json
language sql stable security definer set search_path = public as $$
  select coalesce(json_agg(q.lab order by q.o), '[]'::json) from (select t.lab, min(t.ord) as o from public.tasks t left join public.awards a on a.nick = p_nick and a.lab = t.lab and a.task = t.task where t.fin group by t.lab having count(*) = count(a.task)) q $$;
create or replace function public._denied(p_nick text, p_what text) returns boolean
language sql stable security definer set search_path = public as $$ select coalesce((select p_what = any(deny) from public.app_users where nick = p_nick), false) $$;
create or replace function public._me(p_nick text) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object('nick', u.nick, 'role', u.role, 'coins', public._coins(u.nick), 'deny', u.deny, 'mult', u.mult, 'badge', u.badge, 'name', u.full_name, 'hue', u.hue)
  from public.app_users u where u.nick = p_nick
$$;
create or replace function public._staff(p_token text, p_admin boolean) returns text
language plpgsql security definer set search_path = public as $$
declare n text := public._nick_of(p_token); r text;
begin
  if n is null then raise exception 'not_logged_in'; end if;
  select role into r from public.app_users where nick = n;
  if r = 'admin' or (not p_admin and r = 'teacher') then return n; end if;
  raise exception 'forbidden';
end $$;
create or replace function public._log(p_admin text, p_nick text, p_action text, p_detail text) returns void
language sql security definer set search_path = public as $$ insert into public.admin_log(admin, nick, action, detail) values (p_admin, p_nick, p_action, p_detail) $$;
-- xato javobi: raise ishlatilsa muvaffaqiyatsiz urinish yozuvi ham bekor bo'lardi, shuning uchun HTTP holati qo'yiladi
create or replace function public._fail(p_msg text) returns json
language plpgsql set search_path = public as $$
begin perform set_config('response.status', '400', true); return json_build_object('message', p_msg, 'code', 'P0001', 'failed', true); end $$;

revoke all on function public._is_blocked(public.app_users), public._nick_of(text), public._level(bigint), public._coins(text), public._denied(text, text), public._me(text), public._medals(text),
  public._staff(text, boolean), public._log(text, text, text, text), public._fail(text) from public, anon, authenticated;

-- ---------- hisob ----------
create or replace function public.app_register(p_nick text, p_pass text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare n text := lower(trim(p_nick));
begin
  if n !~ '^[a-z0-9_]{3,20}$' then raise exception 'bad_nick'; end if;
  if length(coalesce(p_pass, '')) < 4 then raise exception 'short_pass'; end if;
  begin
    insert into public.app_users(nick, pass_hash, last_seen) values (n, extensions.crypt(p_pass, extensions.gen_salt('bf', 10)), now());
  exception when unique_violation then raise exception 'nick_taken';
  end;
  return public._me(n) || jsonb_build_object('token', public._new_session(n));
end $$;

-- 15 daqiqada 8 marta noto'g'ri parol: shu nickname uchun kirish vaqtincha to'xtaydi (parolni terib topishdan himoya)
create or replace function public.app_login(p_nick text, p_pass text) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare n text := lower(trim(p_nick)); u public.app_users;
begin
  delete from public.login_fails where at < now() - interval '1 day';
  if (select count(*) from public.login_fails where nick = n and at > now() - interval '15 minutes') >= 8 then return public._fail('too_many'); end if;
  select * into u from public.app_users where nick = n;
  if not found or extensions.crypt(coalesce(p_pass, ''), u.pass_hash) <> u.pass_hash then
    insert into public.login_fails(nick) values (left(n, 40)); return public._fail('bad_login');
  end if;
  if public._is_blocked(u) then return public._fail('blocked'); end if;
  delete from public.login_fails where nick = n;
  update public.app_users set last_seen = now() where nick = n;
  return public._me(n) || jsonb_build_object('token', public._new_session(n));
end $$;

create or replace function public.app_me(p_token text) returns json
language plpgsql security definer set search_path = public as $$
declare u public.app_users;
begin
  select x.* into u from public.app_sessions s join public.app_users x on x.nick = s.nick where s.token = p_token and s.created_at > now() - interval '90 days';
  if not found then return null; end if;
  if public._is_blocked(u) then return json_build_object('nick', u.nick, 'blocked', true, 'reason', u.block_reason, 'until', u.block_until); end if;
  update public.app_sessions set last_seen = now() where token = p_token;
  update public.app_users set last_seen = now() where nick = u.nick;
  return public._me(u.nick);
end $$;

create or replace function public.app_set_pass(p_token text, p_old text, p_new text) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare n text := public._nick_of(p_token);
begin
  if n is null then raise exception 'not_logged_in'; end if;
  if length(coalesce(p_new, '')) < 4 then raise exception 'short_pass'; end if;
  if not exists (select 1 from public.app_users where nick = n and extensions.crypt(coalesce(p_old, ''), pass_hash) = pass_hash) then raise exception 'bad_pass'; end if;
  update public.app_users set pass_hash = extensions.crypt(p_new, extensions.gen_salt('bf', 10)) where nick = n;
  delete from public.app_sessions where nick = n and token <> p_token;
end $$;

create or replace function public.profile_save(p_token text, p_name text, p_grp text, p_bio text, p_hue int) returns void
language plpgsql security definer set search_path = public as $$
declare n text := public._nick_of(p_token);
begin
  if n is null then raise exception 'not_logged_in'; end if;
  update public.app_users set full_name = nullif(left(trim(p_name), 40), ''), grp = nullif(left(trim(p_grp), 30), ''), bio = nullif(left(trim(p_bio), 160), ''), hue = ((p_hue % 360) + 360) % 360 where nick = n;
end $$;

-- ---------- tanga ----------
-- p_items: [{"lab":"oxu","task":"L1.2"}, …]. Tanga miqdori jadvaldan olinadi; har vazifa uchun faqat bir marta beriladi.
create or replace function public.award(p_token text, p_items jsonb) returns json
language plpgsql security definer set search_path = public as $$
declare n text := public._nick_of(p_token); u public.app_users; it jsonb; t public.tasks; c int; got jsonb := '[]'; before bigint; hour_sum bigint; lim boolean := false; isgame boolean := false; d text;
begin
  if n is null then raise exception 'not_logged_in'; end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) > 120 then raise exception 'bad_items'; end if;
  select * into u from public.app_users where nick = n for update;
  before := public._coins(n);
  select coalesce(sum(coins), 0) into hour_sum from public.awards where nick = n and lab <> 'bonus' and at > now() - interval '1 hour';
  for it in select * from jsonb_array_elements(p_items) loop
    select * into t from public.tasks where lab = it ->> 'lab' and task = it ->> 'task';
    if not found or ('lab:' || t.lab) = any(u.deny) or (t.lab = 'game' and 'games' = any(u.deny)) then continue; end if;
    if t.kind = 'game' then isgame := true; end if;
    if hour_sum >= 900 * u.mult then lim := true; exit; end if;                                       -- bir soatda ishlab topish mumkin bo'lgan eng ko'p tanga
    c := round(t.coins * u.mult);
    insert into public.awards(nick, lab, task, coins) values (n, t.lab, t.task, c) on conflict do nothing;
    if found then got := got || jsonb_build_array(jsonb_build_object('lab', t.lab, 'task', t.task, 'kind', t.kind, 'coins', c)); hour_sum := hour_sum + c; end if;
  end loop;
  if isgame then                                                                                        -- kunlik o'yin bonusi
    d := 'kun-' || to_char(now() at time zone 'Asia/Tashkent', 'YYYY-MM-DD'); c := round(10 * u.mult);
    insert into public.awards(nick, lab, task, coins) values (n, 'bonus', d, c) on conflict do nothing;
    if found then got := got || jsonb_build_array(jsonb_build_object('lab', 'bonus', 'task', d, 'kind', 'daily', 'coins', c)); end if;
  end if;
  return json_build_object('got', got, 'before', before, 'coins', public._coins(n), 'limited', lim);
end $$;

-- ---------- reyting ----------
create or replace function public.rating(p_token text, p_lab text default null, p_days int default null, p_limit int default 100) returns json
language plpgsql security definer set search_path = public as $$
declare me text := public._nick_of(p_token); res json;
begin
  if me is null then raise exception 'not_logged_in'; end if;
  with s as (
    select a.nick, sum(a.coins)::bigint as coins, count(*) filter (where t.kind in ('stage', 'lesson', 'game')) as done, max(a.at) as last_at
    from public.awards a left join public.tasks t on t.lab = a.lab and t.task = a.task
    where (p_lab is null or a.lab = p_lab) and (p_days is null or a.at > now() - make_interval(days => p_days)) group by a.nick
  ), r as (
    select s.*, u.full_name, u.grp, u.badge, u.hue, u.role, public._level(public._coins(s.nick)) as level,
      rank() over (order by s.coins desc) as pos, row_number() over (order by s.coins desc, s.last_at asc) as rn
    from s join public.app_users u on u.nick = s.nick where s.coins > 0 and not public._is_blocked(u) and not ('rating' = any(u.deny))
  )
  select json_build_object('rows', coalesce((select json_agg(json_build_object('pos', pos, 'nick', nick, 'coins', coins, 'done', done, 'level', level, 'name', full_name, 'grp', grp, 'badge', badge, 'hue', hue, 'role', role, 'medals', public._medals(nick),
      'last', (select json_build_object('lab', a.lab, 'task', a.task) from public.awards a join public.tasks t on t.lab = a.lab and t.task = a.task where a.nick = r.nick and (p_lab is null or a.lab = p_lab) and t.kind <> 'step' order by a.at desc limit 1)) order by rn) from r where rn <= least(p_limit, 200)), '[]'::json),
    'me', (select json_build_object('pos', pos, 'coins', coins, 'done', done, 'level', level) from r where nick = me), 'total', (select count(*) from r)) into res;
  return res;
end $$;

-- laboratoriya bo'yicha: har bir amaliyni kimlar bajargan
create or replace function public.lab_board(p_token text, p_lab text) returns json
language plpgsql security definer set search_path = public as $$
begin
  if public._nick_of(p_token) is null then raise exception 'not_logged_in'; end if;
  return (select coalesce(json_agg(json_build_object('task', t.task, 'n', (select count(*) from public.awards a join public.app_users u on u.nick = a.nick where a.lab = t.lab and a.task = t.task and not public._is_blocked(u) and not ('rating' = any(u.deny))),
    'who', (select coalesce(json_agg(json_build_object('nick', x.nick, 'hue', x.hue, 'at', x.at) order by x.at), '[]'::json) from (select a.nick, a.at, u.hue from public.awards a join public.app_users u on u.nick = a.nick
      where a.lab = t.lab and a.task = t.task and not public._is_blocked(u) and not ('rating' = any(u.deny)) order by a.at limit 40) x)) order by t.ord), '[]'::json)
    from public.tasks t where t.lab = p_lab and t.kind <> 'step');
end $$;

-- ---------- profil ----------
create or replace function public.profile_get(p_token text, p_nick text default null) returns json
language plpgsql security definer set search_path = public as $$
declare me text := public._nick_of(p_token); n text; u public.app_users; c bigint;
begin
  if me is null then raise exception 'not_logged_in'; end if;
  n := coalesce(nullif(lower(trim(p_nick)), ''), me);
  select * into u from public.app_users where nick = n;
  if not found then raise exception 'no_such_user'; end if;
  c := public._coins(n);
  return json_build_object('nick', u.nick, 'role', u.role, 'name', u.full_name, 'grp', u.grp, 'bio', u.bio, 'hue', u.hue, 'badge', u.badge, 'mult', u.mult, 'created', u.created_at, 'coins', c, 'level', public._level(c), 'medals', public._medals(n),
    'pos', (select 1 + count(*) from (select a.nick from public.awards a join public.app_users v on v.nick = a.nick where not public._is_blocked(v) and not ('rating' = any(v.deny)) group by a.nick having sum(a.coins) > c) z),
    'users', (select count(*) from public.app_users),
    'labs', (select coalesce(json_object_agg(lab, k), '{}'::json) from (select lab, sum(coins) as k from public.awards where nick = n group by lab) q),
    'tasks', (select coalesce(json_agg(lab || '/' || task), '[]'::json) from public.awards where nick = n and lab <> 'bonus'),
    'recent', (select coalesce(json_agg(json_build_object('lab', lab, 'task', task, 'coins', coins, 'at', at) order by at desc), '[]'::json) from (select * from public.awards where nick = n order by at desc limit 15) q),
    'days', (select coalesce(json_object_agg(d, k), '{}'::json) from (select to_char(at at time zone 'Asia/Tashkent', 'YYYY-MM-DD') as d, sum(coins) as k from public.awards where nick = n and at > now() - interval '120 days' group by 1) q));
end $$;

-- ---------- admin panel ----------
create or replace function public.admin_stats(p_token text) returns json
language plpgsql security definer set search_path = public as $$
begin
  perform public._staff(p_token, false);
  return json_build_object('users', (select count(*) from public.app_users), 'online', (select count(*) from public.app_users where last_seen > now() - interval '3 minutes'),
    'today', (select count(*) from public.app_users where last_seen > now() - interval '24 hours'), 'new7', (select count(*) from public.app_users where created_at > now() - interval '7 days'),
    'blocked', (select count(*) from public.app_users u where public._is_blocked(u)), 'coins', (select coalesce(sum(coins), 0) from public.awards), 'rooms', (select count(*) from public.rooms),
    'days', (select json_agg(json_build_object('d', to_char(g, 'YYYY-MM-DD'), 'coins', (select coalesce(sum(coins), 0) from public.awards where (at at time zone 'Asia/Tashkent')::date = g::date),
      'users', (select count(distinct nick) from public.awards where (at at time zone 'Asia/Tashkent')::date = g::date)) order by g) from generate_series((now() at time zone 'Asia/Tashkent')::date - 13, (now() at time zone 'Asia/Tashkent')::date, interval '1 day') g),
    'labs', (select coalesce(json_agg(json_build_object('lab', lab, 'users', u, 'coins', c) order by c desc), '[]'::json) from (select lab, count(distinct nick) u, sum(coins) c from public.awards where lab <> 'bonus' group by lab) q));
end $$;

create or replace function public.admin_users(p_token text, p_q text default '', p_filter text default 'all', p_sort text default 'seen', p_limit int default 50, p_offset int default 0) returns json
language plpgsql security definer set search_path = public as $$
declare q text := '%' || replace(replace(replace(lower(trim(coalesce(p_q, ''))), '\', '\\'), '%', '\%'), '_', '\_') || '%'; res json;
begin
  perform public._staff(p_token, false);
  with f as (
    select u.*, public._coins(u.nick) as c, public._is_blocked(u) as b from public.app_users u
    where (u.nick like q or lower(coalesce(u.full_name, '')) like q or lower(coalesce(u.grp, '')) like q)
      and case p_filter when 'blocked' then public._is_blocked(u) when 'staff' then u.role <> 'user' when 'online' then u.last_seen > now() - interval '3 minutes' when 'perk' then u.mult > 1 or u.badge is not null when 'limited' then cardinality(u.deny) > 0 else true end
  ), o as (
    select f.*, row_number() over (order by case when p_sort = 'coins' then c end desc nulls last, case when p_sort = 'nick' then nick end asc, case when p_sort = 'new' then created_at end desc nulls last, case when p_sort = 'seen' then last_seen end desc nulls last, nick) as rn from f
  )
  select json_build_object('total', (select count(*) from f), 'rows', coalesce(json_agg(json_build_object('nick', nick, 'name', full_name, 'grp', grp, 'role', role, 'coins', c, 'level', public._level(c), 'blocked', b, 'until', block_until, 'reason', block_reason,
    'deny', deny, 'mult', mult, 'badge', badge, 'hue', hue, 'seen', last_seen, 'created', created_at) order by rn), '[]'::json)) into res
  from o where rn > p_offset and rn <= p_offset + least(p_limit, 200);
  return res;
end $$;

-- p_patch: {"role","blocked","until","reason","deny","mult","badge"} — faqat berilgan maydonlar o'zgaradi
create or replace function public.admin_set(p_token text, p_nick text, p_patch jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare me text := public._staff(p_token, false); n text := lower(trim(p_nick)); myrole text; u public.app_users; k text;
begin
  select role into myrole from public.app_users where nick = me;
  select * into u from public.app_users where nick = n for update;
  if not found then raise exception 'no_such_user'; end if;
  if myrole <> 'admin' and u.role <> 'user' then raise exception 'forbidden'; end if;                   -- o'qituvchi faqat oddiy foydalanuvchini boshqaradi
  for k in select jsonb_object_keys(p_patch) loop
    if k not in ('role', 'blocked', 'until', 'reason', 'deny', 'mult', 'badge') then raise exception 'bad_items'; end if;
    if myrole <> 'admin' and k in ('role', 'mult') then raise exception 'forbidden'; end if;
  end loop;
  if n = me and ((p_patch ->> 'blocked')::boolean or (p_patch ? 'role' and p_patch ->> 'role' <> 'admin' and u.role = 'admin')) then raise exception 'self_admin'; end if;   -- o'zini bloklash yoki rolini olib tashlash mumkin emas
  update public.app_users set
    role = case when p_patch ? 'role' then p_patch ->> 'role' else role end,
    blocked = case when p_patch ? 'blocked' then (p_patch ->> 'blocked')::boolean else blocked end,
    block_until = case when p_patch ? 'until' then (p_patch ->> 'until')::timestamptz when p_patch ? 'blocked' then null else block_until end,
    block_reason = case when p_patch ? 'reason' then nullif(left(trim(p_patch ->> 'reason'), 200), '') when p_patch ? 'blocked' then null else block_reason end,
    deny = case when p_patch ? 'deny' then (select coalesce(array_agg(distinct left(x, 24)), '{}') from (select jsonb_array_elements_text(p_patch -> 'deny') x limit 30) z) else deny end,
    mult = case when p_patch ? 'mult' then least(3, greatest(1, (p_patch ->> 'mult')::numeric)) else mult end,
    badge = case when p_patch ? 'badge' then nullif(left(trim(p_patch ->> 'badge'), 24), '') else badge end
  where nick = n;
  if p_patch ? 'blocked' then perform public._log(me, n, case when (p_patch ->> 'blocked')::boolean then 'block' else 'unblock' end, concat_ws(' ', p_patch ->> 'reason', p_patch ->> 'until')); end if;
  if p_patch ? 'role' and p_patch ->> 'role' <> u.role then perform public._log(me, n, 'role', u.role || ' > ' || (p_patch ->> 'role')); end if;
  if p_patch ? 'deny' then perform public._log(me, n, 'deny', (select string_agg(x, ', ') from jsonb_array_elements_text(p_patch -> 'deny') x)); end if;
  if p_patch ? 'mult' and (p_patch ->> 'mult')::numeric <> u.mult then perform public._log(me, n, 'mult', 'x' || (p_patch ->> 'mult')); end if;
  if p_patch ? 'badge' and coalesce(p_patch ->> 'badge', '') <> coalesce(u.badge, '') then perform public._log(me, n, 'badge', p_patch ->> 'badge'); end if;
end $$;

create or replace function public.admin_coins(p_token text, p_nick text, p_coins int, p_note text default null) returns json
language plpgsql security definer set search_path = public, extensions as $$
declare me text := public._staff(p_token, false); n text := lower(trim(p_nick)); r text; c bigint; k int;
begin
  perform 1 from public.app_users where nick = n for update;
  if not found then raise exception 'no_such_user'; end if;
  select role into r from public.app_users where nick = me;
  if r <> 'admin' and (abs(p_coins) > 100 or n = me) then raise exception 'coin_limit'; end if;         -- o'qituvchi bir martada 100 tangagacha beradi, o'ziga bera olmaydi
  c := public._coins(n); k := greatest(-c, least(p_coins, 10000))::int;
  if k <> 0 then
    insert into public.awards(nick, lab, task, coins) values (n, 'bonus', 'adm-' || encode(extensions.gen_random_bytes(6), 'hex'), k);
    perform public._log(me, n, 'coins', concat_ws(' ', to_char(k, 'FMSG99999990'), nullif(left(trim(p_note), 120), '')));
  end if;
  return json_build_object('coins', c + k);
end $$;

create or replace function public.admin_reset(p_token text, p_nick text, p_lab text default null) returns void
language plpgsql security definer set search_path = public as $$
declare me text := public._staff(p_token, true); n text := lower(trim(p_nick));
begin
  if not exists (select 1 from public.app_users where nick = n) then raise exception 'no_such_user'; end if;
  delete from public.awards where nick = n and (p_lab is null or lab = p_lab);
  perform public._log(me, n, 'reset', coalesce(p_lab, 'all'));
end $$;

create or replace function public.admin_set_pass(p_token text, p_nick text, p_pass text) returns void
language plpgsql security definer set search_path = public, extensions as $$
declare me text := public._staff(p_token, true); n text := lower(trim(p_nick));
begin
  if length(coalesce(p_pass, '')) < 4 then raise exception 'short_pass'; end if;
  update public.app_users set pass_hash = extensions.crypt(p_pass, extensions.gen_salt('bf', 10)) where nick = n;
  if not found then raise exception 'no_such_user'; end if;
  delete from public.app_sessions where nick = n and token <> p_token; delete from public.login_fails where nick = n;
  perform public._log(me, n, 'password', null);
end $$;

create or replace function public.admin_logout(p_token text, p_nick text) returns void
language plpgsql security definer set search_path = public as $$
declare me text := public._staff(p_token, true); n text := lower(trim(p_nick));
begin delete from public.app_sessions where nick = n and token <> p_token; perform public._log(me, n, 'logout', null); end $$;

create or replace function public.admin_delete(p_token text, p_nick text) returns void
language plpgsql security definer set search_path = public as $$
declare me text := public._staff(p_token, true); n text := lower(trim(p_nick));
begin
  if n = me then raise exception 'self_admin'; end if;
  delete from public.app_users where nick = n;
  if not found then raise exception 'no_such_user'; end if;
  perform public._log(me, n, 'delete', null);
end $$;

create or replace function public.admin_journal(p_token text, p_nick text default null, p_limit int default 100) returns json
language plpgsql security definer set search_path = public as $$
begin
  perform public._staff(p_token, false);
  return (select coalesce(json_agg(json_build_object('at', at, 'admin', admin, 'nick', nick, 'action', action, 'detail', detail) order by id desc), '[]'::json)
    from (select * from public.admin_log where p_nick is null or nick = lower(trim(p_nick)) order by id desc limit least(p_limit, 300)) q);
end $$;

-- ---------- mavjud funksiyalarga ruxsat tekshiruvi (admin yopib qo'ygan imkoniyatlar) ----------
create or replace function public._perm_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if tg_table_name = 'rooms' then
    if public._denied(new.owner, 'rooms') or public._denied(new.owner, 'lab:' || new.lab) then raise exception 'no_perm'; end if;
  elsif public._denied(new.from_nick, 'rooms') then raise exception 'no_perm';
  end if;
  return new;
end $$;
create or replace function public._friend_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin if public._denied(new.a, 'friends') or public._denied(new.b, 'friends') then raise exception 'no_perm'; end if; return new; end $$;
drop trigger if exists rooms_perm on public.rooms; create trigger rooms_perm before insert on public.rooms for each row execute function public._perm_guard();
drop trigger if exists invites_perm on public.invites; create trigger invites_perm before insert on public.invites for each row execute function public._perm_guard();
drop trigger if exists friends_perm on public.friends; create trigger friends_perm before insert on public.friends for each row execute function public._friend_guard();
revoke all on function public._perm_guard(), public._friend_guard() from public, anon, authenticated;

grant execute on function public.app_register(text, text), public.app_login(text, text), public.app_me(text), public.app_set_pass(text, text, text), public.profile_save(text, text, text, text, int),
  public.award(text, jsonb), public.rating(text, text, int, int), public.lab_board(text, text), public.profile_get(text, text),
  public.admin_stats(text), public.admin_users(text, text, text, text, int, int), public.admin_set(text, text, jsonb), public.admin_coins(text, text, int, text), public.admin_reset(text, text, text),
  public.admin_set_pass(text, text, text), public.admin_logout(text, text), public.admin_delete(text, text), public.admin_journal(text, text, int)
  to anon, authenticated;

-- ---------- bosh administrator ----------
-- «uzb» hisobi administrator bo'ladi. Hisob hali ochilmagan bo'lsa: avval saytda ro'yxatdan o'ting, keyin shu faylni yana Run qiling.
update public.app_users set role = 'admin', blocked = false, block_until = null where nick = 'uzb';
notify pgrst, 'reload schema';
select case when exists (select 1 from public.app_users where nick = 'uzb' and role = 'admin') then 'Tayyor: uzb — administrator' else 'DIQQAT: uzb hisobi topilmadi. Saytda uzb nomi bilan ro''yxatdan o''ting va shu faylni qayta ishga tushiring' end as natija;
