-- ---------------------------------------------------------------------
-- v13: bosh admin o'quvchi, o'qituvchi va adminlarning parolini ko'ra oladi
-- Parol tekshirish uchun avvalgidek bcrypt (pass_hash) ishlatiladi.
-- Qo'shimcha ravishda parol shifrlangan holda (pass_view) saqlanadi; kalit km.secrets da,
-- zaxira nusxaga chiqmaydi. Ochiq ko'rinishda faqat km_admin_pw_list (bosh admin) beradi.
-- Eski parollar: foydalanuvchi keyingi safar to'g'ri kirganda yoki parol tiklanganda saqlanadi.
-- ---------------------------------------------------------------------
alter table km.users add column if not exists pass_view bytea;

create table if not exists km.secrets (k text primary key, v text not null);
revoke all on km.secrets from public;
insert into km.secrets(k, v) values ('pw_key', encode(extensions.gen_random_bytes(32), 'hex')) on conflict (k) do nothing;

create or replace function km.pw_key() returns text
language sql stable set search_path = km, public as $$ select v from km.secrets where k = 'pw_key' $$;

-- Yangi parol xeshi; ochiq parol shu tranzaksiya uchun eslab qolinadi va trigger uni shifrlab saqlaydi
create or replace function km.pw_hash(p text) returns text
language plpgsql volatile set search_path = km, extensions, public as $$
begin
  perform set_config('km.pw', coalesce(p, ''), true);
  return crypt(p, gen_salt('bf', 8));
end $$;

create or replace function km.users_pw_view() returns trigger
language plpgsql set search_path = km, extensions, public as $$
declare p text := nullif(current_setting('km.pw', true), '');
begin
  if tg_op = 'UPDATE' and new.pass_hash is not distinct from old.pass_hash then return new; end if;
  if p is not null and new.pass_hash = crypt(p, new.pass_hash) then
    new.pass_view := pgp_sym_encrypt(p, km.pw_key());
  elsif tg_op = 'UPDATE' then
    new.pass_view := null;  -- parol noma'lum usulda o'zgardi: eskisi endi noto'g'ri
  end if;
  return new;
end $$;

drop trigger if exists users_pw_view on km.users;
create trigger users_pw_view before insert or update of pass_hash on km.users
  for each row execute function km.users_pw_view();

-- Bosh admin uchun: {foydalanuvchi_id: parol}
create or replace function public.km_admin_pw_list(p_token text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'owner');
begin
  return coalesce((select jsonb_object_agg(u.id, pgp_sym_decrypt(u.pass_view, km.pw_key()))
                     from km.users u where u.pass_view is not null), '{}');
end $$;

