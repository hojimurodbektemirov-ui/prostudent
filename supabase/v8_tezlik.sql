-- ---------------------------------------------------------------------
-- v8: admin panel tezligi
-- O'quvchilar ro'yxati rasmlarsiz yuboriladi (oldin har safar hamma rasm, o'nlab MB, yuklanardi).
-- Rasmlar alohida, faqat yangi yoki o'zgarganlari olinadi va brauzerda saqlanadi.
-- Bu blok schema.sql va YANGILASH.sql ichida ham bor.
-- ---------------------------------------------------------------------

-- Rasmsiz foydalanuvchi: rasm o'rniga uning qisqa «versiyasi» (photo_v)
create or replace function km.user_lite(v km.users) returns jsonb
language sql stable set search_path = km, public as $$
  select (km.user_json(v) - 'photo') || jsonb_build_object('photo_v', case when v.photo is null then null else left(md5(v.photo), 12) end)
$$;

create or replace function public.km_admin_overview(p_token text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin'); mg uuid[] := km.my_groups(v);
begin
  return jsonb_build_object(
    'role', v.role,
    'teachers', case when v.role = 'admin' then coalesce((select jsonb_agg(jsonb_build_object('id', t.id, 'full_name', t.full_name, 'login', t.login, 'last_seen', t.last_seen,
                   'group_ids', coalesce((select jsonb_agg(c.id) from km.classes c where t.id = any(c.teacher_ids)), '[]')) order by t.full_name) from km.users t where t.role = 'teacher'), '[]') else '[]' end,
    'classes', coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'name', c.name, 'grade', c.grade,
                 'kind', c.kind, 'courses', c.courses, 'about', c.about, 'inf_open', c.inf_open, 'tg_chat', c.tg_chat,
                 'teacher_ids', to_jsonb(c.teacher_ids),
                 'count', case when c.kind = 'sinf' then (select count(*) from km.users u where u.class_id = c.id and u.role = 'student')
                               else (select count(*) from km.members m where m.group_id = c.id) end,
                 'member_ids', case when c.kind = 'togarak' then coalesce((select jsonb_agg(m.user_id) from km.members m where m.group_id = c.id), '[]') else '[]' end)
                 order by c.kind, c.grade, c.name) from km.classes c where c.id = any(mg)), '[]'),
    'students', coalesce((select jsonb_agg(km.user_lite(u) order by u.full_name) from km.users u where u.role = 'student'), '[]'));
end $$;

-- Faqat so'ralgan o'quvchilarning rasmlari (bir martada ko'pi bilan 200 ta)
create or replace function public.km_admin_photos(p_token text, p_ids uuid[]) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin');
begin
  if coalesce(array_length(p_ids, 1), 0) > 200 then perform km.fail('Bir martada ko''pi bilan 200 ta rasm'); end if;
  return coalesce((select jsonb_object_agg(u.id, u.photo) from km.users u
                    where u.id = any(coalesce(p_ids, '{}')) and u.role = 'student' and u.photo is not null), '{}');
end $$;

do $$
declare f record; r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      for f in select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
               where n.nspname = 'public' and p.proname in ('km_admin_overview', 'km_admin_photos') loop
        execute format('grant execute on function %s to %I', f.sig, r);
      end loop;
    end if;
  end loop;
end $$;

notify pgrst, 'reload schema';
