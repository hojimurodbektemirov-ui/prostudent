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

notify pgrst, 'reload schema';
