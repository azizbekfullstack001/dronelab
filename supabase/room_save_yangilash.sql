-- Xona egasi ruxsatlarini serverda ham tekshirish. Supabase > SQL Editor ga qo'yib, Run bosing.
create or replace function public.room_save(p_token text, p_code text, p_state jsonb) returns void
language plpgsql security definer set search_path = public as $$
declare n text := public._nick_of(p_token); r public.rooms; ctl jsonb; ok boolean;
begin
  if n is null then raise exception 'not_logged_in'; end if;
  select * into r from public.rooms where code = upper(trim(p_code));
  if not found then return; end if;
  ctl := coalesce(r.state -> '_ctl', '{}'::jsonb);
  if n = r.owner then
    update public.rooms set state = p_state, updated_at = now() where code = r.code;
  else
    ok := not coalesce((ctl ->> 'locked')::boolean, false) and (coalesce((ctl ->> 'open')::boolean, false) or (ctl -> 'editors') ? n);
    if ok then update public.rooms set state = jsonb_set(p_state, '{_ctl}', ctl), updated_at = now() where code = r.code; end if;
  end if;
end $$;
