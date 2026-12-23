-- ---------------------------------------------------------------------
-- v16: jonli viktorina tuzatishlari va yangi savol turlari
-- Tuzatildi: eski sahifadan kelgan javob rad etilmaydi; boshlovchi oynasi uxlab qolsa ham savol o'z vaqtida yopiladi.
-- Qo'shildi: yig'ma qahramon, rasmli savol, bir nechta to'g'ri javob, ikki barobar ballik savol.
-- Avval v15_viktorina.sql o'rnatilgan bo'lishi kerak. Bu blok schema.sql ichida ham bor.
-- Supabase → SQL Editor → shu faylni joylashtiring → Run. Qayta ishga tushirish xavfsiz.
-- ---------------------------------------------------------------------
create or replace function km.right_mask(q jsonb) returns int
language sql immutable as $$ select coalesce((q->>'m')::int, 1 << (q->>'a')::int) $$;

create or replace function km.check_quiz(p_q jsonb) returns void
language plpgsql set search_path = km, public as $$
declare e jsonb; n int; imgs int := 0;
begin
  if jsonb_typeof(p_q) <> 'array' or jsonb_array_length(p_q) not between 1 and 40 then perform km.fail('Viktorinada 1 tadan 40 tagacha savol bo''lsin'); end if;
  for e in select * from jsonb_array_elements(p_q) loop
    if length(trim(coalesce(e->>'q', ''))) not between 1 and 300 then perform km.fail('Har bir savol matni 1–300 belgi bo''lsin'); end if;
    if jsonb_typeof(e->'o') <> 'array' or jsonb_array_length(e->'o') not between 2 and 4 then perform km.fail('Har savolda 2–4 ta javob bo''lsin'); end if;
    n := jsonb_array_length(e->'o');
    if exists (select 1 from jsonb_array_elements_text(e->'o') x where length(trim(x)) not between 1 and 120) then perform km.fail('Javob variantlari bo''sh bo''lmasin (120 belgigacha)'); end if;
    if coalesce((e->>'a')::int, -1) not between 0 and n - 1 then perform km.fail('Har savolda to''g''ri javobni belgilang'); end if;
    -- m: bir nechta to'g'ri javob (bit niqobi), x: ball koeffitsienti, img: rasm (kichraytirilgan)
    if e ? 'm' and (jsonb_typeof(e->'m') <> 'number' or (e->>'m')::int not between 1 and (1 << n) - 1 or ((e->>'m')::int >> (e->>'a')::int) & 1 = 0) then perform km.fail('To''g''ri javoblarni qayta belgilang'); end if;
    if e ? 'x' and coalesce(e->>'x', '') not in ('0', '1', '2') then perform km.fail('Ball turi noto''g''ri'); end if;
    if e ? 'img' then
      imgs := imgs + 1;
      if coalesce(e->>'img', '') !~ '^data:image/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$' or length(e->>'img') > 90000 then perform km.fail('Rasm noto''g''ri yoki juda katta'); end if;
    end if;
    if coalesce((e->>'t')::int, 20) not in (5, 10, 20, 30, 60, 90) then perform km.fail('Vaqt 5, 10, 20, 30, 60 yoki 90 soniya bo''lsin'); end if;
  end loop;
  if imgs > 15 then perform km.fail('Bitta viktorinada ko''pi bilan 15 ta rasm bo''lsin'); end if;
end $$;

create or replace function km.mix_quiz(p_q jsonb, p_sq boolean, p_sa boolean, p_limit int) returns jsonb
language plpgsql volatile set search_path = km, public as $$
declare e jsonb; res jsonb := '[]'; ord int[];
begin
  for e in select x.v from jsonb_array_elements(p_q) with ordinality x(v, n)
            order by case when p_sq then random() else 0 end, x.n
            limit case when coalesce(p_limit, 0) > 0 then p_limit end loop
    if p_sa and jsonb_array_length(e->'o') > 2 then
      select array_agg(i order by random()) into ord from generate_series(0, jsonb_array_length(e->'o') - 1) i;
      e := e || jsonb_build_object(
        'o', (select jsonb_agg(e->'o'->x.i order by x.n) from unnest(ord) with ordinality x(i, n)),
        'a', array_position(ord, (e->>'a')::int) - 1)
        || case when e ? 'm' then jsonb_build_object('m', (select sum(1 << (x.n::int - 1)) from unnest(ord) with ordinality x(i, n) where ((e->>'m')::int >> x.i) & 1 = 1)) else '{}'::jsonb end;
    end if;
    res := res || jsonb_build_array(e);
  end loop;
  return res;
end $$;

-- Savolni yopish: javob bermaganlarning ketma-ketligi uziladi (qalqon ishlatganlarniki saqlanadi). Faqat bir marta bajariladi.
create or replace function km.close_question(p_game uuid, p_q int) returns void
language plpgsql set search_path = km, public as $$
begin
  update km.games set state = 'reveal' where id = p_game and state = 'question' and q_index = p_q;
  if not found then return; end if;
  update km.game_players p set streak = 0 where p.game_id = p_game and p.streak > 0 and (p.powers->'shield'->>'q')::int is distinct from p_q
     and not exists (select 1 from km.game_answers a where a.game_id = p_game and a.user_id = p.user_id and a.q_index = p_q);
