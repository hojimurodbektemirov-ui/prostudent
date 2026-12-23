-- ---------------------------------------------------------------------
-- v17: viktorinaga mehmon kirishi (login va parolsiz, faqat PIN va ism bilan)
-- Mehmon — vaqtinchalik "guest" foydalanuvchi. U faqat viktorinada o'ynay oladi:
-- o'yinga kirish, javob berish, qahramon, yordamlar va o'z hisoboti. Boshqa hamma funksiya unga yopiq.
-- Mehmonlar 2 kundan keyin o'zi o'chadi.
-- Bu blok schema.sql oxirida ham bor. Supabase → SQL Editor → shu faylni joylashtiring → Run. Qayta ishga tushirish xavfsiz.
-- Muhim: v15 yoki v16 faylini qayta ishga tushirsangiz, keyin shu faylni ham yana bir marta Run qiling.
-- ---------------------------------------------------------------------
alter table km.users drop constraint if exists users_role_check;
alter table km.users add constraint users_role_check check (role in ('admin', 'teacher', 'student', 'guest'));

-- p_role = 'any': mehmon ham o'ta oladi. Qolgan hamma joyda mehmon tokeni sessiya emas deb hisoblanadi.
create or replace function km.auth(p_token text, p_role text default null) returns km.users
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users;
begin
  select u.* into v from km.sessions s join km.users u on u.id = s.user_id
   where s.token = p_token and s.expires_at > now();
  if not found then perform km.fail('SESSION'); end if;
  if v.role = 'guest' and p_role is distinct from 'any' then perform km.fail('SESSION'); end if;
  if p_role = 'owner' then
    if v.role <> 'admin' then perform km.fail('Bu amalni faqat bosh admin bajara oladi'); end if;
  elsif p_role = 'admin' then
    if v.role not in ('admin', 'teacher') then perform km.fail('Bu amal uchun ruxsat yo''q'); end if;
  elsif p_role is not null and p_role <> 'any' and v.role <> p_role then perform km.fail('Bu amal uchun ruxsat yo''q'); end if;
  return v;
end $$;

-- O'yinchi ishlatadigan funksiyalar mehmonni ham qabul qiladi (boshlovchi funksiyalari — yo'q)
do $$
declare f record;
begin
  for f in select p.oid from pg_proc p join pg_namespace n on n.oid = p.pronamespace
            where n.nspname = 'public' and p.proname in ('km_me', 'km_game_join', 'km_game_state', 'km_game_answer', 'km_game_avatar', 'km_game_power', 'km_game_report', 'km_game_image') loop
    execute replace(pg_get_functiondef(f.oid), 'km.auth(p_token)', 'km.auth(p_token, ''any'')');
  end loop;
end $$;

-- PIN va ism bilan kirish: mehmon yaratiladi, o'yinga qo'shiladi va token qaytadi
create or replace function public.km_game_join_guest(p_pin text, p_name text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare g km.games; nm text := regexp_replace(trim(coalesce(p_name, '')), '\s+', ' ', 'g'); u km.users; t text; tn int;
begin
  delete from km.users where role = 'guest' and created_at < now() - interval '2 days';
  if length(nm) < 2 or length(nm) > 24 then perform km.fail('Ismingiz 2–24 belgidan iborat bo''lsin'); end if;
  if nm ~ '[<>&"[:cntrl:]]' then perform km.fail('Ismda < > & " belgilari bo''lmasin'); end if;
  select * into g from km.games where pin = regexp_replace(coalesce(p_pin, ''), '\D', '', 'g') and ended_at is null;
  if not found then perform km.fail('Bunday PIN bilan o''yin topilmadi. Raqamlarni tekshiring.'); end if;
  if g.state = 'end' then perform km.fail('O''yin tugagan'); end if;
  if g.locked then perform km.fail('O''yin qulflangan: yangi o''yinchi qabul qilinmaydi. Boshlovchiga ayting.'); end if;
  if (select count(*) from km.game_players where game_id = g.id) >= 200 then perform km.fail('O''yinda joy qolmadi (200 o''yinchi)'); end if;
  if exists (select 1 from km.game_players p join km.users x on x.id = p.user_id where p.game_id = g.id and lower(x.full_name) = lower(nm)) then
    perform km.fail('Bu ism o''yinda bor. Familiyangizni yoki boshqa ism qo''shib yozing.'); end if;
  insert into km.users(role, login, pass_hash, full_name)
    values ('guest', 'mehmon-' || encode(gen_random_bytes(6), 'hex'), crypt(encode(gen_random_bytes(16), 'hex'), gen_salt('bf')), nm) returning * into u;
  t := encode(gen_random_bytes(24), 'hex');
  insert into km.sessions(token, user_id, expires_at) values (t, u.id, now() + interval '1 day');
  tn := coalesce((g.settings->>'teams')::int, 0);
  insert into km.game_players(game_id, user_id, team) values (g.id, u.id, case when tn > 0 then km.next_team(g.id, tn) end);
  return jsonb_build_object('token', t, 'user', km.user_json(u), 'id', g.id, 'title', g.title);
end $$;

notify pgrst, 'reload schema';
