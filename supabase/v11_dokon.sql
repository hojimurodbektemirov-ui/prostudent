-- ---------------------------------------------------------------------
-- v11: XP do'koni va jonlar boshqaruvi
-- 4000 XP = 1 jon. O'quvchida bir vaqtda ko'pi bilan 15 ta jon bo'ladi (do'kon va kunlik mukofot uchun bir xil).
-- XP o'chirilmaydi: sarflangani xp_spent da. Do'kon balansi = xp + bonus_xp − xp_spent, daraja va reyting o'zgarmaydi.
-- Har bir xarid va admin olgan jon km.life_log da: kim, qachon, nechta, nima sababdan.
-- Admin (yoki o'qituvchi, o'z guruhidagi o'quvchiga) jonni izoh bilan oladi; o'quvchi keyingi kirishida xabar ko'radi.
-- Bu blok schema.sql ichida ham bor. Faqat shu yangilanish uchun bu faylni SQL Editor da Run qiling.
-- ---------------------------------------------------------------------
alter table km.users add column if not exists xp_spent int not null default 0;

create table if not exists km.life_log (
  id bigint generated always as identity primary key,
  user_id uuid not null references km.users(id) on delete cascade,
  kind text not null check (kind in ('buy', 'take')),
  qty int not null check (qty between 1 and 15),
  cost int not null default 0 check (cost >= 0),
  note text check (note is null or length(note) <= 300),
  by_id uuid references km.users(id) on delete set null,
  seen boolean not null default true,
  at timestamptz not null default now()
);
create index if not exists life_log_user_at on km.life_log(user_id, at desc);
create index if not exists life_log_unseen on km.life_log(user_id) where not seen;
alter table km.life_log enable row level security;
revoke all on km.life_log from public;

-- Jonlar tarixi (o'quvchi va admin uchun bir xil ko'rinish)
create or replace function km.life_hist(p_user uuid, p_limit int) returns jsonb
language sql stable set search_path = km, public as $$
  select coalesce(jsonb_agg(jsonb_build_object('id', l.id, 'kind', l.kind, 'qty', l.qty, 'cost', l.cost, 'note', l.note,
           'by', (select b.full_name from km.users b where b.id = l.by_id), 'at', l.at) order by l.at desc), '[]')
    from (select * from km.life_log where user_id = p_user order by at desc limit p_limit) l
$$;

create or replace function km.shop_json(v km.users) returns jsonb
language sql stable set search_path = km, public as $$
  select jsonb_build_object(
    'xp_total', v.xp + v.bonus_xp,
    'xp_spent', v.xp_spent,
    'balance', greatest(0, v.xp + v.bonus_xp - v.xp_spent),
    'lives', v.lives, 'max_lives', 15, 'life_price', 4000,
    'history', km.life_hist(v.id, 10))
$$;
revoke all on function km.life_hist(uuid, int) from public;
revoke all on function km.shop_json(km.users) from public;

create or replace function public.km_shop_state(p_token text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token);
begin
  return km.shop_json(v);
end $$;

-- Xarid: qator qulflanadi, shuning uchun bir vaqtda ikki so'rov XP ni ikki marta sarflay olmaydi
create or replace function public.km_shop_buy(p_token text, p_item text, p_qty int) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token); price constant int := 4000; cap constant int := 15; cost int; bal int;
begin
  if v.role <> 'student' then perform km.fail('Do''kon faqat o''quvchilar uchun'); end if;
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

-- Admin: o'quvchining jonlari va to'liq tarixi
create or replace function public.km_admin_lives(p_token text, p_user uuid) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin'); u km.users;
begin
  perform km.chk_student(v, p_user);
  select * into u from km.users where id = p_user and role = 'student';
  if not found then perform km.fail('O''quvchi topilmadi'); end if;
  return jsonb_build_object('lives', u.lives, 'max_lives', 15, 'xp_spent', u.xp_spent,
    'balance', greatest(0, u.xp + u.bonus_xp - u.xp_spent), 'history', km.life_hist(u.id, 50));
end $$;

-- Admin: jonni izoh bilan olish. XP qaytarilmaydi. O'quvchi keyingi kirishida sababni ko'radi.
create or replace function public.km_admin_remove_lives(p_token text, p_user uuid, p_qty int, p_note text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin'); u km.users; n text := trim(coalesce(p_note, ''));
begin
  perform km.chk_student(v, p_user);
  if length(n) < 3 then perform km.fail('Sababni yozing (kamida 3 ta harf)'); end if;
  if length(n) > 300 then perform km.fail('Sabab 300 belgidan oshmasin'); end if;
  if p_qty is null or p_qty < 1 or p_qty > 15 then perform km.fail('Miqdor 1 dan 15 gacha bo''lsin'); end if;
  select * into u from km.users where id = p_user and role = 'student' for update;
  if not found then perform km.fail('O''quvchi topilmadi'); end if;
  if u.lives < p_qty then perform km.fail(format('O''quvchida faqat %s ta jon bor', u.lives)); end if;
  update km.users set lives = lives - p_qty where id = u.id returning * into u;
  insert into km.life_log(user_id, kind, qty, note, by_id, seen) values (u.id, 'take', p_qty, n, v.id, false);
  return jsonb_build_object('lives', u.lives, 'max_lives', 15, 'xp_spent', u.xp_spent,
    'balance', greatest(0, u.xp + u.bonus_xp - u.xp_spent), 'history', km.life_hist(u.id, 50));
end $$;

-- O'quvchi: hali ko'rilmagan "jon olindi" xabarlari
create or replace function public.km_life_notices(p_token text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token);
begin
  return coalesce((select jsonb_agg(jsonb_build_object('id', l.id, 'qty', l.qty, 'note', l.note,
            'by', (select b.full_name from km.users b where b.id = l.by_id), 'at', l.at) order by l.at)
     from km.life_log l where l.user_id = v.id and l.kind = 'take' and not l.seen), '[]');
end $$;

-- O'quvchi "Tushundim" bosdi: faqat o'z xabarlari ko'rildi deb belgilanadi
create or replace function public.km_life_notices_seen(p_token text, p_ids bigint[]) returns void
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token);
begin
  update km.life_log set seen = true where user_id = v.id and id = any(coalesce(p_ids, '{}')) and not seen;
