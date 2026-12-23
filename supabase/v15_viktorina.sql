-- ---------------------------------------------------------------------
-- v15: jonli viktorina 2.0
-- Sozlamalar (aralashtirish, cheksiz vaqt, savollar soni), kirishni qulflash, o'yinchini chiqarish,
-- emoji-avatar, ketma-ket to'g'ri javob bonusi, yordamlar (50/50, x2, qalqon), jamoalar, yakuniy hisobot.
-- Bu blok schema.sql ichida ham bor. Supabase → SQL Editor → shu faylni joylashtiring → Run.
-- Qayta ishga tushirish xavfsiz: o'quvchilar, viktorinalar va natijalar o'chmaydi.
-- ---------------------------------------------------------------------
alter table km.games add column if not exists settings jsonb not null default '{}';
alter table km.games add column if not exists locked boolean not null default false;
alter table km.games add column if not exists banned uuid[] not null default '{}';
alter table km.game_players add column if not exists avatar text;
alter table km.game_players add column if not exists team int;
alter table km.game_players add column if not exists streak int not null default 0;
alter table km.game_players add column if not exists best_streak int not null default 0;
alter table km.game_players add column if not exists powers jsonb not null default '{}';

-- Savollarni va/yoki javoblarni aralashtirish, kerak bo'lsa birinchi p_limit tasini olish
create or replace function km.mix_quiz(p_q jsonb, p_sq boolean, p_sa boolean, p_limit int) returns jsonb
language plpgsql volatile set search_path = km, public as $$
declare e jsonb; res jsonb := '[]'; ord int[];
begin
  for e in select x.v from jsonb_array_elements(p_q) with ordinality x(v, n)
            order by case when p_sq then random() else 0 end, x.n
            limit case when coalesce(p_limit, 0) > 0 then p_limit end loop
    if p_sa then
      select array_agg(i order by random()) into ord from generate_series(0, jsonb_array_length(e->'o') - 1) i;
      e := e || jsonb_build_object(
        'o', (select jsonb_agg(e->'o'->x.i order by x.n) from unnest(ord) with ordinality x(i, n)),
        'a', array_position(ord, (e->>'a')::int) - 1);
    end if;
    res := res || jsonb_build_array(e);
  end loop;
  return res;
end $$;

-- Eng kichik jamoa (teng bo'lsa, raqami kichigi)
create or replace function km.next_team(p_game uuid, p_n int) returns int
language sql stable set search_path = km, public as $$
  select t from generate_series(0, p_n - 1) t
   order by (select count(*) from km.game_players p where p.game_id = p_game and p.team = t), t limit 1
$$;

-- Boshlovchi sozlamalari. Qulf va reaksiyalar istalgan payt, qolganlari faqat o'yin boshlanguncha o'zgaradi.
create or replace function public.km_game_set(p_token text, p_game uuid, p_opts jsonb) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token); g km.games; s jsonb; k text; n int; r record;
begin
  select * into g from km.games where id = p_game and host_id = v.id for update;
  if not found then perform km.fail('Faqat o''yinni boshlagan odam boshqara oladi'); end if;
  s := g.settings;
  if jsonb_typeof(p_opts->'lock') = 'boolean' then g.locked := (p_opts->>'lock')::boolean; end if;
  if jsonb_typeof(p_opts->'reactions') = 'boolean' then s := s || jsonb_build_object('reactions', p_opts->'reactions'); end if;
  if g.state = 'lobby' then
    foreach k in array array['shuffle_q', 'shuffle_a', 'unlimited', 'powers'] loop
      if jsonb_typeof(p_opts->k) = 'boolean' then s := s || jsonb_build_object(k, p_opts->k); end if;
    end loop;
    if jsonb_typeof(p_opts->'limit') = 'number' and (p_opts->>'limit') in ('0', '5', '10', '15', '20') then s := s || jsonb_build_object('limit', p_opts->'limit'); end if;
    if jsonb_typeof(p_opts->'teams') = 'number' and (p_opts->>'teams') in ('0', '2', '3', '4') and p_opts->'teams' is distinct from s->'teams' then
      s := s || jsonb_build_object('teams', p_opts->'teams');
      n := (p_opts->>'teams')::int;
      update km.game_players set team = null where game_id = g.id;
      if n > 0 then
        for r in select user_id from km.game_players where game_id = g.id order by random() loop
          update km.game_players set team = km.next_team(g.id, n) where game_id = g.id and user_id = r.user_id;
        end loop;
      end if;
    end if;
  end if;
  update km.games set settings = s, locked = g.locked where id = g.id;
  return s || jsonb_build_object('lock', g.locked);