end $$;

-- Ro'yxatda rasmlar yuborilmaydi (pic: true); tahrirlash uchun to'liq viktorina
create or replace function public.km_quiz_list(p_token text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token);
begin
  return coalesce((select jsonb_agg(jsonb_build_object('id', z.id, 'title', z.title, 'questions', (select jsonb_agg(case when q.v ? 'img' then (q.v - 'img') || '{"pic": true}' else q.v end order by q.n) from jsonb_array_elements(z.questions) with ordinality q(v, n)), 'mine', z.owner_id = v.id,
            'owner', u.full_name, 'updated_at', z.updated_at) order by z.updated_at desc)
     from km.quizzes z join km.users u on u.id = z.owner_id
    where z.owner_id = v.id or v.role = 'admin'), '[]');
end $$;

create or replace function public.km_quiz_get(p_token text, p_id uuid) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token); z km.quizzes;
begin
  select * into z from km.quizzes where id = p_id and (owner_id = v.id or v.role = 'admin');
  if not found then perform km.fail('Viktorina topilmadi'); end if;
  return jsonb_build_object('id', z.id, 'title', z.title, 'questions', z.questions);
end $$;

-- Savol rasmi alohida, bir marta olinadi: holat so'rovlari yengil qoladi
create or replace function public.km_game_image(p_token text, p_game uuid, p_q int) returns text
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token); g km.games;
begin
  select * into g from km.games where id = p_game;
  if not found or (g.host_id <> v.id and not exists (select 1 from km.game_players where game_id = g.id and user_id = v.id)) then perform km.fail('Siz bu o''yinga ulanmagansiz'); end if;
  if p_q > g.q_index then perform km.fail('Savol hali ochilmagan'); end if;
  return g.questions->p_q->>'img';
end $$;

create or replace function public.km_game_avatar(p_token text, p_game uuid, p_avatar text) returns void
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token);
begin
  if coalesce(p_avatar, '') !~ '^h[0-9a-z]{8}$' and (length(coalesce(p_avatar, '')) not between 1 and 8 or p_avatar ~ '[[:alnum:][:space:]<>&"'']') then perform km.fail('Avatar noto''g''ri'); end if;
  update km.game_players set avatar = p_avatar where game_id = p_game and user_id = v.id;
