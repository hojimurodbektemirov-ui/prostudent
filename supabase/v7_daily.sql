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

notify pgrst, 'reload schema';