end $$;

-- O'yinchini chiqarish: shu o'yinga qayta kira olmaydi
create or replace function public.km_game_kick(p_token text, p_game uuid, p_user uuid) returns void
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token);
begin
  update km.games set banned = array_append(banned, p_user) where id = p_game and host_id = v.id and not (p_user = any(banned));
  if not found then return; end if;
  delete from km.game_answers where game_id = p_game and user_id = p_user;
  delete from km.game_players where game_id = p_game and user_id = p_user;
end $$;

create or replace function public.km_game_avatar(p_token text, p_game uuid, p_avatar text) returns void
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token);
begin
  if length(coalesce(p_avatar, '')) not between 1 and 8 or p_avatar ~ '[[:alnum:][:space:]<>&"'']' then perform km.fail('Avatar noto''g''ri'); end if;
  update km.game_players set avatar = p_avatar where game_id = p_game and user_id = v.id;
end $$;

-- Yordam: half (ikkita xato javobni olib tashlaydi), x2 (ball ikki barobar), shield (xato qilsa ham ketma-ketlik saqlanadi).
-- Har biri bir o'yinda bir marta, javob berishdan oldin.
create or replace function public.km_game_power(p_token text, p_game uuid, p_q int, p_power text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token); g km.games; me km.game_players; cq jsonb; hide jsonb;
begin
  select * into g from km.games where id = p_game;
  if not found then perform km.fail('O''yin topilmadi'); end if;
  select * into me from km.game_players where game_id = g.id and user_id = v.id for update;
  if not found then perform km.fail('Siz bu o''yinga ulanmagansiz'); end if;
  if not coalesce((g.settings->>'powers')::boolean, false) or p_power not in ('half', 'x2', 'shield') then perform km.fail('Bu yordam o''chirilgan'); end if;
  if g.state <> 'question' or g.q_index <> p_q or exists (select 1 from km.game_answers where game_id = g.id and user_id = v.id and q_index = g.q_index) then
    perform km.fail('Yordamni javob berishdan oldin ishlating'); end if;
  if me.powers ? p_power then return me.powers; end if;
  cq := g.questions->g.q_index;
  if p_power = 'half' then
    if jsonb_array_length(cq->'o') < 3 then perform km.fail('Bu savolda javoblar kam, 50/50 ishlamaydi'); end if;
    select jsonb_agg(i) into hide from (select i from generate_series(0, jsonb_array_length(cq->'o') - 1) i
       where i <> (cq->>'a')::int order by random() limit jsonb_array_length(cq->'o') - 2) x;
  end if;
  me.powers := me.powers || jsonb_build_object(p_power, jsonb_strip_nulls(jsonb_build_object('q', g.q_index, 'hide', hide)));
  update km.game_players set powers = me.powers where game_id = g.id and user_id = v.id;
  return me.powers;
end $$;

create or replace function public.km_game_join(p_token text, p_pin text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token); g km.games; tn int;
begin
  select * into g from km.games where pin = regexp_replace(coalesce(p_pin, ''), '\D', '', 'g') and ended_at is null;
  if not found then perform km.fail('Bunday PIN bilan o''yin topilmadi. Raqamlarni tekshiring.'); end if;
  if g.host_id <> v.id then
    if g.state = 'end' then perform km.fail('O''yin tugagan'); end if;
    if v.id = any(g.banned) then perform km.fail('Boshlovchi sizni bu o''yindan chiqargan'); end if;
    if not exists (select 1 from km.game_players where game_id = g.id and user_id = v.id) then
      if g.locked then perform km.fail('O''yin qulflangan: yangi o''yinchi qabul qilinmaydi. Boshlovchiga ayting.'); end if;
      tn := coalesce((g.settings->>'teams')::int, 0);
      insert into km.game_players(game_id, user_id, team) values (g.id, v.id, case when tn > 0 then km.next_team(g.id, tn) end) on conflict do nothing;
    end if;
  end if;
  return jsonb_build_object('id', g.id, 'title', g.title, 'host', g.host_id = v.id);
