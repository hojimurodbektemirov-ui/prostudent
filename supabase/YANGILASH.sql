-- =====================================================================
-- ZIS ProStudent: BARCHA YANGILANISHLAR BITTA FAYLDA
-- Supabase → SQL Editor → New query → shu faylni to'liq joylashtiring → Run.
-- Qayta ishga tushirish xavfsiz: mavjud o'quvchilar, parollar va progress o'chmaydi.
--
-- Ichida:
--   1) Adminlar: yangi admin qo'shish, parol, o'chirish, o'qituvchini admin qilish
--   2) Statistika: grafiklar, reyting, o'yin yulduzlari (km_admin_stats)
--   3) Har kunlik kirish mukofoti: 10, 20, … 300 XP va 30-kunda +1 jon (km_daily_claim)
--   4) Admin panel tezligi: o'quvchilar ro'yxati rasmsiz, rasmlar alohida (km_admin_photos)
--   5) So'nggi faollik: kim qachon kirdi va nima qildi (km_admin_activity)
--   6) Olimpiadaga tayyorlov sertifikati (km_olymp_cert)
-- =====================================================================

-- ---------------------------------------------------------------------
-- v6: qo'shimcha adminlar va statistika (grafiklar uchun ma'lumot)
-- Bu blok schema.sql ichida ham bor. Faqat shu yangilanishni qo'shish uchun
-- Supabase → SQL Editor ga shu faylni joylashtirib Run bosish kifoya.
-- ---------------------------------------------------------------------

-- Adminlar ro'yxati (faqat bosh admin)
create or replace function public.km_admin_admins(p_token text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'owner');
begin
  return coalesce((select jsonb_agg(jsonb_build_object('id', u.id, 'full_name', u.full_name, 'login', u.login,
           'last_seen', u.last_seen, 'created_at', u.created_at, 'me', u.id = v.id) order by u.created_at)
         from km.users u where u.role = 'admin'), '[]');
end $$;

-- Yangi admin (to'liq huquqli)
create or replace function public.km_admin_create_admin(p_token text, p_name text, p_login text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'owner'); t km.users; pw text := km.gen_password_strong(); l text;
begin
  if length(trim(coalesce(p_name, ''))) = 0 then perform km.fail('Admin ismini yozing'); end if;
  l := lower(trim(coalesce(nullif(p_login, ''), p_name)));
  if exists (select 1 from km.users where login = l) then perform km.fail('Bu login band'); end if;
  if (select count(*) from km.users where role = 'admin') >= 20 then perform km.fail('Adminlar soni 20 tadan oshmasin'); end if;
  insert into km.users(role, login, pass_hash, full_name)
  values ('admin', km.unique_login(l), crypt(pw, gen_salt('bf', 8)), left(trim(p_name), 80)) returning * into t;
  return jsonb_build_object('user', km.user_json(t), 'password', pw);
end $$;

-- Boshqa adminning parolini yangilash (o'z parolingiz profil orqali o'zgartiriladi)
create or replace function public.km_admin_admin_password(p_token text, p_id uuid) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'owner'); t km.users; pw text := km.gen_password_strong();
begin
  if p_id = v.id then perform km.fail('O''z parolingizni «Parolni o''zgartirish» orqali almashtiring'); end if;
  update km.users set pass_hash = crypt(pw, gen_salt('bf', 8)) where id = p_id and role = 'admin' returning * into t;
  if not found then perform km.fail('Admin topilmadi'); end if;
  delete from km.sessions where user_id = t.id;
  return jsonb_build_object('user', km.user_json(t), 'password', pw);
end $$;

create or replace function public.km_admin_delete_admin(p_token text, p_id uuid) returns void
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'owner');
begin
  if p_id = v.id then perform km.fail('O''zingizni o''chira olmaysiz'); end if;
  delete from km.users where id = p_id and role = 'admin';
end $$;

