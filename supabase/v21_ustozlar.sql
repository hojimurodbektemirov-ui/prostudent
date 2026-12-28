-- ---------------------------------------------------------------------
-- v21: ustozlar ham o'quvchilar kabi o'rganadi
-- Supabase (ProStudent loyihasi) → SQL Editor → shu faylni to'liq joylashtiring → Run. Qayta ishga tushirish xavfsiz, hech narsa o'chmaydi.
-- 1) Ustozga ham kunlik mukofot (XP, ketma-ketlik, jon) va do'kon ishlaydi.
-- 2) Ustozlar natijasini faqat bosh admin ko'radi: km_admin_teachers.
-- 3) Guruh biriktirilmagan ustoz o'quvchilar ro'yxatini ko'ra olmaydi va guruh yarata olmaydi.
-- Muhim: v7, v9, v11 yoki v17 faylini qayta ishga tushirsangiz, keyin shu faylni ham yana bir marta Run qiling.
-- ---------------------------------------------------------------------
begin;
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
    'teaches', case when v.role = 'teacher' then (select count(*) from km.classes c where v.id = any(c.teacher_ids)) end,
    'groups', coalesce((select jsonb_agg(jsonb_build_object('id', g.id, 'name', g.name, 'grade', g.grade, 'kind', g.kind, 'courses', g.courses, 'inf_open', g.inf_open) order by g.kind, g.name)
                        from km.classes g where g.id = v.class_id or g.id in (select m.group_id from km.members m where m.user_id = v.id)), '[]'))
$$;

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
    -- v21: guruh biriktirilmagan ustoz faqat o'rganadi: o'quvchilar ma'lumoti va boshqaruv unga yopiq
    if v.role = 'teacher' and not exists (select 1 from km.classes where v.id = any(teacher_ids)) then perform km.fail('Sizga guruh biriktirilmagan. Bosh adminga ayting.'); end if;
  elsif p_role is not null and p_role <> 'any' and v.role <> p_role then perform km.fail('Bu amal uchun ruxsat yo''q'); end if;
  return v;
end $$;

create or replace function public.km_daily_claim(p_token text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token); today date := (now() at time zone 'Asia/Tashkent')::date;
        gap int; missed int; st int; used int := 0; cday int; gain int; got_life boolean := false;
begin
  if v.role not in ('student', 'teacher') then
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
         lives = least(15, lives - used + case when got_life then 1 else 0 end), bonus_xp = bonus_xp + gain
   where id = v.id returning * into v;
  return jsonb_build_object('claimed', true, 'day', cday, 'streak', st, 'xp', gain, 'lives', v.lives,
    'life', got_life, 'used', used, 'best', v.login_best, 'reset', gap is not null and gap > 1 and used = 0 and v.login_streak = 1,
    'bonus_xp', v.bonus_xp);
end $$;

create or replace function public.km_shop_buy(p_token text, p_item text, p_qty int) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token); price constant int := 4000; cap constant int := 15; cost int; bal int;
begin
  if v.role not in ('student', 'teacher') then perform km.fail('Do''kon faqat o''quvchilar va ustozlar uchun'); end if;
  if p_item is distinct from 'life' then perform km.fail('Bunday mahsulot yo''q'); end if;
  if p_qty is null or p_qty < 1 or p_qty > cap then perform km.fail(format('Miqdor 1 dan %s gacha bo''lsin', cap)); end if;
  select * into v from km.users where id = v.id for update;
  if v.lives + p_qty > cap then
    perform km.fail(format('Ko''pi bilan %s ta jon saqlash mumkin. Hozir sizda %s ta jon bor', cap, v.lives));
  end if;
  cost := price * p_qty;
  bal := greatest(0, v.xp + v.bonus_xp - v.xp_spent);
  if bal < cost then perform km.fail(format('XP yetarli emas: kerak %s XP, sizda %s XP bor', cost, bal)); end if;
  update km.users set lives = lives + p_qty, xp_spent = xp_spent + cost where id = v.id returning * into v;
  insert into km.life_log(user_id, kind, qty, cost) values (v.id, 'buy', p_qty, cost);
  return km.shop_json(v) || jsonb_build_object('bought', p_qty, 'cost', cost);
end $$;

create or replace function km.count_keys(p jsonb) returns int
language sql immutable as $$
  select (select count(*) from jsonb_object_keys(case when jsonb_typeof(p) = 'object' then p else '{}' end))::int
$$;

create or replace function km.activity_feed(ids uuid[], since timestamptz) returns jsonb
language sql stable set search_path = km, extensions, public as $$
  select coalesce((select jsonb_agg(jsonb_build_object('u', q.uid, 't', q.t, 'l', q.l, 's', q.s, 'at', q.at) order by q.at desc) from (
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
        ) z order by z.at desc limit 600) q), '[]')
$$;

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
    'feed', km.activity_feed(ids, since));
end $$;

create or replace function public.km_admin_teachers(p_token text, p_days int default 7) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'owner'); ids uuid[];
        d int := greatest(1, least(coalesce(p_days, 7), 60));
        since timestamptz := now() - make_interval(days => greatest(1, least(coalesce(p_days, 7), 60)));
begin
  ids := array(select id from km.users where role = 'teacher');
  return jsonb_build_object(
    'days', d, 'now', now(),
    'teachers', coalesce((select jsonb_agg(jsonb_build_object(
        'id', u.id, 'full_name', u.full_name, 'login', u.login, 'stickers', u.stickers,
        'photo', case when length(u.photo) < 20000 then u.photo end, 'photo_kind', u.photo_kind,
        'xp', u.xp + u.bonus_xp, 'last_seen', u.last_seen,
        'streak', u.login_streak, 'best', u.login_best, 'login_last', u.login_last, 'lives', u.lives,
        'by', coalesce((select jsonb_object_agg(x.p, x.n) from (select split_part(c.lesson, '-', 1) p, count(*) n
                         from km.completions c where c.user_id = u.id group by 1) x), '{}'),
        'inf', km.count_keys(u.progress->'inf'), 'cyber', km.count_keys(u.progress->'cyber'), 'typing', km.count_keys(u.progress->'typing'->'done'))
        order by u.full_name) from km.users u where u.id = any(ids)), '[]'),
    'feed', km.activity_feed(ids, since));
end $$;

do $$
declare r text;
begin
  revoke all on function km.count_keys(jsonb), km.activity_feed(uuid[], timestamptz) from public;
  revoke all on function public.km_admin_teachers(text, int) from public;
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('grant execute on function public.km_admin_teachers(text, int) to %I', r);
    end if;
  end loop;
end $$;
commit;

-- API (PostgREST) yangi funksiyani darhol ko'rsin
notify pgrst, 'reload schema';