end $$;

create or replace function public.km_game_state(p_token text, p_game uuid) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token); g km.games; host boolean; cq jsonb; t int; el int; res jsonb; me km.game_players; rk int; la km.game_answers; n int; unl boolean; tn int;
begin
  select * into g from km.games where id = p_game;
  if not found then perform km.fail('O''yin topilmadi'); end if;
  host := g.host_id = v.id;
  if not host then
    select * into me from km.game_players where game_id = g.id and user_id = v.id;
    if not found then perform km.fail(case when v.id = any(g.banned) then 'Boshlovchi sizni bu o''yindan chiqardi' else 'Siz bu o''yinga ulanmagansiz' end); end if;
  end if;
  n := jsonb_array_length(g.questions);
  if g.state = 'lobby' and coalesce((g.settings->>'limit')::int, 0) > 0 then n := least(n, (g.settings->>'limit')::int); end if;
  unl := coalesce((g.settings->>'unlimited')::boolean, false);
  tn := coalesce((g.settings->>'teams')::int, 0);
  cq := case when g.q_index >= 0 then g.questions->g.q_index end;
  t := coalesce((cq->>'t')::int, 20);
  -- el < 0: savol ko'rsatilmoqda, javob vaqti hali boshlanmagan
  if g.state = 'question' then el := (extract(epoch from clock_timestamp() - g.q_started_at) * 1000)::int; end if;
  res := jsonb_build_object('v', 15, 'state', g.state, 'q_index', g.q_index, 'total', n, 'title', g.title, 'host', host,
           'settings', g.settings || jsonb_build_object('lock', g.locked),
           'players', (select count(*) from km.game_players where game_id = g.id),
           'lead_ms', greatest(0, -el), 'remaining_ms', case when not unl then greatest(0, t * 1000 - greatest(el, 0)) end, 'time', t);
  if host then res := res || jsonb_build_object('pin', g.pin,
       'list', coalesce((select jsonb_agg(jsonb_build_object('id', u.id, 'name', u.full_name, 'av', p.avatar, 'team', p.team) order by p.joined_at)
                           from km.game_players p join km.users u on u.id = p.user_id where p.game_id = g.id), '[]'),
       'answered', (select count(*) from km.game_answers a where a.game_id = g.id and a.q_index = g.q_index)); end if;
  if g.state in ('question', 'reveal') then res := res || jsonb_build_object('question', jsonb_build_object('q', cq->'q', 'o', cq->'o', 't', t)); end if;
  if g.state in ('reveal', 'end') then
    res := res || jsonb_build_object(
      'answer', case when g.state = 'reveal' then (cq->>'a')::int end,
      'counts', case when g.state = 'reveal' then (select jsonb_agg((select count(*) from km.game_answers a where a.game_id = g.id and a.q_index = g.q_index and a.choice = i) order by i) from generate_series(0, jsonb_array_length(cq->'o') - 1) i) end,
      'top', coalesce((select jsonb_agg(jsonb_build_object('id', x.user_id, 'name', x.full_name, 'av', x.avatar, 'team', x.team, 'score', x.score, 'streak', x.streak) order by x.score desc, x.joined_at)
                        from (select u.full_name, p.* from km.game_players p join km.users u on u.id = p.user_id where p.game_id = g.id order by p.score desc, p.joined_at limit 10) x), '[]'),
      'teams', case when tn > 0 then (select jsonb_agg(jsonb_build_object('team', i, 'n', c.n, 'score', c.s) order by c.s desc, i)
                        from generate_series(0, tn - 1) i cross join lateral (select count(*) n, coalesce(round(avg(p.score)), 0)::int s from km.game_players p where p.game_id = g.id and p.team = i) c where c.n > 0) end);
  end if;
  if not host then
    select * into la from km.game_answers where game_id = g.id and user_id = v.id and q_index = g.q_index;
    -- Natija e'lon qilinguncha ball va ketma-ketlik oshib, javob to'g'riligini bildirib qo'ymasin
    if g.state = 'question' and la.choice is not null then me.score := me.score - la.points; end if;
    if g.state <> 'question' then
      select count(*) + 1 into rk from km.game_players where game_id = g.id and (score > me.score or (score = me.score and joined_at < me.joined_at));
    end if;
    res := res || jsonb_build_object('me', jsonb_build_object('score', me.score, 'rank', rk, 'answered', la.choice is not null, 'av', me.avatar, 'team', me.team, 'powers', me.powers,
             'streak', case when g.state <> 'question' or la.choice is null then me.streak end, 'best', case when g.state = 'end' then me.best_streak end,
             'choice', case when g.state <> 'question' then la.choice end, 'correct', case when g.state <> 'question' then la.correct end,
             'points', case when g.state <> 'question' then la.points end,
             'ahead', case when g.state = 'reveal' and rk > 1 then (select jsonb_build_object('name', u.full_name, 'gap', p.score - me.score)
                        from km.game_players p join km.users u on u.id = p.user_id where p.game_id = g.id and (p.score > me.score or (p.score = me.score and p.joined_at < me.joined_at)) order by p.score, p.joined_at desc limit 1) end));
  end if;
  return res;