end $$;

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
    if jsonb_array_length(cq->'o') < 3 or jsonb_array_length(cq->'o') - bit_count(km.right_mask(cq)::bit(8)) < 2 then perform km.fail('Bu savolda javoblar kam, 50/50 ishlamaydi'); end if;
    select jsonb_agg(i) into hide from (select i from generate_series(0, jsonb_array_length(cq->'o') - 1) i
       where (km.right_mask(cq) >> i) & 1 = 0 order by random() limit case when cq ? 'm' then 1 else jsonb_array_length(cq->'o') - 2 end) x;
  end if;
  me.powers := me.powers || jsonb_build_object(p_power, jsonb_strip_nulls(jsonb_build_object('q', g.q_index, 'hide', hide)));
  update km.game_players set powers = me.powers where game_id = g.id and user_id = v.id;
  return me.powers;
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
  -- Boshlovchining oynasi yopilgan yoki uxlab qolgan bo'lsa ham savol o'z vaqtida yopiladi
  if g.state = 'question' and not coalesce((g.settings->>'unlimited')::boolean, false)
     and clock_timestamp() > g.q_started_at + make_interval(secs => coalesce((g.questions->g.q_index->>'t')::int, 20) + 2.5) then
    perform km.close_question(g.id, g.q_index);
    select * into g from km.games where id = p_game;
    if not host then select * into me from km.game_players where game_id = g.id and user_id = v.id; end if;
  end if;
  n := jsonb_array_length(g.questions);
  if g.state = 'lobby' and coalesce((g.settings->>'limit')::int, 0) > 0 then n := least(n, (g.settings->>'limit')::int); end if;
  unl := coalesce((g.settings->>'unlimited')::boolean, false);
  tn := coalesce((g.settings->>'teams')::int, 0);
  cq := case when g.q_index >= 0 then g.questions->g.q_index end;
  t := coalesce((cq->>'t')::int, 20);
  -- el < 0: savol ko'rsatilmoqda, javob vaqti hali boshlanmagan
  if g.state = 'question' then el := (extract(epoch from clock_timestamp() - g.q_started_at) * 1000)::int; end if;
  res := jsonb_build_object('v', 16, 'state', g.state, 'q_index', g.q_index, 'total', n, 'title', g.title, 'host', host,
           'settings', g.settings || jsonb_build_object('lock', g.locked),
           'players', (select count(*) from km.game_players where game_id = g.id),
           'lead_ms', greatest(0, -el), 'remaining_ms', case when not unl then greatest(0, t * 1000 - greatest(el, 0)) end, 'time', t);
  if host then res := res || jsonb_build_object('pin', g.pin,
       'list', coalesce((select jsonb_agg(jsonb_build_object('id', u.id, 'name', u.full_name, 'av', p.avatar, 'team', p.team) order by p.joined_at)
                           from km.game_players p join km.users u on u.id = p.user_id where p.game_id = g.id), '[]'),
       'answered', (select count(*) from km.game_answers a where a.game_id = g.id and a.q_index = g.q_index)); end if;
  if g.state in ('question', 'reveal') then res := res || jsonb_build_object('question', jsonb_build_object('q', cq->'q', 'o', cq->'o', 't', t, 'multi', cq ? 'm', 'x', coalesce((cq->>'x')::int, 1), 'pic', cq ? 'img')); end if;
  if g.state in ('reveal', 'end') then
    res := res || jsonb_build_object(
      'mask', case when g.state = 'reveal' then km.right_mask(cq) end,
      'answer', case when g.state = 'reveal' then (cq->>'a')::int end,
      'counts', case when g.state = 'reveal' then (select jsonb_agg((select count(*) from km.game_answers a where a.game_id = g.id and a.q_index = g.q_index and case when cq ? 'm' then (a.choice >> i) & 1 = 1 else a.choice = i end) order by i) from generate_series(0, jsonb_array_length(cq->'o') - 1) i) end,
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
  -- Yangilanmagan eski sahifa savolni erta ochadi: bunday javob rad etilmaydi, 0 soniyada berilgan deb olinadi
  ms := greatest(ms, 0);
  if not unl and ms > t * 1000 + 1500 then perform km.fail('Vaqt tugadi'); end if;
  if p_choice is null or p_choice not between (case when cq ? 'm' then 1 else 0 end) and (case when cq ? 'm' then (1 << jsonb_array_length(cq->'o')) - 1 else jsonb_array_length(cq->'o') - 1 end) then perform km.fail('Noto''g''ri javob varianti'); end if;
  ok := p_choice = case when cq ? 'm' then (cq->>'m')::int else (cq->>'a')::int end;
  st := case when ok then me.streak + 1 when (me.powers->'shield'->>'q')::int = g.q_index then me.streak else 0 end;
  if ok then
    pts := case when unl then 1000 else greatest(500, round(1000 * (1 - least(ms, t * 1000)::numeric / (t * 1000) / 2)))::int end + least(st - 1, 5) * 100;
    if (me.powers->'x2'->>'q')::int = g.q_index then pts := pts * 2; end if;
    pts := pts * coalesce((cq->>'x')::int, 1);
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
    perform km.close_question(g.id, g.q_index);
  elsif g.state = 'reveal' then
    update km.games set state = 'end', ended_at = now() where id = g.id;
  end if;
  return jsonb_build_object('ok', true);
end $$;

create or replace function public.km_game_report(p_token text, p_game uuid) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token); g km.games;
begin
  select * into g from km.games where id = p_game;
  if not found then perform km.fail('O''yin topilmadi'); end if;
  if g.state <> 'end' then perform km.fail('Hisobot o''yin tugagach ochiladi'); end if;
  if g.host_id = v.id then
    return jsonb_build_object('title', g.title,
      'questions', coalesce((select jsonb_agg((x.q - 'img') || jsonb_build_object('mask', km.right_mask(x.q), 'ok', s.ok, 'n', s.n, 'ms', s.ms) order by x.i)
          from jsonb_array_elements(g.questions) with ordinality x(q, i)
          cross join lateral (select count(*) filter (where a.correct) ok, count(*) n, coalesce(avg(a.ms), 0)::int ms from km.game_answers a where a.game_id = g.id and a.q_index = x.i - 1) s
         where x.i - 1 <= g.q_index), '[]'),
      'players', coalesce((select jsonb_agg(jsonb_build_object('name', u.full_name, 'score', p.score, 'best', p.best_streak, 'team', p.team,
             'ok', (select count(*) from km.game_answers a where a.game_id = g.id and a.user_id = p.user_id and a.correct),
             'n', (select count(*) from km.game_answers a where a.game_id = g.id and a.user_id = p.user_id)) order by p.score desc, p.joined_at)
          from km.game_players p join km.users u on u.id = p.user_id where p.game_id = g.id), '[]'));
  end if;
  if not exists (select 1 from km.game_players where game_id = g.id and user_id = v.id) then perform km.fail('Siz bu o''yinga ulanmagansiz'); end if;
  return jsonb_build_object('title', g.title, 'mine', coalesce((select jsonb_agg(jsonb_build_object('q', x.q->'q', 'o', x.q->'o', 'mask', km.right_mask(x.q), 'multi', x.q ? 'm', 'choice', a.choice, 'correct', coalesce(a.correct, false)) order by x.i)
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
select to_regprocedure('public.km_game_image(text, uuid, int)') is not null as tayyor;