-- Parol o'rnatadigan funksiyalar endi km.pw_hash dan foydalanadi
create or replace function public.km_setup_admin(p_login text, p_password text, p_name text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users;
begin
  if exists (select 1 from km.users where role = 'admin') then perform km.fail('Admin allaqachon yaratilgan'); end if;
  if length(coalesce(p_password, '')) < 8 then perform km.fail('Admin paroli kamida 8 belgi bo''lsin'); end if;
  if lower(trim(p_login)) !~ '^[a-z0-9._-]{3,40}$' then perform km.fail('Login: kamida 3 ta lotin harf yoki raqam'); end if;
  insert into km.users(role, login, pass_hash, full_name)
  values ('admin', lower(trim(p_login)), km.pw_hash(p_password), coalesce(nullif(trim(p_name), ''), 'Admin'))
  returning * into v;
  return jsonb_build_object('token', km.new_session(v.id), 'user', km.user_json(v));
end $$;

create or replace function public.km_login(p_login text, p_password text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users; l text := lower(trim(coalesce(p_login, '')));
begin
  if (select count(*) from km.attempts where login = l and at > now() - interval '10 minutes') >= 10 then
    return jsonb_build_object('error', 'Juda ko''p noto''g''ri urinish. 10 daqiqadan keyin qayta urinib ko''ring.');
  end if;
  if (select count(*) from km.attempts where login = l and at > now() - interval '1 day') >= 50 then
    return jsonb_build_object('error', 'Bu login xavfsizlik uchun vaqtincha bloklandi. O''qituvchingizdan yangi parol so''rang.');
  end if;
  select * into v from km.users where login = l;
  if not found or v.pass_hash <> crypt(coalesce(p_password, ''), v.pass_hash) then
    insert into km.attempts(login) values (l);
    delete from km.attempts where at < now() - interval '1 day';
    return jsonb_build_object('error', 'Login yoki parol noto''g''ri');
  end if;
  delete from km.attempts where login = l;
  -- v13: eski parol hali saqlanmagan bo'lsa, birinchi to'g'ri kirishda bosh admin uchun shifrlab saqlanadi
  if v.pass_view is null then update km.users set pass_view = pgp_sym_encrypt(p_password, km.pw_key()) where id = v.id; end if;
  return jsonb_build_object('token', km.new_session(v.id), 'user', km.user_json(v), 'progress', v.progress);
end $$;

create or replace function public.km_change_password(p_token text, p_old text, p_new text) returns void
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token);
begin
  if v.pass_hash <> crypt(coalesce(p_old, ''), v.pass_hash) then perform km.fail('Eski parol noto''g''ri'); end if;
  if length(coalesce(p_new, '')) < 6 then perform km.fail('Yangi parol kamida 6 belgi bo''lsin'); end if;
  update km.users set pass_hash = km.pw_hash(p_new) where id = v.id;
  delete from km.sessions where user_id = v.id and token <> p_token;
end $$;

create or replace function public.km_admin_create_students(p_token text, p_items jsonb) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin'); it jsonb; s km.users; pw text; res jsonb := '[]';
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then perform km.fail('O''quvchilar ro''yxati bo''sh'); end if;
  if jsonb_array_length(p_items) > 60 then perform km.fail('Bir martada ko''pi bilan 60 ta o''quvchi'); end if;
  for it in select * from jsonb_array_elements(p_items) loop
    if length(trim(coalesce(it->>'full_name', ''))) = 0 then continue; end if;
    if v.role <> 'admin' then perform km.chk_group(v, nullif(it->>'class_id', '')::uuid); end if;
    pw := km.gen_password();
    insert into km.users(role, login, pass_hash, full_name, class_id, photo, photo_kind, stickers)
    values ('student', km.unique_login(coalesce(it->>'login_base', it->>'full_name')), km.pw_hash(pw),
            left(trim(it->>'full_name'), 80), nullif(it->>'class_id', '')::uuid, nullif(it->>'photo', ''),
            case when nullif(it->>'photo', '') is null then null else coalesce(it->>'photo_kind', 'photo') end,
            coalesce(it->'stickers', '[]'))
    returning * into s;
    res := res || jsonb_build_array(jsonb_build_object('user', km.user_json(s), 'password', pw));
  end loop;
  return res;
end $$;

create or replace function public.km_admin_reset_passwords(p_token text, p_ids uuid[]) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin'); s km.users; pw text; res jsonb := '[]';
begin
  for s in select * from km.users u where u.id = any(p_ids) and u.role = 'student'
             and (v.role = 'admin' or u.id in (select x.id from km.group_students(km.my_groups(v)) x)) order by u.full_name loop
    pw := km.gen_password();
    update km.users set pass_hash = km.pw_hash(pw) where id = s.id;
    delete from km.sessions where user_id = s.id;
    delete from km.attempts where login = s.login;
    res := res || jsonb_build_array(jsonb_build_object('user', km.user_json(s), 'password', pw));
  end loop;
  return res;
end $$;

create or replace function public.km_admin_create_teacher(p_token text, p_name text, p_login text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'owner'); t km.users; pw text := km.gen_password_strong(); l text;
begin
  if length(trim(coalesce(p_name, ''))) = 0 then perform km.fail('O''qituvchi ismini yozing'); end if;
  l := lower(trim(coalesce(nullif(p_login, ''), p_name)));
  if exists (select 1 from km.users where login = l) then perform km.fail('Bu login band'); end if;
  insert into km.users(role, login, pass_hash, full_name)
  values ('teacher', km.unique_login(l), km.pw_hash(pw), left(trim(p_name), 80)) returning * into t;
  return jsonb_build_object('user', km.user_json(t), 'password', pw);
end $$;

create or replace function public.km_admin_teacher_password(p_token text, p_id uuid) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'owner'); t km.users; pw text := km.gen_password_strong();
begin
  update km.users set pass_hash = km.pw_hash(pw) where id = p_id and role = 'teacher' returning * into t;
  if not found then perform km.fail('O''qituvchi topilmadi'); end if;
  delete from km.sessions where user_id = t.id;
  return jsonb_build_object('user', km.user_json(t), 'password', pw);
end $$;

create or replace function public.km_admin_create_admin(p_token text, p_name text, p_login text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'owner'); t km.users; pw text := km.gen_password_strong(); l text;
begin
  if length(trim(coalesce(p_name, ''))) = 0 then perform km.fail('Admin ismini yozing'); end if;
  l := lower(trim(coalesce(nullif(p_login, ''), p_name)));
  if exists (select 1 from km.users where login = l) then perform km.fail('Bu login band'); end if;
  if (select count(*) from km.users where role = 'admin') >= 20 then perform km.fail('Adminlar soni 20 tadan oshmasin'); end if;
  insert into km.users(role, login, pass_hash, full_name)
  values ('admin', km.unique_login(l), km.pw_hash(pw), left(trim(p_name), 80)) returning * into t;
  return jsonb_build_object('user', km.user_json(t), 'password', pw);
end $$;

create or replace function public.km_admin_admin_password(p_token text, p_id uuid) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'owner'); t km.users; pw text := km.gen_password_strong();
begin
  if p_id = v.id then perform km.fail('O''z parolingizni «Parolni o''zgartirish» orqali almashtiring'); end if;
  update km.users set pass_hash = km.pw_hash(pw) where id = p_id and role = 'admin' returning * into t;
  if not found then perform km.fail('Admin topilmadi'); end if;
  delete from km.sessions where user_id = t.id;
  return jsonb_build_object('user', km.user_json(t), 'password', pw);
end $$;

do $$
declare f record; r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      for f in select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
               where n.nspname = 'public' and p.proname like 'km\_%' loop
        execute format('grant execute on function %s to %I', f.sig, r);
      end loop;
    end if;
  end loop;
end $$;
revoke all on function km.pw_key() from public;
revoke all on function km.pw_hash(text) from public;

notify pgrst, 'reload schema';