end $$;

-- Ball: 500–1000 tezlikka qarab (cheksiz vaqtda doim 1000), ketma-ket to'g'ri javobga +100…+500, x2 yordami ikki barobar
create or replace function public.km_game_answer(p_token text, p_game uuid, p_q int, p_choice int) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token); g km.games; me km.game_players; cq jsonb; t int; ms int; ok boolean; pts int := 0; unl boolean; st int;
begin
  select * into g from km.games where id = p_game;
  if not found then perform km.fail('O''yin topilmadi'); end if;
  select * into me from km.game_players where game_id = g.id and user_id = v.id for update;
  if not found then perform km.fail('Siz bu o''yinga ulanmagansiz'); end if;
  if g.state <> 'question' or g.q_index <> p_q then perform km.fail('Bu savolga javob vaqti tugagan'); end if;
  cq := g.questions->g.q_index; t := coalesce((cq->>'t')::int, 20); unl := coalesce((g.settings->>'unlimited')::boolean, false);
  ms := (extract(epoch from now() - g.q_started_at) * 1000)::int;
  if ms < -400 then perform km.fail('Savolni o''qib oling, javob vaqti hali boshlanmadi'); end if;
  ms := greatest(ms, 0);
  if not unl and ms > t * 1000 + 1500 then perform km.fail('Vaqt tugadi'); end if;
  if p_choice is null or p_choice not between 0 and jsonb_array_length(cq->'o') - 1 then perform km.fail('Noto''g''ri javob varianti'); end if;
  ok := p_choice = (cq->>'a')::int;
  st := case when ok then me.streak + 1 when (me.powers->'shield'->>'q')::int = g.q_index then me.streak else 0 end;
  if ok then
    pts := case when unl then 1000 else greatest(500, round(1000 * (1 - least(ms, t * 1000)::numeric / (t * 1000) / 2)))::int end + least(st - 1, 5) * 100;
    if (me.powers->'x2'->>'q')::int = g.q_index then pts := pts * 2; end if;
  end if;
  insert into km.game_answers(game_id, user_id, q_index, choice, ms, correct, points) values (g.id, v.id, g.q_index, p_choice, ms, ok, pts)
  on conflict do nothing;
  if found then update km.game_players set score = score + pts, streak = st, best_streak = greatest(best_streak, st) where game_id = g.id and user_id = v.id; end if;
  return jsonb_build_object('accepted', true);
end $$;