-- O'qituvchini admin qilish yoki adminni o'qituvchiga tushirish
create or replace function public.km_admin_set_role(p_token text, p_id uuid, p_role text) returns void
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'owner');
begin
  if p_id = v.id then perform km.fail('O''z rolingizni o''zgartira olmaysiz'); end if;
  if p_role not in ('admin', 'teacher') then perform km.fail('Rol noto''g''ri'); end if;
  update km.users set role = p_role where id = p_id and role in ('admin', 'teacher');
  if not found then perform km.fail('Xodim topilmadi'); end if;
  delete from km.sessions where user_id = p_id;
end $$;

-- Statistika: o'quvchilar natijalari va kunlik faollik.
-- Bosh admin hamma o'quvchini, o'qituvchi faqat o'z guruhlarini ko'radi.
create or replace function public.km_admin_stats(p_token text, p_days int default 30) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin'); ids uuid[]; d int := greatest(7, least(coalesce(p_days, 30), 90));
        since timestamptz := now() - make_interval(days => greatest(7, least(coalesce(p_days, 30), 90)));
begin
  if v.role = 'admin' then ids := array(select id from km.users where role = 'student');
  else ids := array(select u.id from km.group_students(km.my_groups(v)) u); end if;
  return jsonb_build_object(
    'days', d,
    'students', coalesce((select jsonb_agg(jsonb_build_object(
        'id', u.id, 'n', u.full_name, 'cid', u.class_id,
        'xp', u.xp + u.bonus_xp, 'ls', u.last_seen,
        'by', coalesce((select jsonb_object_agg(x.p, x.n) from (select split_part(c.lesson, '-', 1) p, count(*) n
                         from km.completions c where c.user_id = u.id group by 1) x), '{}'),
        'inf', case when jsonb_typeof(u.progress->'inf') = 'object' then (select count(*) from jsonb_object_keys(u.progress->'inf')) else 0 end,
        'gs', coalesce((select sum(least(3, greatest(0, (l.value #>> '{}')::numeric)))::int
                 from jsonb_each(case when jsonb_typeof(u.progress->'games') = 'object' then u.progress->'games' else '{}'::jsonb end) g,
                      jsonb_each(case when jsonb_typeof(g.value) = 'object' then g.value else '{}'::jsonb end) l
                where jsonb_typeof(l.value) = 'number' and g.key ~ '^[a-z0-9]{1,20}$'), 0),
        'gb', coalesce((select jsonb_object_agg(x.k, x.n) from (select g.key k, sum(least(3, greatest(0, (l.value #>> '{}')::numeric)))::int n
                 from jsonb_each(case when jsonb_typeof(u.progress->'games') = 'object' then u.progress->'games' else '{}'::jsonb end) g,
                      jsonb_each(case when jsonb_typeof(g.value) = 'object' then g.value else '{}'::jsonb end) l
                where jsonb_typeof(l.value) = 'number' and g.key ~ '^[a-z0-9]{1,20}$' group by g.key) x), '{}'),
        'vk', coalesce((select sum(gp.score) from km.game_players gp where gp.user_id = u.id), 0),
        'sub', (select count(*) from km.submissions s where s.user_id = u.id and s.submitted_at is not null),
        'pct', (select round(avg(s.score * 100.0 / nullif(a.max_score, 0))) from km.submissions s join km.assignments a on a.id = s.assignment_id
                 where s.user_id = u.id and s.score is not null)))
      from km.users u where u.id = any(ids)), '[]'),
    'daily', coalesce((select jsonb_agg(jsonb_build_object('d', q.dd, 'p', q.p, 'n', q.n)) from (
        select r.dd, r.p, count(*) n from (
          select (c.at at time zone 'Asia/Tashkent')::date dd, split_part(c.lesson, '-', 1) p, c.user_id uid
            from km.completions c where c.user_id = any(ids) and c.at > since
          union all
          select (to_timestamp((e.value->>'at')::bigint / 1000.0) at time zone 'Asia/Tashkent')::date, 'inf', u.id
            from km.users u, jsonb_each(case when jsonb_typeof(u.progress->'inf') = 'object' then u.progress->'inf' else '{}'::jsonb end) e
           where u.id = any(ids) and jsonb_typeof(e.value) = 'object' and (e.value->>'at') ~ '^[0-9]{10,14}$'
             and (e.value->>'at')::bigint > extract(epoch from since) * 1000) r
        group by 1, 2) q), '[]'),
    'active', coalesce((select jsonb_agg(jsonb_build_object('d', q.dd, 'u', q.uu)) from (
        select r.dd, count(distinct r.uid) uu from (
          select (c.at at time zone 'Asia/Tashkent')::date dd, c.user_id uid from km.completions c where c.user_id = any(ids) and c.at > since
          union all
          select (to_timestamp((e.value->>'at')::bigint / 1000.0) at time zone 'Asia/Tashkent')::date, u.id
            from km.users u, jsonb_each(case when jsonb_typeof(u.progress->'inf') = 'object' then u.progress->'inf' else '{}'::jsonb end) e
           where u.id = any(ids) and jsonb_typeof(e.value) = 'object' and (e.value->>'at') ~ '^[0-9]{10,14}$'
             and (e.value->>'at')::bigint > extract(epoch from since) * 1000) r
        group by 1) q), '[]'));
end $$;

-- Sayt bu funksiyalarni chaqira olsin
do $$
declare f record; r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      for f in select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
               where n.nspname = 'public' and p.proname in ('km_admin_admins', 'km_admin_create_admin', 'km_admin_admin_password', 'km_admin_delete_admin', 'km_admin_set_role', 'km_admin_stats') loop
        execute format('grant execute on function %s to %I', f.sig, r);
      end loop;
    end if;
  end loop;
end $$;




-- ---------------------------------------------------------------------
-- v7: har kunlik kirish mukofoti va «jon»lar
-- 1-kun 10 XP, 2-kun 20 XP, … 30-kun 300 XP va +1 jon. Keyin sikl yana 1-kundan boshlanadi.
-- Kun o'tkazib yuborilsa ketma-ketlik uziladi; jon bo'lsa, u o'tkazilgan kunni «qutqaradi».
-- Bu blok schema.sql ichida ham bor. Faqat shu yangilanish uchun bu faylni SQL Editor da Run qiling.
-- ---------------------------------------------------------------------
alter table km.users add column if not exists login_streak int not null default 0;
alter table km.users add column if not exists login_best int not null default 0;
alter table km.users add column if not exists login_last date;
alter table km.users add column if not exists lives int not null default 0;

create or replace function km.user_json(v km.users) returns jsonb
language sql stable set search_path = km, public as $$
  select jsonb_build_object(
    'id', v.id, 'role', v.role, 'login', v.login, 'full_name', v.full_name,
    'class_id', v.class_id,
    'class_name', (select c.name from km.classes c where c.id = v.class_id),
    'grade', (select c.grade from km.classes c where c.id = v.class_id),
    'photo', v.photo, 'photo_kind', v.photo_kind, 'stickers', v.stickers, 'xp', v.xp, 'bonus_xp', v.bonus_xp, 'lessons_done', v.lessons_done,
    'last_seen', v.last_seen, 'created_at', v.created_at,
    'login_streak', v.login_streak, 'login_best', v.login_best, 'login_last', v.login_last, 'lives', v.lives,
    'groups', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'name', g.name, 'grade', g.grade, 'kind', g.kind, 'courses', g.courses, 'inf_open', g.inf_open) order by g.kind, g.name)
                        from km.classes g where g.id = v.class_id or g.id in (select m.group_id from km.members m where m.user_id = v.id)), '[]'))
$$;

-- Bugungi mukofotni olish. Sana server vaqti bo'yicha (Toshkent), shuning uchun telefon soatini o'zgartirib aldab bo'lmaydi.
create or replace function public.km_daily_claim(p_token text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token); today date := (now() at time zone 'Asia/Tashkent')::date;
        gap int; missed int; st int; used int := 0; cday int; gain int; got_life boolean := false;
begin
  if v.role <> 'student' then
    return jsonb_build_object('claimed', false, 'streak', v.login_streak, 'lives', v.lives, 'day', 0);
  end if;
  -- bir vaqtda ikki so'rov kelsa, ikki marta berilmasin
  select * into v from km.users where id = v.id for update;
  if v.login_last = today then
    return jsonb_build_object('claimed', false, 'streak', v.login_streak, 'lives', v.lives,
      'day', case when v.login_streak > 0 then ((v.login_streak - 1) % 30) + 1 else 0 end, 'best', v.login_best);
  end if;
  gap := case when v.login_last is null then null else today - v.login_last end;
  if gap = 1 then st := v.login_streak + 1;
  elsif gap is not null and gap > 1 and v.login_streak > 0 and (gap - 1) <= v.lives then
    missed := gap - 1; used := missed; st := v.login_streak + 1;
  else st := 1;
  end if;
  cday := ((st - 1) % 30) + 1;
  gain := cday * 10;
  if cday = 30 then got_life := true; end if;
  update km.users set login_streak = st, login_last = today, login_best = greatest(login_best, st),
         lives = least(9, lives - used + case when got_life then 1 else 0 end), bonus_xp = bonus_xp + gain
   where id = v.id returning * into v;
  return jsonb_build_object('claimed', true, 'day', cday, 'streak', st, 'xp', gain, 'lives', v.lives,
    'life', got_life, 'used', used, 'best', v.login_best, 'reset', gap is not null and gap > 1 and used = 0 and v.login_streak = 1,
    'bonus_xp', v.bonus_xp);
end $$;

do $$
declare f record; r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      for f in select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
               where n.nspname = 'public' and p.proname = 'km_daily_claim' loop
        execute format('grant execute on function %s to %I', f.sig, r);
      end loop;
    end if;
  end loop;
end $$;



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



-- ---------------------------------------------------------------------
-- v9: So'nggi faollik (kim, qachon, nima qildi)
-- Manbalar: kirish vaqti (last_seen), tugatilgan darslar (km.completions),
-- Informatika darslari, ochilgan darslar/amaliyot/o'yinlar (progress->acts),
-- topshiriqlar va viktorina. Bu blok schema.sql va YANGILASH.sql ichida ham bor.
-- ---------------------------------------------------------------------
create or replace function public.km_admin_activity(p_token text, p_days int default 7) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin'); ids uuid[];
        d int := greatest(1, least(coalesce(p_days, 7), 60));
        since timestamptz := now() - make_interval(days => greatest(1, least(coalesce(p_days, 7), 60)));
begin
  if v.role = 'admin' then ids := array(select id from km.users where role = 'student');
  else ids := array(select u.id from km.group_students(km.my_groups(v)) u); end if;
  return jsonb_build_object(
    'days', d, 'now', now(),
    'students', coalesce((select jsonb_agg(jsonb_build_object(
        'id', u.id, 'n', u.full_name, 'cid', u.class_id, 'ls', u.last_seen, 'st', u.login_streak,
        'done', (select count(*) from km.completions c where c.user_id = u.id and c.at > since))) from km.users u where u.id = any(ids)), '[]'),
    'feed', coalesce((select jsonb_agg(jsonb_build_object('u', q.uid, 't', q.t, 'l', q.l, 's', q.s, 'at', q.at) order by q.at desc) from (
        select * from (
          select c.user_id uid, 'done' t, c.lesson l, null::text s, c.at from km.completions c where c.user_id = any(ids) and c.at > since
          union all
          select u.id, 'infdone', e.key, null, to_timestamp((e.value->>'at')::bigint / 1000.0)
            from km.users u, jsonb_each(case when jsonb_typeof(u.progress->'inf') = 'object' then u.progress->'inf' else '{}'::jsonb end) e
           where u.id = any(ids) and jsonb_typeof(e.value) = 'object' and (e.value->>'at') ~ '^[0-9]{10,14}$'
             and (e.value->>'at')::bigint > extract(epoch from since) * 1000
          union all
          select u.id, 'open', left(a->>'k', 12) || ':' || left(a->>'id', 40), left(a->>'s', 20), to_timestamp((a->>'at')::bigint / 1000.0)
            from km.users u, jsonb_array_elements(case when jsonb_typeof(u.progress->'acts') = 'array' then u.progress->'acts' else '[]'::jsonb end) a
           where u.id = any(ids) and jsonb_typeof(a) = 'object' and (a->>'at') ~ '^[0-9]{10,14}$'
             and (a->>'at')::bigint > extract(epoch from since) * 1000 and (a->>'at')::bigint < extract(epoch from now() + interval '1 hour') * 1000
          union all
          select s.user_id, 'sub', left(a.title, 80), null, s.submitted_at from km.submissions s join km.assignments a on a.id = s.assignment_id
           where s.user_id = any(ids) and s.submitted_at > since
          union all
          select gp.user_id, 'vik', left(g.title, 80), gp.score::text, gp.joined_at from km.game_players gp join km.games g on g.id = gp.game_id
           where gp.user_id = any(ids) and gp.joined_at > since
          union all
          select u.id, 'seen', null, null, u.last_seen from km.users u where u.id = any(ids) and u.last_seen > since
        ) z order by z.at desc limit 600) q), '[]'));
end $$;

do $$
declare f record; r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      for f in select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
               where n.nspname = 'public' and p.proname = 'km_admin_activity' loop
        execute format('grant execute on function %s to %I', f.sig, r);
      end loop;
    end if;
  end loop;
end $$;



-- v10: Olimpiadaga tayyorlov sertifikati
-- Shart: hamma 7 orol 3 yulduz bilan (21 ★) va chempion testi kamida 18 ball (bronza va undan yuqori)
create or replace function public.km_olymp_cert(p_token text, p_grade int, p_title text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'student'); c km.certs; o jsonb; st int; ex int; lv text;
begin
  if p_grade is null or p_grade < 5 or p_grade > 11 then perform km.fail('Sinf noto''g''ri'); end if;
  lv := 'olimp-' || p_grade;
  select * into c from km.certs where user_id = v.id and level = lv;
  if found then return to_jsonb(c); end if;
  select progress->'olymp'->(p_grade::text) into o from km.users where id = v.id;
  select coalesce(sum(case when jsonb_typeof(x.value) = 'number' then least(3, (x.value)::int) else 0 end), 0) into st
    from jsonb_each(case when jsonb_typeof(o->'stars') = 'object' then o->'stars' else '{}'::jsonb end) x;
  select coalesce(max(case when jsonb_typeof(x->'s') = 'number' then (x->>'s')::int else 0 end), 0) into ex
    from jsonb_array_elements(case when jsonb_typeof(o->'exams') = 'array' then o->'exams' else '[]'::jsonb end) x;
  if st < 21 or ex < 18 then perform km.fail('Hamma orollarni 3 yulduz bilan va chempion testini 18+ ball bilan tugating'); end if;
  insert into km.certs(code, user_id, level, title) values (upper(encode(gen_random_bytes(5), 'hex')), v.id, lv, left(coalesce(nullif(trim(p_title), ''), lv), 120)) returning * into c;
  return to_jsonb(c);
end $$;
do $$
declare f record; r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      for f in select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
               where n.nspname = 'public' and p.proname = 'km_olymp_cert' loop
        execute format('grant execute on function %s to %I', f.sig, r);
      end loop;
    end if;
  end loop;
end $$;

notify pgrst, 'reload schema';
