-- ---------------------------------------------------------------------
-- v23: ball (XP), mukofot XP va jonlarni tekshirish va tiklash
-- Supabase (ProStudent loyihasi) → SQL Editor → shu faylni to'liq joylashtiring → Run. Qayta ishga tushirish xavfsiz.
-- Ichida v20 to'liq bor: v20 ni alohida ishga tushirish shart emas.
-- Avval hamma o'quvchining hozirgi holati km.progress_backup ga nusxalanadi. Hech kimning bali yoki joni kamaymaydi.
-- Oxirida bitta qisqa jadval chiqadi. Jonlar bu yerda o'zgartirilmaydi, faqat hisoblab ko'rsatiladi.
-- ---------------------------------------------------------------------
begin;
create or replace function km.to_int(t text, lo int, hi int) returns int
language sql immutable as $$
  select case when t ~ '^-?[0-9]{1,15}(\.[0-9]+)?$' then least(hi, greatest(lo, t::numeric))::int end
$$;

-- v20: natijalarni birlashtirish. Qoida assets/js/store.js dagi merge() bilan bir xil.
create or replace function km.deep_keep(a jsonb, b jsonb) returns jsonb
language plpgsql immutable set search_path = km, public as $$
declare r jsonb := b || a; k text; x jsonb; y jsonb;
begin
  for k in select z from jsonb_object_keys(b) z where a ? z loop
    x := a->k; y := b->k;
    if jsonb_typeof(x) = 'object' and jsonb_typeof(y) = 'object' then r := jsonb_set(r, array[k], km.deep_keep(x, y));
    elsif jsonb_typeof(x) = 'number' and jsonb_typeof(y) = 'number' and y::numeric > x::numeric then r := jsonb_set(r, array[k], y); end if;
  end loop;
  return r;
end $$;

create or replace function km.merge_progress(old jsonb, new jsonb) returns jsonb
language plpgsql immutable set search_path = km, public as $$
declare r jsonb; k text;
begin
  if jsonb_typeof(old) is distinct from 'object' then return new; end if;
  r := old || new;
  foreach k in array array['done', 'inf', 'code', 'sol'] loop
    if jsonb_typeof(old->k) = 'object' and jsonb_typeof(new->k) = 'object' then r := jsonb_set(r, array[k], (old->k) || (new->k)); end if;
  end loop;
  foreach k in array array['quiz', 'games', 'typing', 'qx', 'gx', 'cyber'] loop
    if jsonb_typeof(old->k) = 'object' and jsonb_typeof(new->k) = 'object' then r := jsonb_set(r, array[k], km.deep_keep(new->k, old->k)); end if;
  end loop;
  -- Kod maydoni loyihalari: ro'yxat butunlay bo'shab, XP ham kamaygan bo'lsa, bu o'chirish emas, yo'qolish
  if jsonb_typeof(old->'projects') = 'array' and jsonb_array_length(old->'projects') > 0 and coalesce(new->'projects', '[]') = '[]'
     and coalesce(km.to_int(new->>'xp', 0, 2147483647), 0) < coalesce(km.to_int(old->>'xp', 0, 2147483647), 0) then
    r := jsonb_set(r, '{projects}', old->'projects');
  end if;
  return r;
end $$;

create or replace function km.count_done(p jsonb) returns int
language sql immutable set search_path = km, public as $$
  select least(5000, (select count(*) from jsonb_object_keys(case when jsonb_typeof(p->'done') = 'object' then p->'done' else '{}' end))
                   + (select count(*) from jsonb_object_keys(case when jsonb_typeof(p->'inf') = 'object' then p->'inf' else '{}' end)))::int
$$;

