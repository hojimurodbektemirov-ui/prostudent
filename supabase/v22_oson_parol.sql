-- =====================================================================
-- v22: ustozlarga oson parol ("olma482")
-- Supabase -> SQL Editor -> New query -> shu faylni to'liq joylashtiring -> Run.
-- 1) Yangi ustoz va "Yangi parol" endi oson parol beradi.
-- 2) Tizim avval bergan qiyin parollar ("qalam-globus-482193") bir marta oson parolga almashadi.
--    Ustoz o'zi qo'ygan parol, o'quvchi va admin parollari o'zgarmaydi. Qayta Run qilish xavfsiz.
-- =====================================================================
begin;

-- Ustozlar uchun juda oson parol: bitta qisqa so'z va 3 raqam, masalan "olma482".
-- Taxmin qilib topishdan km_login dagi cheklov saqlaydi: 10 daqiqada 10 ta, kuniga 50 ta urinish.
create or replace function km.gen_password_easy() returns text
language plpgsql volatile set search_path = km, extensions, public as $$
declare
  w text[] := array['olma','anor','nok','gilos','uzum','behi','kitob','qalam','daftar','robot',
                    'quyosh','bulut','daryo','lola','sher','kema','bodom','gul','non','choy',
                    'asal','limon','banan','tarvuz','qovun','maktab','bahor','osmon','dengiz','archa'];
  b bytea := gen_random_bytes(3);
begin
  return w[1 + get_byte(b, 0) % array_length(w, 1)] || (100 + (get_byte(b, 1) * 256 + get_byte(b, 2)) % 900);
end $$;

create or replace function public.km_admin_create_teacher(p_token text, p_name text, p_login text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'owner'); t km.users; pw text := km.gen_password_easy(); l text;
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
declare v km.users := km.auth(p_token, 'owner'); t km.users; pw text := km.gen_password_easy();
begin
  update km.users set pass_hash = km.pw_hash(pw) where id = p_id and role = 'teacher' returning * into t;
  if not found then perform km.fail('O''qituvchi topilmadi'); end if;
  delete from km.sessions where user_id = t.id;
  return jsonb_build_object('user', km.user_json(t), 'password', pw);
end $$;

do $$
declare u record; n int := 0;
begin
  for u in select id, login from km.users
            where role = 'teacher' and pass_view is not null
              and extensions.pgp_sym_decrypt(pass_view, km.pw_key()) ~ '^[a-z]+-[a-z]+-[0-9]{6}$'
  loop
    update km.users set pass_hash = km.pw_hash(km.gen_password_easy()) where id = u.id;
    delete from km.attempts where login = u.login;
    n := n + 1;
  end loop;
  raise notice 'Oson parolga almashdi: % ta ustoz', n;
end $$;
commit;

-- Natija: ustozlar va ularning hozirgi parollari
select full_name as ustoz, login, extensions.pgp_sym_decrypt(pass_view, km.pw_key()) as parol
  from km.users where role = 'teacher' order by full_name;