end $$;

-- Kunlik mukofot: jonlar chegarasi 9 dan 15 ga (do'kon bilan bir xil)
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
         lives = least(15, lives - used + case when got_life then 1 else 0 end), bonus_xp = bonus_xp + gain
   where id = v.id returning * into v;
  return jsonb_build_object('claimed', true, 'day', cday, 'streak', st, 'xp', gain, 'lives', v.lives,
    'life', got_life, 'used', used, 'best', v.login_best, 'reset', gap is not null and gap > 1 and used = 0 and v.login_streak = 1,
    'bonus_xp', v.bonus_xp);
end $$;

-- Zaxiradan tiklash: xp_spent va lives ham tiklanadi; eski zaxiralarda yo'q ustunlarga 0 beriladi
create or replace function public.km_admin_restore(p_token text, p_data jsonb) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'owner');
begin
  if p_data->>'format' <> 'zis-prostudent' then perform km.fail('Bu ZIS ProStudent zaxira fayli emas'); end if;
  if not exists (select 1 from jsonb_array_elements(p_data->'users') u where u->>'role' = 'admin') then perform km.fail('Zaxirada admin yo''q'); end if;
  delete from km.game_answers; delete from km.game_players; delete from km.games;
  delete from km.attendance; delete from km.certs; delete from km.awards; delete from km.submissions; delete from km.assignments;
  delete from km.quizzes; delete from km.materials; delete from km.members;
  delete from km.sessions where token <> p_token;
  delete from km.users where id <> v.id;
  delete from km.files where path is null or id not in (select (x->>'id')::uuid from jsonb_array_elements(p_data->'files') x);
  delete from km.classes;
  insert into km.classes select * from jsonb_populate_recordset(null::km.classes, p_data->'classes');
  delete from km.users where id = v.id and not exists (select 1 from jsonb_array_elements(p_data->'users') u where (u->>'id')::uuid = v.id);
  -- Eski zaxiralarda keyin qo'shilgan ustunlar bo'lmaydi: ularga standart qiymat beramiz (aks holda NOT NULL xatosi)
  insert into km.users select * from jsonb_populate_recordset(null::km.users,
      (select coalesce(jsonb_agg(jsonb_build_object('bonus_xp', 0, 'lives', 0, 'xp_spent', 0, 'login_streak', 0, 'login_best', 0) || u), '[]')
         from jsonb_array_elements(p_data->'users') u)) on conflict (id) do update set
    role = excluded.role, login = excluded.login, pass_hash = excluded.pass_hash, full_name = excluded.full_name, class_id = excluded.class_id, photo = excluded.photo,
    photo_kind = excluded.photo_kind, stickers = excluded.stickers, progress = excluded.progress, xp = excluded.xp, bonus_xp = excluded.bonus_xp,
    lessons_done = excluded.lessons_done, parent_code = excluded.parent_code, lives = excluded.lives, xp_spent = excluded.xp_spent;
  insert into km.members select * from jsonb_populate_recordset(null::km.members, p_data->'members') on conflict do nothing;
  insert into km.files select * from jsonb_populate_recordset(null::km.files, p_data->'files') on conflict (id) do nothing;
  insert into km.materials select * from jsonb_populate_recordset(null::km.materials, p_data->'materials');
  update km.materials set file_id = null where file_id is not null and file_id not in (select id from km.files);
  insert into km.quizzes select * from jsonb_populate_recordset(null::km.quizzes, p_data->'quizzes');
  insert into km.assignments select * from jsonb_populate_recordset(null::km.assignments, p_data->'assignments');
  insert into km.submissions select * from jsonb_populate_recordset(null::km.submissions, p_data->'submissions');
  update km.submissions set file_id = null where file_id is not null and file_id not in (select id from km.files);
  insert into km.awards select * from jsonb_populate_recordset(null::km.awards, p_data->'awards');
  insert into km.attendance select * from jsonb_populate_recordset(null::km.attendance, coalesce(p_data->'attendance', '[]'));
  insert into km.certs select * from jsonb_populate_recordset(null::km.certs, coalesce(p_data->'certs', '[]'));
  insert into km.settings select * from jsonb_populate_recordset(null::km.settings, coalesce(p_data->'settings', '[]')) on conflict (key) do update set value = excluded.value;
  return jsonb_build_object('users', (select count(*) from km.users), 'classes', (select count(*) from km.classes));
end $$;

do $$
declare f record; r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      for f in select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
               where n.nspname = 'public' and p.proname in ('km_shop_state', 'km_shop_buy', 'km_admin_lives', 'km_admin_remove_lives', 'km_life_notices', 'km_life_notices_seen', 'km_daily_claim', 'km_admin_restore') loop
        execute format('grant execute on function %s to %I', f.sig, r);
      end loop;
    end if;
  end loop;
end $$;

notify pgrst, 'reload schema';