create or replace function public.km_save_progress(p_token text, p_progress jsonb, p_xp int, p_done int) returns void
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token); ws timestamptz; wb int; nx int; quota int; old jsonb;
begin
  if jsonb_typeof(p_progress) <> 'object' or octet_length(p_progress::text) > 2000000 then perform km.fail('Progress hajmi juda katta'); end if;
  -- v20: yangi nusxa eskisini o'chirmaydi, ular birlashtiriladi (bo'sh brauzer to'la natijani o'chirib yubormasin)
  select progress, xp, xp_win_start, xp_win_base into old, v.xp, v.xp_win_start, v.xp_win_base from km.users where id = v.id for update;
  p_progress := km.merge_progress(old, p_progress);
  -- XP: bir soatda ko'pi bilan 800 ta qo'shiladi (konsoldan XP yozib qo'yishga qarshi)
  ws := v.xp_win_start; wb := v.xp_win_base;
  if ws is null or ws < now() - interval '1 hour' then ws := now(); wb := coalesce(v.xp, 0); end if;
  nx := greatest(coalesce(v.xp, 0), least(greatest(0, coalesce(p_xp, 0)), wb + 800));
  p_progress := jsonb_set(p_progress, '{xp}', to_jsonb(nx));
  -- Tugatilgan darslar: 10 daqiqada ko'pi bilan 20 ta, sutkada 200 ta qayd etiladi; qolganlari keyingi saqlashda yoziladi
  if jsonb_typeof(p_progress->'done') = 'object' then
    quota := least(20 - (select count(*) from km.completions where user_id = v.id and at > now() - interval '10 minutes'),
                   200 - (select count(*) from km.completions where user_id = v.id and at > now() - interval '1 day'));
    if quota > 0 then
      insert into km.completions(user_id, lesson)
      select v.id, k from jsonb_object_keys(p_progress->'done') k
       where k ~ '^[a-z0-9]{1,10}-[0-9]{1,3}$' and not exists (select 1 from km.completions c where c.user_id = v.id and c.lesson = k)
       limit quota
      on conflict do nothing;
    end if;
  end if;
  update km.users set progress = p_progress, xp = nx, lessons_done = km.count_done(p_progress), last_seen = now(),
         xp_win_start = ws, xp_win_base = wb
   where id = v.id;
end $$;

do $$ begin
  revoke all on function km.deep_keep(jsonb, jsonb), km.merge_progress(jsonb, jsonb), km.count_done(jsonb), km.to_int(text, int, int) from public;
end $$;

-- ---------------------------------------------------------------------
-- TIKLASH. Hozirgi holat avval km.progress_backup jadvaliga nusxalanadi, keyin faqat YETISHMAYOTGAN narsa qo'shiladi:
--   * tugatilgan darslar (Dasturlash, Office, AI): km.completions ro'yxatidan
--   * Informatika darslari va test natijalari: javoblar jurnalidan (km.responses, 2026-12-22 dan beri)
--   * XP: shu yozuvlardan aniq hisoblanadigan miqdorgacha ko'tariladi, hech kimniki kamaymaydi
-- ---------------------------------------------------------------------
drop table if exists pg_temp.holat;
create temp table holat as select to_regclass('km.progress_backup') is not null as v20_bor;
create table if not exists km.progress_backup (
  id bigint generated always as identity primary key,
  saved_at timestamptz not null default now(),
  user_id uuid not null, xp int, lessons_done int, progress jsonb
);
alter table km.progress_backup add column if not exists bonus_xp int, add column if not exists lives int, add column if not exists xp_spent int,
  add column if not exists login_streak int, add column if not exists login_best int, add column if not exists login_last date;
alter table km.progress_backup enable row level security;
revoke all on km.progress_backup from public;

drop table if exists pg_temp.tiklash;
create temp table tiklash (id uuid, darslar_oldin int, darslar_endi int, xp_oldin int, xp_endi int);

do $$
declare u record; p jsonb; c jsonb; i jsonb; q jsonb; fl int; nx int; has_r boolean := to_regclass('km.responses') is not null;
  tot jsonb := '{"i2-1":10,"i2-2":11,"i2-3":10,"i2-4":10,"i2-5":10,"i2-6":10,"i2-7":10,"i2-8":10,"i2-9":10,"i2-10":10,"i2-11":10,"i2-12":10,"i2-13":10,"i2-14":10,"i2-15":10,"i2-16":10,"i2-17":10,"i2-18":10,"i2-19":10,"i2-20":10,"i2-21":10,"i2-22":10,"i2-23":10,"i2-24":10,"i2-25":10,"i2-26":10,"i2-27":10,"i2-28":10,"i2-29":10,"i2-30":10,"i2-31":10,"i2-32":10,"i2-33":10,"i2-34":10,"i3-1":10,"i3-2":10,"i3-3":10,"i3-4":10,"i3-5":10,"i3-6":10,"i3-7":10,"i3-8":10,"i3-9":10,"i3-10":10,"i3-11":10,"i3-12":10,"i3-13":10,"i3-14":10,"i3-15":10,"i3-16":10,"i3-17":10,"i3-18":10,"i3-19":10,"i3-20":10,"i3-21":10,"i3-22":10,"i3-23":10,"i3-24":10,"i3-25":10,"i3-26":10,"i3-27":10,"i3-28":10,"i3-29":10,"i3-30":10,"i3-31":10,"i3-32":10,"i3-33":10,"i3-34":10,"i4-1":10,"i4-2":10,"i4-3":10,"i4-4":10,"i4-5":10,"i4-6":10,"i4-7":10,"i4-8":10,"i4-9":10,"i4-10":10,"i4-11":10,"i4-12":10,"i4-13":10,"i4-14":10,"i4-15":10,"i4-16":10,"i4-17":10,"i4-18":10,"i4-19":10,"i4-20":10,"i4-21":10,"i4-22":10,"i4-23":10,"i4-24":10,"i4-25":10,"i4-26":10,"i4-27":10,"i4-28":10,"i4-29":10,"i4-30":10,"i4-31":10,"i4-32":10,"i4-33":10,"i4-34":10,"i5-1":11,"i5-2":10,"i5-3":10,"i5-4":10,"i5-5":10,"i5-6":10,"i5-7":10,"i5-8":10,"i5-9":10,"i5-10":10,"i5-11":10,"i5-12":10,"i5-13":10,"i5-14":10,"i5-15":10,"i5-16":10,"i5-17":10,"i5-18":10,"i5-19":10,"i5-20":10,"i5-21":10,"i5-22":10,"i5-23":10,"i5-24":10,"i5-25":10,"i5-26":10,"i5-27":10,"i5-28":10,"i5-29":10,"i5-30":10,"i5-31":10,"i5-32":10,"i5-33":10,"i5-34":10,"i5-35":10,"i5-36":10,"i5-37":10,"i5-38":10,"i5-39":10,"i5-40":10,"i5-41":10,"i5-42":10,"i5-43":10,"i5-44":10,"i5-45":10,"i5-46":10,"i5-47":10,"i5-48":10,"i5-49":10,"i5-50":10,"i5-51":10,"i5-52":10,"i5-53":10,"i5-54":10,"i5-55":10,"i5-56":10,"i5-57":10,"i5-58":10,"i5-59":10,"i5-60":10,"i5-61":10,"i5-62":10,"i5-63":10,"i5-64":10,"i5-65":10,"i5-66":10,"i5-67":10,"i5-68":10,"i6-1":11,"i6-2":10,"i6-3":10,"i6-4":10,"i6-5":10,"i6-6":10,"i6-7":10,"i6-8":10,"i6-9":10,"i6-10":10,"i6-11":10,"i6-12":10,"i6-13":10,"i6-14":10,"i6-15":10,"i6-16":10,"i6-17":10,"i6-18":10,"i6-19":10,"i6-20":10,"i6-21":10,"i6-22":10,"i6-23":10,"i6-24":10,"i6-25":10,"i6-26":10,"i6-27":10,"i6-28":10,"i6-29":10,"i6-30":10,"i6-31":10,"i6-32":10,"i6-33":10,"i6-34":10,"i6-35":10,"i6-36":10,"i6-37":10,"i6-38":10,"i6-39":10,"i6-40":10,"i6-41":10,"i6-42":10,"i6-43":10,"i6-44":10,"i6-45":10,"i6-46":10,"i6-47":10,"i6-48":10,"i6-49":10,"i6-50":10,"i6-51":10,"i6-52":10,"i6-53":10,"i6-54":10,"i6-55":10,"i6-56":10,"i6-57":10,"i6-58":10,"i6-59":10,"i6-60":10,"i6-61":10,"i6-62":10,"i6-63":10,"i6-64":10,"i6-65":10,"i6-66":10,"i6-67":10,"i6-68":10,"i7-1":11,"i7-2":11,"i7-3":10,"i7-4":10,"i7-5":10,"i7-6":10,"i7-7":10,"i7-8":10,"i7-9":10,"i7-10":10,"i7-11":10,"i7-12":10,"i7-13":10,"i7-14":10,"i7-15":10,"i7-16":10,"i7-17":10,"i7-18":10,"i7-19":10,"i7-20":10,"i7-21":10,"i7-22":10,"i7-23":10,"i7-24":10,"i7-25":10,"i7-26":10,"i7-27":10,"i7-28":10,"i7-29":10,"i7-30":10,"i7-31":10,"i7-32":10,"i7-33":10,"i7-34":10,"i7-35":10,"i7-36":10,"i7-37":10,"i7-38":10,"i7-39":10,"i7-40":10,"i7-41":10,"i7-42":10,"i7-43":10,"i7-44":10,"i7-45":10,"i7-46":10,"i7-47":10,"i7-48":10,"i7-49":10,"i7-50":10,"i7-51":10,"i7-52":10,"i7-53":10,"i7-54":10,"i7-55":10,"i7-56":10,"i7-57":10,"i7-58":10,"i7-59":10,"i7-60":10,"i7-61":10,"i7-62":10,"i7-63":10,"i7-64":10,"i7-65":10,"i7-66":10,"i7-67":10,"i7-68":10,"i8-1":11,"i8-2":11,"i8-3":10,"i8-4":10,"i8-5":10,"i8-6":10,"i8-7":10,"i8-8":10,"i8-9":11,"i8-10":10,"i8-11":10,"i8-12":10,"i8-13":10,"i8-14":11,"i8-15":10,"i8-16":10,"i8-17":10,"i8-18":10,"i8-19":10,"i8-20":10,"i8-21":10,"i8-22":10,"i8-23":10,"i8-24":10,"i8-25":10,"i8-26":10,"i8-27":10,"i8-28":10,"i8-29":10,"i8-30":10,"i8-31":10,"i8-32":10,"i8-33":10,"i8-34":10,"i8-35":10,"i8-36":10,"i8-37":10,"i8-38":10,"i8-39":10,"i8-40":11,"i8-41":10,"i8-42":10,"i8-43":10,"i8-44":10,"i8-45":10,"i8-46":10,"i8-47":10,"i8-48":10,"i8-49":10,"i8-50":10,"i8-51":10,"i8-52":10,"i8-53":10,"i8-54":10,"i8-55":10,"i8-56":10,"i8-57":10,"i8-58":10,"i8-59":10,"i8-60":10,"i8-61":10,"i8-62":10,"i8-63":10,"i8-64":10,"i8-65":10,"i8-66":10,"i8-67":10,"i8-68":10,"k1-1":10,"k1-2":10,"k1-3":10,"k2-1":10,"k2-2":10,"k2-3":10,"k3-1":10,"k3-2":10,"k3-3":10,"k4-1":10,"k4-2":10,"k4-3":10,"k5-1":10,"k5-2":10,"k5-3":10,"k6-1":10,"k6-2":10,"k6-3":10,"k7-1":10,"k7-2":10,"k7-3":10,"k8-1":10,"k8-2":10,"k8-3":10,"k9-1":10,"k9-2":10,"k9-3":10,"k10-1":10,"k10-2":10,"k10-3":10,"k11-1":10,"k11-2":10,"k11-3":10,"khtml-1":10,"khtml-2":10,"khtml-3":10,"khtml-4":10,"khtml-5":10,"khtml-6":10,"khtml-7":10,"khtml-8":10,"khtml-9":10,"khtml-10":10,"khtml-11":10,"khtml-12":10,"khtml-13":10,"khtml-14":10,"khtml-15":10,"khtml-16":10,"khtml-17":10,"khtml-18":10,"khtml-19":10,"khtml-20":10,"khtml-21":10,"kcss-1":10,"kcss-2":10,"kcss-3":10,"kcss-4":10,"kcss-5":10,"kcss-6":10,"kcss-7":10,"kcss-8":10,"kcss-9":10,"kcss-10":10,"kcss-11":10,"kcss-12":10,"kcss-13":10,"kcss-14":10,"kcss-15":10,"kcss-16":10,"kcss-17":10,"kcss-18":10,"kcss-19":10,"kcss-20":10,"kcss-21":10,"kcss-22":10,"kcss-23":10,"kjs-1":10,"kjs-2":10,"kjs-3":10,"kjs-4":10,"kjs-5":10,"kjs-6":10,"kjs-7":10,"kjs-8":10,"kjs-9":10,"kjs-10":10,"kjs-11":10,"kjs-12":10,"kjs-13":10,"kjs-14":10,"kjs-15":10,"kjs-16":10,"kjs-17":10,"kjs-18":10,"kjs-19":10,"kjs-20":10,"kjs-21":10,"kjs-22":10,"kloyiha-1":5,"kloyiha-2":5,"kloyiha-3":5,"kloyiha-4":5,"kloyiha-5":5,"kloyiha-6":5,"kloyiha-7":5,"kloyiha-8":5,"kloyiha-9":5,"kloyiha-10":5,"kloyiha-11":5,"kloyiha-12":5,"kai-1":10,"kai-2":10,"kai-3":10,"kai-4":10,"kai-5":10,"kai-6":10,"kai-7":10,"kai-8":10,"kai-9":10,"kai-10":10,"kai-11":10,"kai-12":10,"kai-13":10,"kai-14":10,"kai-15":10,"kai-16":10,"kai-17":10,"kexcel-1":6,"kexcel-2":6,"kexcel-3":6,"kexcel-4":6,"kexcel-5":6,"kexcel-6":6,"kexcel-7":6,"kexcel-8":6,"kexcel-9":6,"kexcel-10":6,"kexcel-11":6,"kexcel-12":6,"kexcel-13":6,"kexcel-14":6,"kexcel-15":6,"kexcel-16":6,"kexcel-17":6,"kexcel-18":6,"kexcel-19":6,"kexcel-20":6,"kexcel-21":6,"kexcel-22":6,"kexcel-23":6,"kexcel-24":6,"kexcel-25":6,"kexcel-26":6,"kexcel-27":6,"kexcel-28":6,"kexcel-29":6,"kexcel-30":6,"kexcel-31":6,"kexcel-32":6,"kexcel-33":6,"kexcel-34":6,"kexcel-35":6,"kexcel-36":6,"kexcel-37":6,"kexcel-38":6,"kexcel-39":6,"kexcel-40":6,"kexcel-41":6,"kexcel-42":6,"kword-1":6,"kword-2":6,"kword-3":6,"kword-4":6,"kword-5":6,"kword-6":6,"kword-7":6,"kword-8":6,"kword-9":6,"kword-10":6,"kppt-1":6,"kppt-2":6,"kppt-3":6,"kppt-4":6,"kppt-5":6,"kppt-6":6,"kppt-7":6,"kppt-8":6,"kaccess-1":6,"kaccess-2":6,"kaccess-3":6,"kaccess-4":6,"kaccess-5":6,"kaccess-6":6,"kaccess-7":6,"kaccess-8":6,"kaccess-9":6,"kaccess-10":6}';
begin
  insert into km.progress_backup(user_id, xp, lessons_done, progress, bonus_xp, lives, xp_spent, login_streak, login_best, login_last)
    select id, xp, lessons_done, progress, bonus_xp, lives, xp_spent, login_streak, login_best, login_last from km.users where role = 'student';
  for u in select x.*, k.name cname from km.users x left join km.classes k on k.id = x.class_id where x.role = 'student' order by k.name, x.full_name for update of x loop
    p := case when jsonb_typeof(u.progress) = 'object' then u.progress else '{}'::jsonb end;
    select coalesce(jsonb_object_agg(lesson, jsonb_build_object('at', floor(extract(epoch from at) * 1000)::bigint)), '{}'), 10 * count(*)
      into c, fl from km.completions where user_id = u.id;
    i := '{}'; q := '{}';
    if has_r then
      -- Bitta urinishda (run) hamma savoliga javob berilgan testlar
      with t as (select lesson, run, count(distinct item) n, count(*) filter (where attempt = 1 and correct) ok, max(at) at
                   from km.responses where user_id = u.id and kind = 'test' group by 1, 2),
           f as (select lesson, max(ok) ok, max((tot->>lesson)::int) n, min(at) at from t where tot ? lesson and n >= (tot->>lesson)::int group by 1)
      select coalesce(jsonb_object_agg(substr(lesson, 2), jsonb_build_object('at', floor(extract(epoch from at) * 1000)::bigint, 'q', ok, 'n', n)) filter (where lesson like 'i%'), '{}'),
             coalesce(jsonb_object_agg(substr(lesson, 2), ok) filter (where lesson like 'k%'), '{}')
        into i, q from f;
      -- Test XP: har bir savolning birinchi yechilishi (1-urinish 10, 2-urinish 5)
      select fl + coalesce(sum(case when a1 then 10 when a2 then 5 else 0 end), 0) into fl from (
        select distinct on (lesson, item) lesson, item, bool_or(correct and attempt = 1) a1, bool_or(correct and attempt = 2) a2
          from km.responses where user_id = u.id and kind = 'test' and tot ? lesson group by lesson, item, run order by lesson, item, min(at)) z;
    end if;
    p := p || jsonb_build_object(
      'done', c || case when jsonb_typeof(p->'done') = 'object' then p->'done' else '{}' end,
      'inf',  i || case when jsonb_typeof(p->'inf') = 'object' then p->'inf' else '{}' end,
      'quiz', km.deep_keep(case when jsonb_typeof(p->'quiz') = 'object' then p->'quiz' else '{}' end, q));
    select fl + 5 * count(*) into fl from jsonb_object_keys(i);
    nx := greatest(coalesce(u.xp, 0), coalesce(u.xp_win_base, 0), fl);
    p := jsonb_set(p, '{xp}', to_jsonb(nx));
    if km.count_done(p) > km.count_done(u.progress) or nx > coalesce(u.xp, 0) then
      update km.users set progress = p, xp = nx, lessons_done = km.count_done(p) where id = u.id;
      insert into tiklash values (u.id, km.count_done(u.progress), km.count_done(p), coalesce(u.xp, 0), nx);
    end if;
  end loop;
end $$;

-- Mukofot XP: o'qituvchi bergan mukofotlar + eng uzun ketma-ketlik uchun albatta berilgan kunlik XP (10, 20, … 300).
-- Undan kam bo'lsa, shu miqdorgacha ko'tariladi.
drop table if exists pg_temp.mukofot;
create temp table mukofot as
  select u.id, u.bonus_xp as oldin,
         greatest(0, coalesce((select sum(a.xp) from km.awards a where a.user_id = u.id), 0)
           + coalesce((select sum(((d - 1) % 30 + 1) * 10) from generate_series(1, greatest(u.login_best, u.login_streak)) d), 0))::int as kamida
    from km.users u where u.role = 'student';
update km.users u set bonus_xp = m.kamida from mukofot m where m.id = u.id and u.bonus_xp < m.kamida;

commit;

notify pgrst, 'reload schema';

-- Hisobot. Shu jadvalni to'liq rasmga oling.
with st as (select * from km.users where role = 'student'),
     lg as (select user_id, coalesce(sum(qty) filter (where kind = 'buy'), 0) buy, coalesce(sum(qty) filter (where kind = 'take'), 0) take from km.life_log group by 1),
     j as (select s.*, coalesce(l.buy, 0) buy, coalesce(l.take, 0) take, s.login_best / 30 as gift,
                  greatest(0, coalesce(l.buy, 0) + s.login_best / 30 - coalesce(l.take, 0) - s.lives) as used from st s left join lg l on l.user_id = s.id)
select * from (values
  (1,  'O''quvchilar soni',                                   (select count(*) from st)),
  (2,  'Oxirgi 14 kunda ochilgan hisoblar',                   (select count(*) from st where created_at > now() - interval '14 days')),
  (3,  'Oxirgi 7 kunda kirganlar',                            (select count(*) from st where last_seen > now() - interval '7 days')),
  (4,  'v20 avval o''rnatilganmi (1 = ha)',                   (select v20_bor::int::bigint from holat)),
  (5,  'Darsi yoki bali tiklangan o''quvchilar',              (select count(*) from tiklash)),
  (6,  'Tiklangan darslar',                                   (select coalesce(sum(darslar_endi - darslar_oldin), 0) from tiklash)),
  (7,  'Tiklangan XP',                                        (select coalesce(sum(xp_endi - xp_oldin), 0) from tiklash)),
  (8,  'Mukofot XP tiklangan o''quvchilar',                   (select count(*) from mukofot where oldin < kamida)),
  (9,  'Tiklangan mukofot XP',                                (select coalesce(sum(kamida - oldin), 0) from mukofot where oldin < kamida)),
  (10, 'Hozir ham umumiy bali 0 bo''lganlar',                 (select count(*) from st where xp + bonus_xp <= 0)),
  (11, 'Shulardan kirganlari',                                (select count(*) from st where xp + bonus_xp <= 0 and last_seen is not null)),
  (12, 'Joni bor o''quvchilar',                               (select count(*) from st where lives > 0)),
  (13, 'Sotib olingan jonlar (jami)',                         (select coalesce(sum(buy), 0) from j)),
  (14, 'Admin olib qo''ygan jonlar (jami)',                   (select coalesce(sum(take), 0) from j)),
  (15, 'O''tkazilgan kunlarga ishlatilgan jonlar (taxminan)', (select coalesce(sum(used), 0) from j)),
  (16, 'Shunday joni ketgan o''quvchilar (taxminan)',         (select count(*) from j where used > 0))
) as t(n, korsatkich, soni) order by n;