create or replace function public.km_game_next(p_token text, p_game uuid, p_from text default null, p_q int default null) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token); g km.games;
begin
  select * into g from km.games where id = p_game and host_id = v.id for update;
  if not found then perform km.fail('Faqat o''yinni boshlagan odam boshqara oladi'); end if;
  -- Takroriy buyruq: boshlovchi ko'rgan bosqich allaqachon o'tgan bo'lsa, hech narsa o'zgarmaydi
  if p_from is not null and (g.state <> p_from or g.q_index <> coalesce(p_q, g.q_index)) then return jsonb_build_object('ok', true, 'skipped', true); end if;
  if g.state = 'lobby' then
    g.questions := km.mix_quiz(g.questions, coalesce((g.settings->>'shuffle_q')::boolean, false), coalesce((g.settings->>'shuffle_a')::boolean, false), (g.settings->>'limit')::int);
  end if;
  if g.state = 'lobby' or (g.state = 'reveal' and g.q_index + 1 < jsonb_array_length(g.questions)) then
    -- Avval 4 soniya faqat savol ko'rinadi, keyin javob vaqti boshlanadi
    update km.games set state = 'question', questions = g.questions, q_index = q_index + 1, q_started_at = now() + interval '4 seconds' where id = g.id;
  elsif g.state = 'question' then
    -- Javob bermaganlarning ketma-ketligi uziladi (qalqon ishlatganlarniki saqlanadi)
    update km.game_players p set streak = 0 where p.game_id = g.id and p.streak > 0 and (p.powers->'shield'->>'q')::int is distinct from g.q_index
       and not exists (select 1 from km.game_answers a where a.game_id = g.id and a.user_id = p.user_id and a.q_index = g.q_index);
    update km.games set state = 'reveal' where id = g.id;
  elsif g.state = 'reveal' then
    update km.games set state = 'end', ended_at = now() where id = g.id;
  end if;
  return jsonb_build_object('ok', true);
end $$;

-- Yakuniy hisobot: boshlovchiga butun sinf bo'yicha, o'yinchiga faqat o'z javoblari
create or replace function public.km_game_report(p_token text, p_game uuid) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token); g km.games;
begin
  select * into g from km.games where id = p_game;
  if not found then perform km.fail('O''yin topilmadi'); end if;
  if g.state <> 'end' then perform km.fail('Hisobot o''yin tugagach ochiladi'); end if;
  if g.host_id = v.id then
    return jsonb_build_object('title', g.title,
      'questions', coalesce((select jsonb_agg(x.q || jsonb_build_object('ok', s.ok, 'n', s.n, 'ms', s.ms) order by x.i)
          from jsonb_array_elements(g.questions) with ordinality x(q, i)
          cross join lateral (select count(*) filter (where a.correct) ok, count(*) n, coalesce(avg(a.ms), 0)::int ms from km.game_answers a where a.game_id = g.id and a.q_index = x.i - 1) s
         where x.i - 1 <= g.q_index), '[]'),
      'players', coalesce((select jsonb_agg(jsonb_build_object('name', u.full_name, 'score', p.score, 'best', p.best_streak, 'team', p.team,
             'ok', (select count(*) from km.game_answers a where a.game_id = g.id and a.user_id = p.user_id and a.correct),
             'n', (select count(*) from km.game_answers a where a.game_id = g.id and a.user_id = p.user_id)) order by p.score desc, p.joined_at)
          from km.game_players p join km.users u on u.id = p.user_id where p.game_id = g.id), '[]'));
  end if;
  if not exists (select 1 from km.game_players where game_id = g.id and user_id = v.id) then perform km.fail('Siz bu o''yinga ulanmagansiz'); end if;
  return jsonb_build_object('title', g.title, 'mine', coalesce((select jsonb_agg(jsonb_build_object('q', x.q->'q', 'o', x.q->'o', 'a', x.q->'a', 'choice', a.choice, 'correct', coalesce(a.correct, false)) order by x.i)
      from jsonb_array_elements(g.questions) with ordinality x(q, i) left join km.game_answers a on a.game_id = g.id and a.user_id = v.id and a.q_index = x.i - 1
     where x.i - 1 <= g.q_index), '[]'));
end $$;

revoke all on all functions in schema km from public;

-- Sayt (anon / authenticated) yangi funksiyalarni chaqira olsin
do $$
declare f record; r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('grant usage on schema public to %I', r);
      for f in select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
               where n.nspname = 'public' and p.proname like 'km\_%' loop
        execute format('grant execute on function %s to %I', f.sig, r);
      end loop;
    end if;
  end loop;
end $$;

-- API (PostgREST) yangi funksiyalarni darhol ko'rsin
notify pgrst, 'reload schema';

-- Tekshiruv: natija "true" bo'lishi kerak
select to_regprocedure('public.km_game_set(text, uuid, jsonb)') is not null as tayyor;
