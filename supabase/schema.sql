-- =====================================================================
-- Kod Maktab: backend (Supabase / PostgreSQL)
-- Supabase → SQL Editor → shu faylni to'liq joylashtiring → Run.
-- Qayta ishga tushirish xavfsiz: mavjud ma'lumotlar o'chmaydi.
--
-- Tuzilma:
--   km.*        jadvallar. Tashqaridan ko'rinmaydi (API faqat funksiyalarni ko'radi).
--   public.km_* sayt chaqiradigan funksiyalar. Har biri token va rolni tekshiradi.
-- Parollar bcrypt bilan shifrlanadi. Ochiq holda hech qayerda saqlanmaydi.
-- =====================================================================

create schema if not exists extensions;
create extension if not exists pgcrypto with schema extensions;
create schema if not exists km;
revoke all on schema km from public;

create table if not exists km.classes (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (length(trim(name)) between 1 and 40),
  grade int not null check (grade between 1 and 11),
  created_at timestamptz not null default now()
);

create table if not exists km.users (
  id uuid primary key default gen_random_uuid(),
  role text not null check (role in ('admin', 'student')),
  login text not null unique check (login ~ '^[a-z0-9._-]{3,40}$'),
  pass_hash text not null,
  full_name text not null check (length(trim(full_name)) between 1 and 80),
  class_id uuid references km.classes(id) on delete set null,
  photo text check (photo is null or length(photo) < 400000),
  stickers jsonb not null default '[]',
  progress jsonb not null default '{}',
  xp int not null default 0,
  lessons_done int not null default 0,
  created_at timestamptz not null default now(),
  last_seen timestamptz
);
create index if not exists users_class_idx on km.users(class_id);

create table if not exists km.sessions (
  token text primary key,
  user_id uuid not null references km.users(id) on delete cascade,
  expires_at timestamptz not null
);
create index if not exists sessions_user_idx on km.sessions(user_id);

create table if not exists km.attempts (
  login text not null,
  at timestamptz not null default now()
);
create index if not exists attempts_idx on km.attempts(login, at);

-- v3: to'garaklar, kurslar, materiallar, emoji-avatar (eski bazaga ham xavfsiz qo'shiladi)
alter table km.classes add column if not exists kind text not null default 'sinf';
alter table km.classes add column if not exists courses text[] not null default '{informatika}';
alter table km.classes add column if not exists about text;
do $$ begin
  alter table km.classes add constraint classes_kind_chk check (kind in ('sinf', 'togarak'));
exception when duplicate_object then null; end $$;
alter table km.users add column if not exists photo_kind text;

create table if not exists km.members (
  group_id uuid not null references km.classes(id) on delete cascade,
  user_id uuid not null references km.users(id) on delete cascade,
  primary key (group_id, user_id)
);
create index if not exists members_user_idx on km.members(user_id);

create table if not exists km.files (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  mime text not null,
  data text not null check (length(data) < 6000000),
  created_at timestamptz not null default now()
);

create table if not exists km.materials (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) between 1 and 120),
  kind text not null check (kind in ('link', 'video', 'text', 'file')),
  url text,
  body text check (body is null or length(body) < 20000),
  file_id uuid references km.files(id) on delete set null,
  group_ids uuid[] not null default '{}',
  created_at timestamptz not null default now()
);

-- v4: jonli viktorina, topshiriqlar, rag'bat, darslarni ochish
alter table km.classes add column if not exists inf_open int;
alter table km.users add column if not exists bonus_xp int not null default 0;
alter table km.users add column if not exists login_streak int not null default 0;
alter table km.users add column if not exists login_best int not null default 0;
alter table km.users add column if not exists login_last date;
alter table km.users add column if not exists lives int not null default 0;

create table if not exists km.quizzes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references km.users(id) on delete cascade,
  title text not null check (length(trim(title)) between 1 and 80),
  questions jsonb not null default '[]',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists quizzes_owner_idx on km.quizzes(owner_id);

create table if not exists km.games (
  id uuid primary key default gen_random_uuid(),
  pin text not null,
  quiz_id uuid references km.quizzes(id) on delete set null,
  host_id uuid not null references km.users(id) on delete cascade,
  title text not null,
  questions jsonb not null,
  state text not null default 'lobby' check (state in ('lobby', 'question', 'reveal', 'end')),
  q_index int not null default -1,
  q_started_at timestamptz,
  created_at timestamptz not null default now(),
  ended_at timestamptz
);
create unique index if not exists games_pin_active on km.games(pin) where ended_at is null;

create table if not exists km.game_players (
  game_id uuid not null references km.games(id) on delete cascade,
  user_id uuid not null references km.users(id) on delete cascade,
  score int not null default 0,
  joined_at timestamptz not null default now(),
  primary key (game_id, user_id)
);

create table if not exists km.game_answers (
  game_id uuid not null references km.games(id) on delete cascade,
  user_id uuid not null references km.users(id) on delete cascade,
  q_index int not null,
  choice int not null,
  ms int not null,
  correct boolean not null,
  points int not null,
  primary key (game_id, user_id, q_index)
);

create table if not exists km.assignments (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(trim(title)) between 1 and 120),
  body text check (body is null or length(body) < 20000),
  group_ids uuid[] not null default '{}',
  due_at timestamptz,
  max_score int not null default 5 check (max_score between 1 and 100),
  lesson_ref text,
  created_at timestamptz not null default now()
);

create table if not exists km.submissions (
  assignment_id uuid not null references km.assignments(id) on delete cascade,
  user_id uuid not null references km.users(id) on delete cascade,
  body text check (body is null or length(body) < 20000),
  link text,
  file_id uuid references km.files(id) on delete set null,
  submitted_at timestamptz not null default now(),
  score int,
  comment text,
  graded_at timestamptz,
  primary key (assignment_id, user_id)
);

create table if not exists km.awards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references km.users(id) on delete cascade,
  sticker jsonb,
  xp int not null default 0,
  note text,
  created_at timestamptz not null default now()
);

-- v5: o'qituvchilar, fayllar Storage'da, davomat, Telegram, ota-ona, sertifikatlar
alter table km.users drop constraint if exists users_role_check;
do $$ begin
  alter table km.users add constraint users_role_check check (role in ('admin', 'teacher', 'student'));
exception when duplicate_object then null; end $$;
alter table km.users add column if not exists parent_code text unique;
alter table km.classes add column if not exists teacher_ids uuid[] not null default '{}';
alter table km.classes add column if not exists tg_chat text;
alter table km.materials add column if not exists owner_id uuid references km.users(id) on delete set null;
alter table km.assignments add column if not exists owner_id uuid references km.users(id) on delete set null;
alter table km.files alter column data drop not null;
alter table km.files add column if not exists path text unique;
alter table km.files add column if not exists size int;
alter table km.files add column if not exists owner_id uuid;
alter table km.files add column if not exists state text not null default 'ready';

create table if not exists km.dl_tickets (
  path text not null,
  expires_at timestamptz not null
);
create index if not exists dl_tickets_idx on km.dl_tickets(path, expires_at);

create table if not exists km.attendance (
  group_id uuid not null references km.classes(id) on delete cascade,
  user_id uuid not null references km.users(id) on delete cascade,
  day date not null,
  status text not null check (status in ('bor', 'yoq', 'kech', 'sababli')),
  primary key (group_id, user_id, day)
);

create table if not exists km.settings (
  key text primary key,
  value text
);

create table if not exists km.certs (
  code text primary key,
  user_id uuid not null references km.users(id) on delete cascade,
  level text not null,
  title text not null,
  issued_at timestamptz not null default now(),
  unique (user_id, level)
);

create table if not exists km.tg_log (
  id bigserial primary key,
  chat text,
  body text,
  request_id bigint,
  error text,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------
-- Ichki yordamchilar (tashqaridan chaqirib bo'lmaydi)
-- ---------------------------------------------------------------------
create or replace function km.fail(msg text) returns void
language plpgsql as $$
begin
  raise exception using message = msg, errcode = 'P0001';
end $$;

create or replace function km.auth(p_token text, p_role text default null) returns km.users
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users;
begin
  select u.* into v from km.sessions s join km.users u on u.id = s.user_id
   where s.token = p_token and s.expires_at > now();
  if not found then perform km.fail('SESSION'); end if;
  if p_role = 'owner' then
    if v.role <> 'admin' then perform km.fail('Bu amalni faqat bosh admin bajara oladi'); end if;
  elsif p_role = 'admin' then
    if v.role not in ('admin', 'teacher') then perform km.fail('Bu amal uchun ruxsat yo''q'); end if;
    -- v21: guruh biriktirilmagan ustoz faqat o'rganadi: o'quvchilar ma'lumoti va boshqaruv unga yopiq
    if v.role = 'teacher' and not exists (select 1 from km.classes where v.id = any(teacher_ids)) then perform km.fail('Sizga guruh biriktirilmagan. Bosh adminga ayting.'); end if;
  elsif p_role is not null and v.role <> p_role then perform km.fail('Bu amal uchun ruxsat yo''q'); end if;
  return v;
end $$;

-- O'qituvchiga biriktirilgan guruhlar (bosh admin uchun hammasi)
create or replace function km.my_groups(v km.users) returns uuid[]
language sql stable set search_path = km, public as $$
  select case when v.role = 'admin' then coalesce(array(select id from km.classes), '{}')
              else coalesce(array(select id from km.classes where v.id = any(teacher_ids)), '{}') end
$$;

create or replace function km.chk_group(v km.users, g uuid) returns void
language plpgsql stable set search_path = km, public as $$
begin
  if v.role <> 'admin' and (g is null or not (g = any(km.my_groups(v)))) then perform km.fail('Bu guruh sizga biriktirilmagan'); end if;
end $$;

create or replace function km.chk_groups(v km.users, gs uuid[]) returns void
language plpgsql stable set search_path = km, public as $$
begin
  if v.role <> 'admin' and not (coalesce(gs, '{}') <@ km.my_groups(v)) then perform km.fail('Faqat o''zingizga biriktirilgan guruhlarni tanlang'); end if;
end $$;

create or replace function km.chk_student(v km.users, u uuid) returns void
language plpgsql stable set search_path = km, public as $$
begin
  if v.role = 'admin' then return; end if;
  if not exists (select 1 from km.users s where s.id = u and s.role = 'student'
                   and (s.class_id = any(km.my_groups(v)) or exists (select 1 from km.members m where m.user_id = s.id and m.group_id = any(km.my_groups(v))))) then
    perform km.fail('Bu o''quvchi sizning guruhlaringizda emas');
  end if;
end $$;

-- Fayllar: bazadagi (eski, base64) yoki Storage'dagi (yangi). Bog'lanmaganlari tozalanadi.
create or replace function km.gc_files() returns void
language plpgsql set search_path = km, public as $$
begin
  delete from km.files f where f.path is null and not exists (select 1 from km.materials x where x.file_id = f.id) and not exists (select 1 from km.submissions x where x.file_id = f.id);
  update km.files f set state = 'trash' where f.path is not null and f.state = 'ready'
     and not exists (select 1 from km.materials x where x.file_id = f.id) and not exists (select 1 from km.submissions x where x.file_id = f.id);
  update km.files set state = 'trash' where path is not null and state = 'pending' and created_at < now() - interval '1 day';
  delete from km.dl_tickets where expires_at < now();
end $$;

-- p_file: {name, mime, data} (bazaga) yoki {id} (Storage'ga oldin yuklangan)
create or replace function km.take_file(v km.users, p_file jsonb) returns uuid
language plpgsql set search_path = km, public as $$
declare fid uuid;
begin
  if jsonb_typeof(p_file) <> 'object' then return null; end if;
  if p_file ? 'id' and not (p_file ? 'data') then
    update km.files set state = 'ready' where id = (p_file->>'id')::uuid and owner_id = v.id and state = 'pending' returning id into fid;
    if fid is null then perform km.fail('Fayl yuklanmadi, qayta urinib ko''ring'); end if;
    return fid;
  end if;
  insert into km.files(name, mime, data, size, owner_id) values (left(p_file->>'name', 200), left(p_file->>'mime', 100), p_file->>'data', length(p_file->>'data') * 3 / 4, v.id) returning id into fid;
  return fid;
end $$;

create or replace function km.setting(k text) returns text
language sql stable set search_path = km, public as $$ select value from km.settings where key = k $$;

-- Telegram: pg_net orqali xabar (pg_net yoqilmagan bo'lsa jim o'tadi, xato tg_log'ga yoziladi)
create or replace function km.tg_send(p_chat text, p_text text) returns boolean
language plpgsql set search_path = km, public as $$
declare tok text := km.setting('tg_token'); rid bigint;
begin
  if coalesce(tok, '') = '' or coalesce(p_chat, '') = '' then return false; end if;
  begin
    execute 'select net.http_post(url := $1, body := $2, headers := $3)' into rid
      using 'https://api.telegram.org/bot' || tok || '/sendMessage',
            jsonb_build_object('chat_id', p_chat, 'text', p_text, 'disable_web_page_preview', true),
            '{"Content-Type": "application/json"}'::jsonb;
    insert into km.tg_log(chat, body, request_id) values (p_chat, left(p_text, 500), rid);
    return true;
  exception when others then
    insert into km.tg_log(chat, body, error) values (p_chat, left(p_text, 500), sqlerrm);
    return false;
  end;
end $$;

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

-- Rasmsiz foydalanuvchi: rasm o'rniga uning qisqa «versiyasi» (photo_v)
create or replace function km.user_lite(v km.users) returns jsonb
language sql stable set search_path = km, public as $$
  select (km.user_json(v) - 'photo') || jsonb_build_object('photo_v', case when v.photo is null then null else left(md5(v.photo), 12) end)
$$;


-- Bolalar oson eslab qoladigan parol: "kitob-4821"
create or replace function km.gen_password() returns text
language plpgsql volatile set search_path = km, extensions, public as $$
declare
  w text[] := array['olma','anor','nok','gilos','uzum','behi','kitob','qalam','daftar','robot',
                    'yulduz','quyosh','bulut','daryo','lola','burgut','lochin','sher','kema','raketa',
                    'sayyora','kompas','globus','piksel','ekran','kod','tulpor','chinor','bodom','yong''oq'];
  b bytea := gen_random_bytes(5);
begin
  return replace(w[1 + get_byte(b, 0) % array_length(w, 1)], '''', '') || '-' ||
         lpad(((get_byte(b, 1)::bigint * 16777216 + get_byte(b, 2) * 65536 + get_byte(b, 3) * 256 + get_byte(b, 4)) % 1000000)::text, 6, '0');
end $$;

-- Adminlar uchun kuchliroq parol: "kitob-lola-482193"
create or replace function km.gen_password_strong() returns text
language plpgsql volatile set search_path = km, extensions, public as $$
begin
  return split_part(km.gen_password(), '-', 1) || '-' || km.gen_password();
end $$;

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

create or replace function km.unique_login(base text) returns text
language plpgsql set search_path = km, public as $$
declare b text := left(regexp_replace(lower(coalesce(base, '')), '[^a-z0-9._-]', '', 'g'), 34); c text; n int := 1;
begin
  if length(b) < 3 then b := 'oquvchi'; end if;
  c := b;
  while exists (select 1 from km.users where login = c) loop n := n + 1; c := b || n; end loop;
  return c;
end $$;

create or replace function km.new_session(p_user uuid) returns text
language plpgsql set search_path = km, extensions, public as $$
declare t text := encode(gen_random_bytes(24), 'hex');
begin
  delete from km.sessions where expires_at < now();
  insert into km.sessions(token, user_id, expires_at) values (t, p_user, now() + interval '30 days');
  update km.users set last_seen = now() where id = p_user;
  return t;
end $$;

-- ---------------------------------------------------------------------
-- Ochiq funksiyalar: kirish
-- ---------------------------------------------------------------------
create or replace function public.km_setup_status() returns jsonb
language sql security definer set search_path = km, public as $$
  select jsonb_build_object('has_admin', exists (select 1 from km.users where role = 'admin'));
$$;

create or replace function public.km_setup_admin(p_login text, p_password text, p_name text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users;
begin
  if exists (select 1 from km.users where role = 'admin') then perform km.fail('Admin allaqachon yaratilgan'); end if;
  if length(coalesce(p_password, '')) < 8 then perform km.fail('Admin paroli kamida 8 belgi bo''lsin'); end if;
  if lower(trim(p_login)) !~ '^[a-z0-9._-]{3,40}$' then perform km.fail('Login: kamida 3 ta lotin harf yoki raqam'); end if;
  insert into km.users(role, login, pass_hash, full_name)
  values ('admin', lower(trim(p_login)), km.pw_hash(p_password), coalesce(nullif(trim(p_name), ''), 'Admin'))
  returning * into v;
  return jsonb_build_object('token', km.new_session(v.id), 'user', km.user_json(v));
end $$;

-- Xato bo'lsa exception emas, {error} qaytaradi: shunda urinishlar soni saqlanib qoladi
create or replace function public.km_login(p_login text, p_password text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users; l text := lower(trim(coalesce(p_login, '')));
begin
  if (select count(*) from km.attempts where login = l and at > now() - interval '10 minutes') >= 10 then
    return jsonb_build_object('error', 'Juda ko''p noto''g''ri urinish. 10 daqiqadan keyin qayta urinib ko''ring.');
  end if;
  if (select count(*) from km.attempts where login = l and at > now() - interval '1 day') >= 50 then
    return jsonb_build_object('error', 'Bu login xavfsizlik uchun vaqtincha bloklandi. O''qituvchingizdan yangi parol so''rang.');
  end if;
  select * into v from km.users where login = l;
  if not found or v.pass_hash <> crypt(coalesce(p_password, ''), v.pass_hash) then
    insert into km.attempts(login) values (l);
    delete from km.attempts where at < now() - interval '1 day';
    return jsonb_build_object('error', 'Login yoki parol noto''g''ri');
  end if;
  delete from km.attempts where login = l;
  -- v13: eski parol hali saqlanmagan bo'lsa, birinchi to'g'ri kirishda bosh admin uchun shifrlab saqlanadi
  if v.pass_view is null then update km.users set pass_view = pgp_sym_encrypt(p_password, km.pw_key()) where id = v.id; end if;
  return jsonb_build_object('token', km.new_session(v.id), 'user', km.user_json(v), 'progress', v.progress);
end $$;

create or replace function public.km_logout(p_token text) returns void
language sql security definer set search_path = km, public as $$
  delete from km.sessions where token = p_token;
$$;

create or replace function public.km_me(p_token text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token);
begin
  update km.users set last_seen = now() where id = v.id;
  return jsonb_build_object('user', km.user_json(v), 'progress', v.progress);
end $$;

create table if not exists km.completions (
  user_id uuid not null references km.users(id) on delete cascade,
  lesson text not null,
  at timestamptz not null default now(),
  primary key (user_id, lesson)
);
alter table km.users add column if not exists xp_win_start timestamptz;
alter table km.users add column if not exists xp_win_base int;
-- Bir martalik: avval tugatilgan darslarni ko'chirish (qayta ishga tushirilsa, takrorlanmaydi)
insert into km.completions(user_id, lesson)
select u.id, k from km.users u, jsonb_object_keys(case when jsonb_typeof(u.progress->'done') = 'object' then u.progress->'done' else '{}'::jsonb end) k
 where u.role = 'student' and k ~ '^[a-z0-9]{1,10}-[0-9]{1,3}$'
on conflict do nothing;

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

create or replace function public.km_set_my_stickers(p_token text, p_stickers jsonb) returns void
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token);
begin
  if jsonb_typeof(p_stickers) <> 'array' or jsonb_array_length(p_stickers) > 30 then perform km.fail('Stikerlar ko''pi bilan 30 ta'); end if;
  update km.users set stickers = p_stickers where id = v.id;
end $$;

create or replace function public.km_change_password(p_token text, p_old text, p_new text) returns void
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token);
begin
  if v.pass_hash <> crypt(coalesce(p_old, ''), v.pass_hash) then perform km.fail('Eski parol noto''g''ri'); end if;
  if length(coalesce(p_new, '')) < 6 then perform km.fail('Yangi parol kamida 6 belgi bo''lsin'); end if;
  update km.users set pass_hash = km.pw_hash(p_new) where id = v.id;
  delete from km.sessions where user_id = v.id and token <> p_token;
end $$;

-- ---------------------------------------------------------------------
-- Admin funksiyalari
-- ---------------------------------------------------------------------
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

create or replace function public.km_admin_save_class(p_token text, p_id uuid, p_name text, p_grade int) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'owner'); c km.classes;
begin
  begin
    if p_id is null then
      insert into km.classes(name, grade) values (trim(p_name), p_grade) returning * into c;
    else
      update km.classes set name = trim(p_name), grade = p_grade where id = p_id returning * into c;
      if not found then perform km.fail('Sinf topilmadi'); end if;
    end if;
  exception
    when unique_violation then perform km.fail('"' || trim(p_name) || '" nomli sinf allaqachon bor');
    when check_violation then perform km.fail('Sinf nomi 1–40 belgi, daraja 1–11 bo''lsin');
  end;
  return to_jsonb(c);
end $$;

create or replace function public.km_admin_delete_class(p_token text, p_id uuid) returns void
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin');
begin
  perform km.chk_group(v, p_id);
  delete from km.classes where id = p_id;
end $$;

-- p_items: [{full_name, login_base, class_id, photo, stickers}, ...]  →  [{user, password}, ...]
create or replace function public.km_admin_create_students(p_token text, p_items jsonb) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin'); it jsonb; s km.users; pw text; res jsonb := '[]';
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then perform km.fail('O''quvchilar ro''yxati bo''sh'); end if;
  if jsonb_array_length(p_items) > 60 then perform km.fail('Bir martada ko''pi bilan 60 ta o''quvchi'); end if;
  for it in select * from jsonb_array_elements(p_items) loop
    if length(trim(coalesce(it->>'full_name', ''))) = 0 then continue; end if;
    if v.role <> 'admin' then perform km.chk_group(v, nullif(it->>'class_id', '')::uuid); end if;
    pw := km.gen_password();
    insert into km.users(role, login, pass_hash, full_name, class_id, photo, photo_kind, stickers)
    values ('student', km.unique_login(coalesce(it->>'login_base', it->>'full_name')), km.pw_hash(pw),
            left(trim(it->>'full_name'), 80), nullif(it->>'class_id', '')::uuid, nullif(it->>'photo', ''),
            case when nullif(it->>'photo', '') is null then null else coalesce(it->>'photo_kind', 'photo') end,
            coalesce(it->'stickers', '[]'))
    returning * into s;
    res := res || jsonb_build_array(jsonb_build_object('user', km.user_json(s), 'password', pw));
  end loop;
  return res;
end $$;

-- p_data faqat o'zgaradigan maydonlar: {full_name?, class_id?, photo?, stickers?, login?}
create or replace function public.km_admin_update_student(p_token text, p_id uuid, p_data jsonb) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin'); s km.users; l text;
begin
  perform km.chk_student(v, p_id);
  if p_data ? 'class_id' and v.role <> 'admin' then perform km.chk_group(v, nullif(p_data->>'class_id', '')::uuid); end if;
  select * into s from km.users where id = p_id and role = 'student';
  if not found then perform km.fail('O''quvchi topilmadi'); end if;
  if p_data ? 'login' then
    l := lower(trim(p_data->>'login'));
    if l !~ '^[a-z0-9._-]{3,40}$' then perform km.fail('Login: 3–40 ta lotin harf, raqam, nuqta yoki chiziqcha'); end if;
    if exists (select 1 from km.users where login = l and id <> p_id) then perform km.fail('Bu login band'); end if;
    s.login := l;
  end if;
  if p_data ? 'full_name' then s.full_name := left(trim(p_data->>'full_name'), 80); end if;
  if p_data ? 'class_id' then s.class_id := nullif(p_data->>'class_id', '')::uuid; end if;
  if p_data ? 'photo' then s.photo := nullif(p_data->>'photo', ''); s.photo_kind := case when s.photo is null then null else coalesce(p_data->>'photo_kind', 'photo') end; end if;
  if p_data ? 'stickers' then
    if jsonb_typeof(p_data->'stickers') <> 'array' or jsonb_array_length(p_data->'stickers') > 30 then perform km.fail('Stikerlar ko''pi bilan 30 ta'); end if;
    s.stickers := p_data->'stickers';
  end if;
  update km.users set login = s.login, full_name = s.full_name, class_id = s.class_id, photo = s.photo, photo_kind = s.photo_kind, stickers = s.stickers
   where id = p_id returning * into s;
  return km.user_json(s);
end $$;

-- Parollarni yangilaydi va yangi parollarni bir marta qaytaradi
create or replace function public.km_admin_reset_passwords(p_token text, p_ids uuid[]) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin'); s km.users; pw text; res jsonb := '[]';
begin
  for s in select * from km.users u where u.id = any(p_ids) and u.role = 'student'
             and (v.role = 'admin' or u.id in (select x.id from km.group_students(km.my_groups(v)) x)) order by u.full_name loop
    pw := km.gen_password();
    update km.users set pass_hash = km.pw_hash(pw) where id = s.id;
    delete from km.sessions where user_id = s.id;
    delete from km.attempts where login = s.login;
    res := res || jsonb_build_array(jsonb_build_object('user', km.user_json(s), 'password', pw));
  end loop;
  return res;
end $$;

create or replace function public.km_admin_delete_student(p_token text, p_id uuid) returns void
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin');
begin
  perform km.chk_student(v, p_id);
  delete from km.users where id = p_id and role = 'student';
end $$;

create or replace function public.km_admin_student(p_token text, p_id uuid) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin'); s km.users;
begin
  perform km.chk_student(v, p_id);
  select * into s from km.users where id = p_id and role = 'student';
  if not found then perform km.fail('O''quvchi topilmadi'); end if;
  return jsonb_build_object('user', km.user_json(s), 'progress', s.progress, 'parent_code', s.parent_code,
    'attendance', coalesce((select jsonb_object_agg(x.status, x.n) from (select status, count(*) n from km.attendance where user_id = s.id and day > current_date - 30 group by status) x), '{}'),
    'awards', coalesce((select jsonb_agg(jsonb_build_object('xp', a.xp, 'note', a.note, 'sticker', a.sticker, 'created_at', a.created_at) order by a.created_at desc) from (select * from km.awards where user_id = s.id order by created_at desc limit 20) a), '[]'));
end $$;

-- ---------------------------------------------------------------------
-- v3: guruhlar (sinf / to'garak), a'zolik, materiallar, fayllar, emoji-avatar
-- ---------------------------------------------------------------------
-- p_data: {name, grade, kind: 'sinf'|'togarak', courses: ['informatika','dasturlash'], about}
create or replace function public.km_admin_save_group(p_token text, p_id uuid, p_data jsonb) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin'); c km.classes; cr text[]; tids uuid[];
begin
  if p_id is not null then perform km.chk_group(v, p_id); end if;
  if v.role = 'admin' and p_data ? 'teacher_ids' then
    select coalesce(array_agg(x::uuid), '{}') into tids from jsonb_array_elements_text(p_data->'teacher_ids') x;
    if exists (select 1 from unnest(tids) t where not exists (select 1 from km.users u where u.id = t and u.role = 'teacher')) then perform km.fail('O''qituvchi topilmadi'); end if;
  end if;
  select coalesce(array_agg(x), '{}') into cr from jsonb_array_elements_text(coalesce(p_data->'courses', '[]')) x where x in ('informatika', 'dasturlash');
  begin
    if p_id is null then
      insert into km.classes(name, grade, kind, courses, about, teacher_ids, tg_chat)
      values (trim(p_data->>'name'), (p_data->>'grade')::int, coalesce(p_data->>'kind', 'sinf'), cr, nullif(trim(coalesce(p_data->>'about', '')), ''),
              case when v.role = 'teacher' then array[v.id] else coalesce(tids, '{}') end, nullif(trim(coalesce(p_data->>'tg_chat', '')), ''))
      returning * into c;
    else
      update km.classes set name = trim(p_data->>'name'), grade = (p_data->>'grade')::int, courses = cr,
             inf_open = case when p_data ? 'inf_open' then nullif(p_data->>'inf_open', '')::int else inf_open end,
             about = nullif(trim(coalesce(p_data->>'about', '')), ''),
             tg_chat = case when p_data ? 'tg_chat' then nullif(trim(p_data->>'tg_chat'), '') else tg_chat end,
             teacher_ids = coalesce(tids, teacher_ids)
       where id = p_id returning * into c;
      if not found then perform km.fail('Guruh topilmadi'); end if;
    end if;
  exception
    when unique_violation then perform km.fail('"' || trim(p_data->>'name') || '" nomi band');
    when check_violation or not_null_violation or invalid_text_representation then perform km.fail('Nomi 1–40 belgi, daraja 1–11 bo''lsin');
  end;
  return to_jsonb(c);
end $$;

create or replace function public.km_admin_set_members(p_token text, p_group uuid, p_add uuid[], p_remove uuid[]) returns void
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin');
begin
  perform km.chk_group(v, p_group);
  if not exists (select 1 from km.classes where id = p_group and kind = 'togarak') then perform km.fail('To''garak topilmadi'); end if;
  insert into km.members(group_id, user_id)
  select p_group, u.id from km.users u where u.id = any(coalesce(p_add, '{}')) and u.role = 'student'
  on conflict do nothing;
  delete from km.members where group_id = p_group and user_id = any(coalesce(p_remove, '{}'));
end $$;

create or replace function public.km_admin_move_students(p_token text, p_ids uuid[], p_class uuid) returns void
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin');
begin
  if p_class is not null and not exists (select 1 from km.classes where id = p_class and kind = 'sinf') then perform km.fail('Sinf topilmadi'); end if;
  if v.role <> 'admin' then
    perform km.chk_group(v, p_class);
    if exists (select 1 from unnest(p_ids) i where i not in (select x.id from km.group_students(km.my_groups(v)) x)) then perform km.fail('Bu o''quvchi sizning guruhlaringizda emas'); end if;
  end if;
  update km.users set class_id = p_class where id = any(p_ids) and role = 'student';
end $$;

create or replace function km.material_json(m km.materials) returns jsonb
language sql stable set search_path = km, public as $$
  select jsonb_build_object('id', m.id, 'title', m.title, 'kind', m.kind, 'url', m.url, 'body', m.body,
    'group_ids', to_jsonb(m.group_ids), 'created_at', m.created_at,
    'file', (select jsonb_build_object('id', f.id, 'name', f.name, 'mime', f.mime, 'size', coalesce(f.size, length(f.data) * 3 / 4), 'stored', f.path is not null) from km.files f where f.id = m.file_id), 'owner_id', m.owner_id)
$$;

-- O'quvchi: o'z sinfi va to'garaklari materiallari. Admin: hammasi.
create or replace function public.km_materials(p_token text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token); g uuid[];
begin
  if v.role in ('admin', 'teacher') then
    return coalesce((select jsonb_agg(km.material_json(m) order by m.created_at desc) from km.materials m
                      where v.role = 'admin' or m.owner_id = v.id or m.group_ids && km.my_groups(v)), '[]');
  end if;
  g := array(select v.class_id where v.class_id is not null union select group_id from km.members where user_id = v.id);
  return coalesce((select jsonb_agg(km.material_json(m) order by m.created_at desc) from km.materials m where m.group_ids && g), '[]');
end $$;

-- p_data: {title, kind, url, body, group_ids: [...], file?: {name, mime, data}}
create or replace function public.km_admin_save_material(p_token text, p_id uuid, p_data jsonb) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin'); m km.materials; k text := p_data->>'kind'; fid uuid; gids uuid[];
begin
  if k not in ('link', 'video', 'text', 'file') then perform km.fail('Material turi noto''g''ri'); end if;
  if k in ('link', 'video') and coalesce(p_data->>'url', '') !~* '^https?://' then perform km.fail('Havola http:// yoki https:// bilan boshlansin'); end if;
  select coalesce(array_agg(x::uuid), '{}') into gids from jsonb_array_elements_text(coalesce(p_data->'group_ids', '[]')) x;
  perform km.chk_groups(v, gids);
  if p_id is not null and v.role <> 'admin' and not exists (select 1 from km.materials where id = p_id and (owner_id = v.id or group_ids && km.my_groups(v))) then perform km.fail('Material topilmadi'); end if;
  fid := km.take_file(v, p_data->'file');
  begin
    if p_id is null then
      if k = 'file' and fid is null then perform km.fail('Fayl tanlanmagan'); end if;
      insert into km.materials(title, kind, url, body, file_id, group_ids, owner_id)
      values (trim(p_data->>'title'), k, nullif(trim(coalesce(p_data->>'url', '')), ''), nullif(p_data->>'body', ''), fid, gids, v.id) returning * into m;
    else
      update km.materials set title = trim(p_data->>'title'), kind = k, url = nullif(trim(coalesce(p_data->>'url', '')), ''),
             body = nullif(p_data->>'body', ''), file_id = coalesce(fid, file_id), group_ids = gids
       where id = p_id returning * into m;
      if not found then perform km.fail('Material topilmadi'); end if;
    end if;
  exception when check_violation then perform km.fail('Sarlavha 1–120 belgi, matn 20 000 belgidan oshmasin, fayl 4 MB dan kichik bo''lsin');
  end;
  perform km.gc_files();
  return km.material_json(m);
end $$;

create or replace function public.km_admin_delete_material(p_token text, p_id uuid) returns void
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin');
begin
  delete from km.materials where id = p_id and (v.role = 'admin' or owner_id = v.id or group_ids && km.my_groups(v));
  perform km.gc_files();
end $$;

create or replace function public.km_get_file(p_token text, p_id uuid) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token); f km.files; g uuid[];
begin
  if v.role = 'student' then
    g := array(select v.class_id where v.class_id is not null union select group_id from km.members where user_id = v.id);
    if not exists (select 1 from km.materials m where m.file_id = p_id and m.group_ids && g)
       and not exists (select 1 from km.submissions x where x.file_id = p_id and x.user_id = v.id) then perform km.fail('Fayl topilmadi'); end if;
  elsif v.role = 'teacher' then
    g := km.my_groups(v);
    if not exists (select 1 from km.materials m where m.file_id = p_id and (m.owner_id = v.id or m.group_ids && g))
       and not exists (select 1 from km.submissions x join km.assignments a on a.id = x.assignment_id where x.file_id = p_id and (a.owner_id = v.id or a.group_ids && g))
       and not exists (select 1 from km.files f2 where f2.id = p_id and f2.owner_id = v.id) then perform km.fail('Fayl topilmadi'); end if;
  end if;
  select * into f from km.files where id = p_id;
  if not found then perform km.fail('Fayl topilmadi'); end if;
  if f.path is not null then
    delete from km.dl_tickets where expires_at < now();
    insert into km.dl_tickets(path, expires_at) values (f.path, now() + interval '3 minutes');
    return jsonb_build_object('name', f.name, 'mime', f.mime, 'path', f.path, 'bucket', 'prostudent');
  end if;
  return jsonb_build_object('name', f.name, 'mime', f.mime, 'data', f.data);
end $$;

-- O'quvchi emoji-avatar tanlaydi (admin haqiqiy rasm qo'ygan bo'lsa, o'zgartira olmaydi)
create or replace function public.km_set_my_avatar(p_token text, p_photo text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token);
begin
  if v.photo_kind = 'photo' then perform km.fail('Rasmingizni faqat o''qituvchi o''zgartira oladi'); end if;
  if p_photo is not null and (p_photo !~ '^data:image/(jpeg|png);base64,' or length(p_photo) > 200000) then perform km.fail('Avatar noto''g''ri'); end if;
  update km.users set photo = p_photo, photo_kind = case when p_photo is null then null else 'emoji' end where id = v.id returning * into v;
  return km.user_json(v);
end $$;

-- ---------------------------------------------------------------------
-- v4: jonli viktorina (Kahoot uslubida), topshiriqlar, jurnal, rag'bat
-- ---------------------------------------------------------------------
-- Savol formati: {"q": "Savol", "o": ["A", "B", "C", "D"], "a": 0, "t": 20}
create or replace function km.check_quiz(p_q jsonb) returns void
language plpgsql set search_path = km, public as $$
declare e jsonb; n int;
begin
  if jsonb_typeof(p_q) <> 'array' or jsonb_array_length(p_q) not between 1 and 40 then perform km.fail('Viktorinada 1 tadan 40 tagacha savol bo''lsin'); end if;
  for e in select * from jsonb_array_elements(p_q) loop
    if length(trim(coalesce(e->>'q', ''))) not between 1 and 300 then perform km.fail('Har bir savol matni 1–300 belgi bo''lsin'); end if;
    if jsonb_typeof(e->'o') <> 'array' or jsonb_array_length(e->'o') not between 2 and 4 then perform km.fail('Har savolda 2–4 ta javob bo''lsin'); end if;
    n := jsonb_array_length(e->'o');
    if exists (select 1 from jsonb_array_elements_text(e->'o') x where length(trim(x)) not between 1 and 120) then perform km.fail('Javob variantlari bo''sh bo''lmasin (120 belgigacha)'); end if;
    if coalesce((e->>'a')::int, -1) not between 0 and n - 1 then perform km.fail('Har savolda to''g''ri javobni belgilang'); end if;
    if coalesce((e->>'t')::int, 20) not in (5, 10, 20, 30, 60, 90) then perform km.fail('Vaqt 5, 10, 20, 30, 60 yoki 90 soniya bo''lsin'); end if;
  end loop;
end $$;

create or replace function public.km_quiz_save(p_token text, p_id uuid, p_title text, p_questions jsonb) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token); z km.quizzes;
begin
  if length(trim(coalesce(p_title, ''))) not between 1 and 80 then perform km.fail('Viktorina nomi 1–80 belgi bo''lsin'); end if;
  perform km.check_quiz(p_questions);
  if p_id is null then
    if (select count(*) from km.quizzes where owner_id = v.id) >= 100 then perform km.fail('Ko''pi bilan 100 ta viktorina'); end if;
    insert into km.quizzes(owner_id, title, questions) values (v.id, trim(p_title), p_questions) returning * into z;
  else
    update km.quizzes set title = trim(p_title), questions = p_questions, updated_at = now()
     where id = p_id and (owner_id = v.id or v.role = 'admin') returning * into z;
    if not found then perform km.fail('Viktorina topilmadi'); end if;
  end if;
  return jsonb_build_object('id', z.id, 'title', z.title);
end $$;

create or replace function public.km_quiz_list(p_token text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token);
begin
  return coalesce((select jsonb_agg(jsonb_build_object('id', z.id, 'title', z.title, 'questions', z.questions, 'mine', z.owner_id = v.id,
            'owner', u.full_name, 'updated_at', z.updated_at) order by z.updated_at desc)
     from km.quizzes z join km.users u on u.id = z.owner_id
    where z.owner_id = v.id or v.role = 'admin'), '[]');
end $$;

create or replace function public.km_quiz_delete(p_token text, p_id uuid) returns void
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token);
begin
  delete from km.quizzes where id = p_id and (owner_id = v.id or v.role = 'admin');
end $$;

-- O'yin boshlash: 6 xonali PIN
create or replace function public.km_game_create(p_token text, p_quiz uuid) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token); z km.quizzes; g km.games; pn text; i int := 0;
begin
  select * into z from km.quizzes where id = p_quiz and (owner_id = v.id or v.role = 'admin');
  if not found then perform km.fail('Viktorina topilmadi'); end if;
  delete from km.games where created_at < now() - interval '2 days';
  update km.games set state = 'end', ended_at = now() where host_id = v.id and ended_at is null;
  update km.games set state = 'end', ended_at = now() where ended_at is null and created_at < now() - interval '6 hours';
  loop
    pn := lpad(((get_byte(gen_random_bytes(3), 0) * 65536 + get_byte(gen_random_bytes(3), 1) * 256 + get_byte(gen_random_bytes(3), 2)) % 900000 + 100000)::text, 6, '0');
    exit when not exists (select 1 from km.games where pin = pn and ended_at is null);
    i := i + 1; if i > 50 then perform km.fail('PIN yaratib bo''lmadi, qayta urinib ko''ring'); end if;
  end loop;
  insert into km.games(pin, quiz_id, host_id, title, questions) values (pn, z.id, v.id, z.title, z.questions) returning * into g;
  return jsonb_build_object('id', g.id, 'pin', g.pin);
end $$;

-- v15: jonli viktorina 2.0 (sozlamalar, jamoalar, yordamlar, hisobot). Alohida fayl: v15_viktorina.sql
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

drop function if exists public.km_game_next(text, uuid);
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

-- v16: viktorina tuzatishlari va yangi savol turlari. Alohida fayl: v16_viktorina.sql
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

create or replace function public.km_game_end(p_token text, p_game uuid) returns void
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token);
begin
  update km.games set state = 'end', ended_at = coalesce(ended_at, now()) where id = p_game and (host_id = v.id or v.role = 'admin');
end $$;

-- ---------- Topshiriqlar ----------
create or replace function km.group_students(p_groups uuid[]) returns setof km.users
language sql stable set search_path = km, public as $$
  select distinct u.* from km.users u
   where u.role = 'student' and (u.class_id = any(p_groups) or exists (select 1 from km.members m where m.user_id = u.id and m.group_id = any(p_groups)))
$$;

create or replace function km.sub_json(s km.submissions) returns jsonb
language sql stable set search_path = km, public as $$
  select case when s.assignment_id is null then null else jsonb_build_object('body', s.body, 'link', s.link, 'submitted_at', s.submitted_at, 'score', s.score, 'comment', s.comment, 'graded_at', s.graded_at,
    'file', (select jsonb_build_object('id', f.id, 'name', f.name, 'mime', f.mime, 'size', coalesce(f.size, length(f.data) * 3 / 4), 'stored', f.path is not null) from km.files f where f.id = s.file_id)) end
$$;

create or replace function public.km_assignments(p_token text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token); g uuid[];
begin
  if v.role in ('admin', 'teacher') then
    return coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'owner_id', a.owner_id, 'title', a.title, 'body', a.body, 'group_ids', to_jsonb(a.group_ids), 'due_at', a.due_at, 'max_score', a.max_score, 'lesson_ref', a.lesson_ref, 'created_at', a.created_at,
             'total', (select count(*) from km.group_students(a.group_ids)),
             'submitted', (select count(*) from km.submissions s where s.assignment_id = a.id),
             'graded', (select count(*) from km.submissions s where s.assignment_id = a.id and s.score is not null)) order by a.created_at desc) from km.assignments a
              where v.role = 'admin' or a.owner_id = v.id or a.group_ids && km.my_groups(v)), '[]');
  end if;
  g := array(select v.class_id where v.class_id is not null union select group_id from km.members where user_id = v.id);
  return coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'title', a.title, 'body', a.body, 'group_ids', to_jsonb(a.group_ids), 'due_at', a.due_at, 'max_score', a.max_score, 'lesson_ref', a.lesson_ref, 'created_at', a.created_at,
           'sub', (select km.sub_json(s) from km.submissions s where s.assignment_id = a.id and s.user_id = v.id)) order by a.created_at desc)
     from km.assignments a where a.group_ids && g), '[]');
end $$;

create or replace function public.km_admin_save_assignment(p_token text, p_id uuid, p_data jsonb) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin'); a km.assignments; gids uuid[]; c km.classes; site text := coalesce(km.setting('site_url'), '');
begin
  select coalesce(array_agg(x::uuid), '{}') into gids from jsonb_array_elements_text(coalesce(p_data->'group_ids', '[]')) x;
  perform km.chk_groups(v, gids);
  if p_id is not null and v.role <> 'admin' and not exists (select 1 from km.assignments where id = p_id and (owner_id = v.id or group_ids && km.my_groups(v))) then perform km.fail('Topshiriq topilmadi'); end if;
  begin
    if p_id is null then
      insert into km.assignments(title, body, group_ids, due_at, max_score, lesson_ref, owner_id)
      values (trim(p_data->>'title'), nullif(p_data->>'body', ''), gids, nullif(p_data->>'due_at', '')::timestamptz, coalesce((p_data->>'max_score')::int, 5), nullif(p_data->>'lesson_ref', ''), v.id)
      returning * into a;
      for c in select * from km.classes where id = any(gids) and tg_chat is not null loop
        perform km.tg_send(c.tg_chat, '📌 Yangi topshiriq (' || c.name || '): ' || a.title ||
          case when a.due_at is not null then E'\nMuddat: ' || to_char(a.due_at at time zone 'Asia/Tashkent', 'DD.MM.YYYY HH24:MI') else '' end ||
          E'\nBall: ' || a.max_score || case when site <> '' then E'\n' || site || '#topshiriq-' || a.id else '' end);
      end loop;
    else
      update km.assignments set title = trim(p_data->>'title'), body = nullif(p_data->>'body', ''), group_ids = gids, due_at = nullif(p_data->>'due_at', '')::timestamptz,
             max_score = coalesce((p_data->>'max_score')::int, 5), lesson_ref = nullif(p_data->>'lesson_ref', '')
       where id = p_id returning * into a;
      if not found then perform km.fail('Topshiriq topilmadi'); end if;
    end if;
  exception when check_violation or not_null_violation then perform km.fail('Sarlavha 1–120 belgi, maksimal ball 1–100 bo''lsin');
  end;
  return to_jsonb(a);
end $$;

create or replace function public.km_admin_delete_assignment(p_token text, p_id uuid) returns void
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin');
begin
  delete from km.assignments where id = p_id and (v.role = 'admin' or owner_id = v.id or group_ids && km.my_groups(v));
  perform km.gc_files();
end $$;

-- O'quvchi topshiradi: {body, link, file?: {name, mime, data}}
create or replace function public.km_submit(p_token text, p_assignment uuid, p_data jsonb) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token); a km.assignments; s km.submissions; fid uuid; g uuid[];
begin
  g := array(select v.class_id where v.class_id is not null union select group_id from km.members where user_id = v.id);
  select * into a from km.assignments where id = p_assignment and group_ids && g;
  if not found then perform km.fail('Topshiriq topilmadi'); end if;
  select * into s from km.submissions where assignment_id = a.id and user_id = v.id;
  if found and s.score is not null then perform km.fail('Baholangan topshiriqni o''zgartirib bo''lmaydi'); end if;
  if coalesce(trim(p_data->>'body'), '') = '' and coalesce(trim(p_data->>'link'), '') = '' and jsonb_typeof(p_data->'file') is distinct from 'object' and (s.file_id is null) then
    perform km.fail('Javob yozing, havola qo''ying yoki fayl biriktiring');
  end if;
  if coalesce(p_data->>'link', '') <> '' and p_data->>'link' !~* '^https?://' then perform km.fail('Havola http:// yoki https:// bilan boshlansin'); end if;
  fid := km.take_file(v, p_data->'file');
  insert into km.submissions(assignment_id, user_id, body, link, file_id, submitted_at)
  values (a.id, v.id, nullif(p_data->>'body', ''), nullif(trim(coalesce(p_data->>'link', '')), ''), fid, now())
  on conflict (assignment_id, user_id) do update set body = excluded.body, link = excluded.link, file_id = coalesce(excluded.file_id, km.submissions.file_id), submitted_at = now()
  returning * into s;
  perform km.gc_files();
  return km.sub_json(s);
exception when check_violation then perform km.fail('Javob juda uzun yoki fayl 4 MB dan katta'); return null;
end $$;

create or replace function public.km_admin_submissions(p_token text, p_assignment uuid) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin'); a km.assignments;
begin
  select * into a from km.assignments where id = p_assignment and (v.role = 'admin' or owner_id = v.id or group_ids && km.my_groups(v));
  if not found then perform km.fail('Topshiriq topilmadi'); end if;
  return jsonb_build_object('assignment', to_jsonb(a), 'rows', coalesce((select jsonb_agg(jsonb_build_object('user', km.user_json(u), 'sub', (select km.sub_json(s) from km.submissions s where s.assignment_id = a.id and s.user_id = u.id)) order by u.full_name)
     from km.group_students(a.group_ids) u), '[]'));
end $$;

create or replace function public.km_admin_grade(p_token text, p_assignment uuid, p_user uuid, p_score int, p_comment text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin'); a km.assignments; s km.submissions;
begin
  select * into a from km.assignments where id = p_assignment and (v.role = 'admin' or owner_id = v.id or group_ids && km.my_groups(v));
  if not found then perform km.fail('Topshiriq topilmadi'); end if;
  if not exists (select 1 from km.group_students(a.group_ids) u where u.id = p_user) then perform km.fail('Bu o''quvchiga topshiriq berilmagan'); end if;
  if p_score is not null and p_score not between 0 and a.max_score then perform km.fail('Ball 0 dan ' || a.max_score || ' gacha bo''lsin'); end if;
  insert into km.submissions(assignment_id, user_id, score, comment, graded_at) values (a.id, p_user, p_score, nullif(p_comment, ''), case when p_score is null then null else now() end)
  on conflict (assignment_id, user_id) do update set score = excluded.score, comment = excluded.comment, graded_at = excluded.graded_at
  returning * into s;
  return km.sub_json(s);
end $$;

-- Jurnal: sinf/to'garak o'quvchilari × topshiriqlar
create or replace function public.km_admin_gradebook(p_token text, p_group uuid) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin');
begin
  perform km.chk_group(v, p_group);
  return jsonb_build_object(
    'students', coalesce((select jsonb_agg(jsonb_build_object('id', u.id, 'full_name', u.full_name, 'login', u.login, 'xp', u.xp + u.bonus_xp, 'lessons_done', u.lessons_done, 'last_seen', u.last_seen) order by u.full_name) from km.group_students(array[p_group]) u), '[]'),
    'assignments', coalesce((select jsonb_agg(jsonb_build_object('id', a.id, 'title', a.title, 'max_score', a.max_score, 'due_at', a.due_at) order by a.created_at) from km.assignments a where p_group = any(a.group_ids)), '[]'),
    'scores', coalesce((select jsonb_agg(jsonb_build_object('a', s.assignment_id, 'u', s.user_id, 'score', s.score, 'submitted_at', s.submitted_at)) from km.submissions s join km.assignments a on a.id = s.assignment_id where p_group = any(a.group_ids)), '[]'));
end $$;

-- Rag'bat: stiker va/yoki XP
create or replace function public.km_admin_award(p_token text, p_user uuid, p_sticker jsonb, p_xp int, p_note text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin'); u km.users;
begin
  if coalesce(p_xp, 0) not between 0 and 500 then perform km.fail('XP 0 dan 500 gacha bo''lsin'); end if;
  perform km.chk_student(v, p_user);
  select * into u from km.users where id = p_user and role = 'student';
  if not found then perform km.fail('O''quvchi topilmadi'); end if;
  if jsonb_typeof(p_sticker) = 'object' then
    u.stickers := case when jsonb_array_length(u.stickers) >= 30 then u.stickers - 0 else u.stickers end || jsonb_build_array(p_sticker);
  end if;
  update km.users set stickers = u.stickers, bonus_xp = bonus_xp + coalesce(p_xp, 0) where id = u.id returning * into u;
  insert into km.awards(user_id, sticker, xp, note) values (u.id, case when jsonb_typeof(p_sticker) = 'object' then p_sticker end, coalesce(p_xp, 0), nullif(p_note, ''));
  return km.user_json(u);
end $$;

-- ---------------------------------------------------------------------
-- v5: o'qituvchilar, Storage, davomat, Telegram, ota-ona, sertifikat, hisobot, zaxira
-- ---------------------------------------------------------------------

-- ---------- O'qituvchilar (faqat bosh admin boshqaradi) ----------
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

create or replace function public.km_admin_delete_teacher(p_token text, p_id uuid) returns void
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'owner');
begin
  update km.classes set teacher_ids = array_remove(teacher_ids, p_id) where p_id = any(teacher_ids);
  delete from km.users where id = p_id and role = 'teacher';
end $$;

-- O'qituvchiga guruhlarni biriktirish (ro'yxat to'liq almashtiriladi)
create or replace function public.km_admin_set_teacher_groups(p_token text, p_id uuid, p_groups uuid[]) returns void
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'owner');
begin
  if not exists (select 1 from km.users where id = p_id and role = 'teacher') then perform km.fail('O''qituvchi topilmadi'); end if;
  update km.classes set teacher_ids = array_remove(teacher_ids, p_id) where p_id = any(teacher_ids) and not (id = any(coalesce(p_groups, '{}')));
  update km.classes set teacher_ids = teacher_ids || p_id where id = any(coalesce(p_groups, '{}')) and not (p_id = any(teacher_ids));
end $$;

-- ---------- Fayllar: Supabase Storage ----------
-- 1) sayt "chipta" oladi, 2) faylni Storage'ga to'g'ridan-to'g'ri yuklaydi, 3) material/topshiriqqa {id} bilan biriktiradi
create or replace function public.km_file_ticket(p_token text, p_name text, p_mime text, p_size int, p_purpose text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token); f km.files; nm text;
begin
  if p_purpose = 'material' and v.role not in ('admin', 'teacher') then perform km.fail('Bu amal uchun ruxsat yo''q'); end if;
  if coalesce(p_size, 0) <= 0 or p_size > 25 * 1024 * 1024 then perform km.fail('Fayl 25 MB dan katta bo''lmasin'); end if;
  if (select count(*) from km.files where owner_id = v.id and created_at > now() - interval '1 hour') >= 60 then perform km.fail('Juda ko''p fayl yuklandi, birozdan keyin urinib ko''ring'); end if;
  nm := coalesce(nullif(regexp_replace(lower(coalesce(p_name, 'fayl')), '[^a-z0-9._-]+', '-', 'g'), ''), 'fayl');
  if lower(coalesce(p_mime, '')) ~ '(html|svg|xml|javascript|ecmascript|xhtml)' or lower(coalesce(p_name, '')) ~ '\.(html?|svg|xhtml|xml|js|mjs)$' then p_mime := 'application/octet-stream'; end if;
  insert into km.files(name, mime, size, owner_id, state) values (left(coalesce(nullif(p_name, ''), 'fayl'), 200), left(coalesce(nullif(p_mime, ''), 'application/octet-stream'), 100), p_size, v.id, 'pending')
  returning * into f;
  update km.files set path = 'f/' || f.id || '/' || right(nm, 80) where id = f.id returning * into f;
  return jsonb_build_object('id', f.id, 'path', f.path, 'bucket', 'prostudent');
end $$;

-- Storage qoidalari shu funksiyalardan foydalanadi (bucket "prostudent", yopiq)
create or replace function public.km_storage_can_upload(p_name text) returns boolean
language sql stable security definer set search_path = km, public as $$
  select exists (select 1 from km.files where path = p_name and state = 'pending' and created_at > now() - interval '30 minutes')
$$;
create or replace function public.km_storage_can_read(p_name text) returns boolean
language sql stable security definer set search_path = km, public as $$
  select exists (select 1 from km.dl_tickets where path = p_name and expires_at > now())
$$;
create or replace function public.km_storage_can_delete(p_name text) returns boolean
language sql stable security definer set search_path = km, public as $$
  select exists (select 1 from km.files where path = p_name and state = 'trash')
$$;

-- Keraksiz bo'lib qolgan Storage fayllari ro'yxati (admin paneli ularni o'chiradi)
create or replace function public.km_admin_storage_trash(p_token text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin');
begin
  perform km.gc_files();
  return coalesce((select jsonb_agg(path) from (select path from km.files where state = 'trash' and path is not null limit 100) x), '[]');
end $$;

create or replace function public.km_admin_storage_purged(p_token text, p_paths text[]) returns void
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin');
begin
  delete from km.files where state = 'trash' and path = any(coalesce(p_paths, '{}'));
end $$;

-- ---------- Davomat ----------
create or replace function public.km_admin_attendance(p_token text, p_group uuid, p_from date, p_to date) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin');
begin
  perform km.chk_group(v, p_group);
  return jsonb_build_object(
    'students', coalesce((select jsonb_agg(jsonb_build_object('id', u.id, 'full_name', u.full_name) order by u.full_name) from km.group_students(array[p_group]) u), '[]'),
    'marks', coalesce((select jsonb_agg(jsonb_build_object('u', a.user_id, 'day', a.day, 's', a.status)) from km.attendance a
                        where a.group_id = p_group and a.day between coalesce(p_from, current_date - 30) and coalesce(p_to, current_date)), '[]'));
end $$;

-- p_marks: {"<user_id>": "bor"|"yoq"|"kech"|"sababli"|null}
create or replace function public.km_admin_attendance_set(p_token text, p_group uuid, p_day date, p_marks jsonb) returns void
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin'); k text; st text;
begin
  perform km.chk_group(v, p_group);
  if p_day is null or p_day > current_date + 1 or p_day < current_date - 366 then perform km.fail('Sana noto''g''ri'); end if;
  for k, st in select key, value #>> '{}' from jsonb_each(coalesce(p_marks, '{}')) loop
    if not exists (select 1 from km.group_students(array[p_group]) u where u.id = k::uuid) then continue; end if;
    if st is null or st = '' then
      delete from km.attendance where group_id = p_group and user_id = k::uuid and day = p_day;
    elsif st in ('bor', 'yoq', 'kech', 'sababli') then
      insert into km.attendance(group_id, user_id, day, status) values (p_group, k::uuid, p_day, st)
      on conflict (group_id, user_id, day) do update set status = excluded.status;
    end if;
  end loop;
end $$;

-- ---------- Sozlamalar va Telegram ----------
create or replace function public.km_admin_settings(p_token text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin');
begin
  return jsonb_build_object('tg_token_set', coalesce(km.setting('tg_token'), '') <> '', 'site_url', coalesce(km.setting('site_url'), ''),
    'pg_net', exists (select 1 from pg_namespace where nspname = 'net'),
    'tg_errors', coalesce((select jsonb_agg(jsonb_build_object('at', created_at, 'error', error)) from (select * from km.tg_log where error is not null order by id desc limit 3) x), '[]'));
end $$;

-- p_data: {tg_token?, site_url?}
create or replace function public.km_admin_settings_save(p_token text, p_data jsonb) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'owner');
begin
  if p_data ? 'tg_token' then
    if coalesce(p_data->>'tg_token', '') <> '' and p_data->>'tg_token' !~ '^[0-9]{5,15}:[A-Za-z0-9_-]{20,60}$' then perform km.fail('Bot token formati noto''g''ri (BotFather bergan token: 123456:ABC...)'); end if;
    insert into km.settings(key, value) values ('tg_token', nullif(trim(p_data->>'tg_token'), '')) on conflict (key) do update set value = excluded.value;
  end if;
  if p_data ? 'site_url' then
    if coalesce(p_data->>'site_url', '') <> '' and p_data->>'site_url' !~* '^https://' then perform km.fail('Sayt manzili https:// bilan boshlansin'); end if;
    insert into km.settings(key, value) values ('site_url', nullif(regexp_replace(trim(p_data->>'site_url'), '#.*$', ''), '')) on conflict (key) do update set value = excluded.value;
  end if;
  begin execute 'create extension if not exists pg_net'; exception when others then null; end;
  return public.km_admin_settings(p_token);
end $$;

-- Guruhga Telegram orqali e'lon
create or replace function public.km_admin_announce(p_token text, p_group uuid, p_text text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin'); c km.classes;
begin
  perform km.chk_group(v, p_group);
  select * into c from km.classes where id = p_group;
  if c.tg_chat is null then perform km.fail('Bu guruhga Telegram chat ID kiritilmagan'); end if;
  if coalesce(km.setting('tg_token'), '') = '' then perform km.fail('Telegram bot ulanmagan (Sozlamalar bo''limi)'); end if;
  if length(trim(coalesce(p_text, ''))) not between 1 and 2000 then perform km.fail('Xabar 1–2000 belgi bo''lsin'); end if;
  return jsonb_build_object('sent', km.tg_send(c.tg_chat, '📢 ' || c.name || E'\n' || trim(p_text)));
end $$;

-- Bot qo'shilgan guruhlarni topish: 1) so'rov yuboriladi, 2) bir necha soniyadan keyin javob o'qiladi
create or replace function public.km_admin_tg_scan(p_token text) returns bigint
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'owner'); tok text := km.setting('tg_token'); rid bigint;
begin
  if coalesce(tok, '') = '' then perform km.fail('Avval bot tokenini saqlang'); end if;
  begin
    execute 'select net.http_get(url := $1)' into rid using 'https://api.telegram.org/bot' || tok || '/getUpdates?allowed_updates=%5B%22message%22%2C%22my_chat_member%22%5D';
  exception when others then perform km.fail('pg_net yoqilmagan: Supabase → Database → Extensions → pg_net'); end;
  return rid;
end $$;

create or replace function public.km_admin_tg_chats(p_token text, p_req bigint) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'owner'); body text; j jsonb;
begin
  begin
    execute 'select content from net._http_response where id = $1' into body using p_req;
  exception when others then perform km.fail('pg_net yoqilmagan'); end;
  if body is null then return jsonb_build_object('ready', false); end if;
  j := body::jsonb;
  if coalesce((j->>'ok')::boolean, false) = false then perform km.fail('Telegram javobi: ' || coalesce(j->>'description', 'xato')); end if;
  return jsonb_build_object('ready', true, 'chats', coalesce((select jsonb_agg(distinct jsonb_build_object('id', (c->>'id'), 'title', coalesce(c->>'title', c->>'first_name', ''), 'type', c->>'type'))
     from jsonb_array_elements(j->'result') r, lateral (select coalesce(r->'message'->'chat', r->'my_chat_member'->'chat') c) x where c is not null), '[]'));
end $$;

-- ---------- Ota-ona havolasi ----------
create or replace function public.km_admin_parent_code(p_token text, p_user uuid, p_new boolean) returns text
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin'); c text;
begin
  perform km.chk_student(v, p_user);
  select parent_code into c from km.users where id = p_user and role = 'student';
  if c is null or p_new then
    c := lower(encode(gen_random_bytes(8), 'hex'));
    update km.users set parent_code = c where id = p_user;
  end if;
  return c;
end $$;

-- Kirishsiz: ota-ona farzandining natijalarini ko'radi
create or replace function public.km_parent_view(p_code text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare s km.users; g uuid[];
begin
  if coalesce(p_code, '') !~ '^[0-9a-f]{16}$' then perform km.fail('Havola noto''g''ri'); end if;
  select * into s from km.users where parent_code = p_code and role = 'student';
  if not found then perform km.fail('Havola eskirgan yoki noto''g''ri. O''qituvchidan yangisini so''rang.'); end if;
  g := array(select s.class_id where s.class_id is not null union select group_id from km.members where user_id = s.id);
  return jsonb_build_object(
    'user', jsonb_build_object('full_name', s.full_name, 'class_name', (select name from km.classes where id = s.class_id), 'photo', s.photo, 'photo_kind', s.photo_kind,
             'stickers', s.stickers, 'xp', s.xp + s.bonus_xp, 'lessons_done', s.lessons_done, 'last_seen', s.last_seen),
    'groups', coalesce((select jsonb_agg(c.name order by c.kind, c.name) from km.classes c where c.id = any(g)), '[]'),
    'assignments', coalesce((select jsonb_agg(jsonb_build_object('title', a.title, 'due_at', a.due_at, 'max_score', a.max_score,
                     'submitted_at', x.submitted_at, 'score', x.score, 'comment', x.comment) order by a.created_at desc)
                   from (select * from km.assignments where group_ids && g order by created_at desc limit 30) a
                   left join km.submissions x on x.assignment_id = a.id and x.user_id = s.id), '[]'),
    'attendance', coalesce((select jsonb_object_agg(t.status, t.n) from (select status, count(*) n from km.attendance where user_id = s.id and day > current_date - 30 group by status) t), '{}'),
    'absences', coalesce((select jsonb_agg(jsonb_build_object('day', day, 's', status) order by day desc) from (select * from km.attendance where user_id = s.id and status <> 'bor' order by day desc limit 10) t), '[]'),
    'awards', coalesce((select jsonb_agg(jsonb_build_object('xp', a.xp, 'note', a.note, 'created_at', a.created_at) order by a.created_at desc) from (select * from km.awards where user_id = s.id order by created_at desc limit 10) a), '[]'),
    'certs', coalesce((select jsonb_agg(jsonb_build_object('code', c.code, 'title', c.title, 'issued_at', c.issued_at) order by c.issued_at) from km.certs c where c.user_id = s.id), '[]'));
end $$;

-- ---------- Sertifikatlar ----------
-- O'quvchi bosqichni tugatganda chaqiradi. p_level: masalan "kod-5", p_need: o'sha bosqichdagi darslar soni
create or replace function public.km_cert_issue(p_token text, p_level text, p_title text, p_need int) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'student'); c km.certs; pre text; n int;
begin
  if coalesce(p_level, '') !~ '^[a-z]{2,10}-[a-z0-9]{1,10}$' then perform km.fail('Bosqich noto''g''ri'); end if;
  select * into c from km.certs where user_id = v.id and level = p_level;
  if found then return to_jsonb(c); end if;
  pre := split_part(p_level, '-', 2) || '-';
  select count(*) into n from km.completions where user_id = v.id and lesson like pre || '%';
  if n < greatest(1, coalesce(p_need, 1)) then perform km.fail('Bosqichdagi barcha darslarni tugating'); end if;
  insert into km.certs(code, user_id, level, title) values (upper(encode(gen_random_bytes(5), 'hex')), v.id, p_level, left(coalesce(nullif(trim(p_title), ''), p_level), 120)) returning * into c;
  return to_jsonb(c);
end $$;

-- Kirishsiz: sertifikat haqiqiyligini tekshirish
create or replace function public.km_cert_verify(p_code text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare c km.certs; u km.users;
begin
  select * into c from km.certs where code = upper(trim(coalesce(p_code, '')));
  if not found then return jsonb_build_object('valid', false); end if;
  select * into u from km.users where id = c.user_id;
  return jsonb_build_object('valid', true, 'code', c.code, 'title', c.title, 'issued_at', c.issued_at, 'full_name', u.full_name,
    'class_name', (select name from km.classes where id = u.class_id));
end $$;

-- ---------- Hisobot ----------
create or replace function public.km_admin_report(p_token text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin');
begin
  return coalesce((select jsonb_agg(r order by r->>'kind', (r->>'grade')::int, r->>'name') from (
    select jsonb_build_object('id', c.id, 'name', c.name, 'kind', c.kind, 'grade', c.grade,
      'students', (select count(*) from km.group_students(array[c.id])),
      'avg_lessons', (select round(avg(u.lessons_done), 1) from km.group_students(array[c.id]) u),
      'avg_xp', (select round(avg(u.xp + u.bonus_xp)) from km.group_students(array[c.id]) u),
      'active7', (select count(*) from km.group_students(array[c.id]) u where u.last_seen > now() - interval '7 days'),
      'assignments', (select count(*) from km.assignments a where c.id = any(a.group_ids)),
      'submitted', (select count(*) from km.submissions s join km.assignments a on a.id = s.assignment_id
                     where c.id = any(a.group_ids) and s.submitted_at is not null and s.user_id in (select u.id from km.group_students(array[c.id]) u)),
      'avg_pct', (select round(avg(s.score * 100.0 / a.max_score)) from km.submissions s join km.assignments a on a.id = s.assignment_id
                   where c.id = any(a.group_ids) and s.score is not null and s.user_id in (select u.id from km.group_students(array[c.id]) u)),
      'att_total', (select count(*) from km.attendance t where t.group_id = c.id and t.day > current_date - 30),
      'att_present', (select count(*) from km.attendance t where t.group_id = c.id and t.day > current_date - 30 and t.status in ('bor', 'kech'))) r
    from km.classes c where c.id = any(km.my_groups(v))) q), '[]');
end $$;

-- ---------- Zaxira nusxa ----------
-- Fayllarning o'zi (bazadagi base64) zaxiraga kirmaydi; Storage'dagi fayllar joyida qoladi
create or replace function public.km_admin_backup(p_token text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'owner');
begin
  return jsonb_build_object('format', 'zis-prostudent', 'version', 5, 'created_at', now(),
    'classes', coalesce((select jsonb_agg(to_jsonb(x)) from km.classes x), '[]'),
    'users', coalesce((select jsonb_agg(to_jsonb(x)) from km.users x), '[]'),
    'members', coalesce((select jsonb_agg(to_jsonb(x)) from km.members x), '[]'),
    'files', coalesce((select jsonb_agg(to_jsonb(x) - 'data') from km.files x where x.path is not null and x.state = 'ready'), '[]'),
    'materials', coalesce((select jsonb_agg(to_jsonb(x)) from km.materials x), '[]'),
    'quizzes', coalesce((select jsonb_agg(to_jsonb(x)) from km.quizzes x), '[]'),
    'assignments', coalesce((select jsonb_agg(to_jsonb(x)) from km.assignments x), '[]'),
    'submissions', coalesce((select jsonb_agg(to_jsonb(x)) from km.submissions x), '[]'),
    'awards', coalesce((select jsonb_agg(to_jsonb(x)) from km.awards x), '[]'),
    'attendance', coalesce((select jsonb_agg(to_jsonb(x)) from km.attendance x), '[]'),
    'certs', coalesce((select jsonb_agg(to_jsonb(x)) from km.certs x), '[]'),
    'settings', coalesce((select jsonb_agg(to_jsonb(x)) from km.settings x where x.key <> 'tg_token'), '[]'));
end $$;

-- Zaxiradan tiklash: hozirgi ma'lumotlar zaxiradagisi bilan almashtiriladi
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

-- ---------- Supabase Storage: bucket va qoidalar (Supabase'da bo'lsa) ----------
do $$
begin
  if exists (select 1 from information_schema.tables where table_schema = 'storage' and table_name = 'buckets') then
    insert into storage.buckets(id, name, public, file_size_limit) values ('prostudent', 'prostudent', false, 26214400)
    on conflict (id) do update set public = false, file_size_limit = 26214400;
    drop policy if exists km_upload on storage.objects;
    create policy km_upload on storage.objects for insert to anon, authenticated with check (bucket_id = 'prostudent' and public.km_storage_can_upload(name));
    drop policy if exists km_read on storage.objects;
    create policy km_read on storage.objects for select to anon, authenticated using (bucket_id = 'prostudent' and public.km_storage_can_read(name));
    drop policy if exists km_delete on storage.objects;
    create policy km_delete on storage.objects for delete to anon, authenticated using (bucket_id = 'prostudent' and public.km_storage_can_delete(name));
  end if;
exception when others then raise notice 'Storage sozlanmadi: %', sqlerrm;
end $$;

-- Telegram uchun pg_net (Supabase'da bor; bo'lmasa jim o'tadi)
do $$ begin
  execute 'create extension if not exists pg_net';
exception when others then raise notice 'pg_net yoqilmadi: %', sqlerrm;
end $$;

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
  values ('admin', km.unique_login(l), km.pw_hash(pw), left(trim(p_name), 80)) returning * into t;
  return jsonb_build_object('user', km.user_json(t), 'password', pw);
end $$;

-- Boshqa adminning parolini yangilash (o'z parolingiz profil orqali o'zgartiriladi)
create or replace function public.km_admin_admin_password(p_token text, p_id uuid) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'owner'); t km.users; pw text := km.gen_password_strong();
begin
  if p_id = v.id then perform km.fail('O''z parolingizni «Parolni o''zgartirish» orqali almashtiring'); end if;
  update km.users set pass_hash = km.pw_hash(pw) where id = p_id and role = 'admin' returning * into t;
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


-- ---------- v7: har kunlik kirish mukofoti va jonlar ----------
-- Bugungi mukofotni olish. Sana server vaqti bo'yicha (Toshkent), shuning uchun telefon soatini o'zgartirib aldab bo'lmaydi.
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


-- ---------- v8: admin panel tezligi (rasmlar alohida) ----------
-- Faqat so'ralgan o'quvchilarning rasmlari (bir martada ko'pi bilan 200 ta)
create or replace function public.km_admin_photos(p_token text, p_ids uuid[]) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin');
begin
  if coalesce(array_length(p_ids, 1), 0) > 200 then perform km.fail('Bir martada ko''pi bilan 200 ta rasm'); end if;
  return coalesce((select jsonb_object_agg(u.id, u.photo) from km.users u
                    where u.id = any(coalesce(p_ids, '{}')) and u.role = 'student' and u.photo is not null), '{}');
end $$;


-- ---------- v9: So'nggi faollik ----------
-- Voqealar lentasi: berilgan foydalanuvchilar nima qildi (faqat ichki funksiyalar chaqiradi)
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

create or replace function km.count_keys(p jsonb) returns int
language sql immutable as $$
  select (select count(*) from jsonb_object_keys(case when jsonb_typeof(p) = 'object' then p else '{}' end))::int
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

-- ---------- v21: ustozlar natijasi (faqat bosh admin) ----------
-- Ustozlarning XP, ketma-ketlik, oxirgi kirish va tugatgan darslari. O'quvchi ham, oddiy ustoz ham buni chaqira olmaydi.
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


-- ---------- v10: Olimpiada sertifikati ----------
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

-- ---------- v11: XP do'koni va jonlar boshqaruvi (4000 XP = 1 jon, ko'pi bilan 15 ta) ----------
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


-- ---------------------------------------------------------------------
-- v13: bosh admin o'quvchi, o'qituvchi va adminlarning parolini ko'ra oladi
-- Parol tekshirish uchun avvalgidek bcrypt (pass_hash) ishlatiladi.
-- Qo'shimcha ravishda parol shifrlangan holda (pass_view) saqlanadi; kalit km.secrets da,
-- zaxira nusxaga chiqmaydi. Ochiq ko'rinishda faqat km_admin_pw_list (bosh admin) beradi.
-- Eski parollar: foydalanuvchi keyingi safar to'g'ri kirganda yoki parol tiklanganda saqlanadi.
-- ---------------------------------------------------------------------
alter table km.users add column if not exists pass_view bytea;

create table if not exists km.secrets (k text primary key, v text not null);
revoke all on km.secrets from public;
insert into km.secrets(k, v) values ('pw_key', encode(extensions.gen_random_bytes(32), 'hex')) on conflict (k) do nothing;

create or replace function km.pw_key() returns text
language sql stable set search_path = km, public as $$ select v from km.secrets where k = 'pw_key' $$;

-- Yangi parol xeshi; ochiq parol shu tranzaksiya uchun eslab qolinadi va trigger uni shifrlab saqlaydi
create or replace function km.pw_hash(p text) returns text
language plpgsql volatile set search_path = km, extensions, public as $$
begin
  perform set_config('km.pw', coalesce(p, ''), true);
  return crypt(p, gen_salt('bf', 8));
end $$;

create or replace function km.users_pw_view() returns trigger
language plpgsql set search_path = km, extensions, public as $$
declare p text := nullif(current_setting('km.pw', true), '');
begin
  if tg_op = 'UPDATE' and new.pass_hash is not distinct from old.pass_hash then return new; end if;
  if p is not null and new.pass_hash = crypt(p, new.pass_hash) then
    new.pass_view := pgp_sym_encrypt(p, km.pw_key());
  elsif tg_op = 'UPDATE' then
    new.pass_view := null;  -- parol noma'lum usulda o'zgardi: eskisi endi noto'g'ri
  end if;
  return new;
end $$;

drop trigger if exists users_pw_view on km.users;
create trigger users_pw_view before insert or update of pass_hash on km.users
  for each row execute function km.users_pw_view();

-- Bosh admin uchun: {foydalanuvchi_id: parol}
create or replace function public.km_admin_pw_list(p_token text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'owner');
begin
  return coalesce((select jsonb_object_agg(u.id, pgp_sym_decrypt(u.pass_view, km.pw_key()))
                     from km.users u where u.pass_view is not null), '{}');
end $$;

-- ---------------------------------------------------------------------
-- v14: javoblar jurnali (o'quv tahlili va adaptiv model uchun)
-- Har bir test javobi va har bir kod tekshiruvi alohida qator bo'lib yoziladi.
-- Supabase → SQL Editor → shu faylni joylashtiring → Run. Qayta ishga tushirish xavfsiz.
--
-- Tadqiqotga faqat yozma rozilik olingan o'quvchilar chiqadi (users.research_at),
-- ism va login o'rniga taxallus kod beriladi: select * from km.jurnal_export();
-- Ustunlar izohi: docs/JURNAL.md
-- ---------------------------------------------------------------------
create table if not exists km.responses (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  eid text not null,                 -- brauzer bergan yozuv raqami: qayta yuborilganda takror yozilmaydi
  run text,                          -- bitta test yechish yoki bitta mashq ochilishi
  kind text not null check (kind in ('test', 'review', 'code')),
  grade int,                         -- javob paytidagi sinf
  lesson text not null,
  item text not null,
  attempt int not null,
  correct boolean not null,
  answer text,
  pos int,
  ms int,
  away boolean not null default false,
  helped boolean not null default false,
  at timestamptz not null,
  saved_at timestamptz not null default now(),
  unique (user_id, eid)
);
create index if not exists responses_user_idx on km.responses(user_id, saved_at);
create index if not exists responses_item_idx on km.responses(lesson, item);
alter table km.responses enable row level security;
revoke all on km.responses from public;

-- Tadqiqotga yozma rozilik olingan sana (bo'sh = rozilik yo'q)
alter table km.users add column if not exists research_at timestamptz;

-- O'quvchi o'chirilsa, javoblari ham o'chadi. Tekshiruv tranzaksiya oxirida bajariladi:
-- "Zaxiradan tiklash" foydalanuvchilarni o'chirib qayta yozadi, jurnal bunda saqlanib qolishi kerak.
create or replace function km.responses_gc() returns trigger
language plpgsql security definer set search_path = km, public as $$
begin
  if not exists (select 1 from km.users where id = old.id) then delete from km.responses where user_id = old.id; end if;
  return null;
end $$;
drop trigger if exists responses_gc on km.users;
create constraint trigger responses_gc after delete on km.users
  deferrable initially deferred for each row execute function km.responses_gc();

create or replace function km.to_int(t text, lo int, hi int) returns int
language sql immutable as $$
  select case when t ~ '^-?[0-9]{1,15}(\.[0-9]+)?$' then least(hi, greatest(lo, t::numeric))::int end
$$;

-- p_rows: [{e, r, k, l, i, n, c, a, p, ms, w, h, ago}, ...]; ago = javobdan beri o'tgan ms
-- (o'quvchi kompyuterining soati noto'g'ri bo'lsa ham vaqt to'g'ri chiqadi). Noto'g'ri qatorlar tashlab ketiladi.
create or replace function public.km_log_responses(p_token text, p_rows jsonb) returns int
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token); n int; g int;
begin
  if v.role <> 'student' then return 0; end if;
  if jsonb_typeof(p_rows) is distinct from 'array' or jsonb_array_length(p_rows) > 100 then perform km.fail('Jurnal formati noto''g''ri'); end if;
  if (select count(*) from km.responses where user_id = v.id and saved_at > now() - interval '1 day') >= 5000 then return 0; end if;
  select c.grade into g from km.classes c where c.id = v.class_id;
  insert into km.responses(user_id, eid, run, kind, grade, lesson, item, attempt, correct, answer, pos, ms, away, helped, at)
  select v.id, x->>'e', left(x->>'r', 40), x->>'k', g, x->>'l', x->>'i', coalesce(km.to_int(x->>'n', 1, 1000), 1),
         (x->>'c') = 'true', left(x->>'a', 60), km.to_int(x->>'p', 1, 1000), km.to_int(x->>'ms', 0, 86400000),
         coalesce(x->>'w', '') = 'true', coalesce(x->>'h', '') = 'true',
         now() - coalesce(km.to_int(x->>'ago', 0, 2147483647), 0) * interval '1 millisecond'
    from jsonb_array_elements(p_rows) x
   where jsonb_typeof(x) = 'object' and x->>'e' ~ '^[a-z0-9-]{6,40}$' and x->>'k' in ('test', 'review', 'code')
     and x->>'l' ~ '^[A-Za-z0-9_-]{1,40}$' and x->>'i' ~ '^[A-Za-z0-9_-]{1,40}$' and x->>'c' in ('true', 'false')
  on conflict do nothing;
  get diagnostics n = row_count;
  return n;
end $$;

-- Tadqiqot uchun eksport: faqat rozilik berilganlar, ism/login/id o'rniga taxallus. Faqat SQL Editor'dan ishlaydi.
create table if not exists km.secrets (k text primary key, v text not null);
revoke all on km.secrets from public;
insert into km.secrets(k, v) values ('jurnal_key', encode(extensions.gen_random_bytes(32), 'hex')) on conflict (k) do nothing;

create or replace function km.jurnal_export()
returns table (student text, grade int, run text, kind text, lesson text, item text, attempt int, correct int, answer text, pos int, ms int, away int, helped int, at timestamptz)
language sql stable set search_path = km, extensions, public as $$
  select left(encode(hmac(r.user_id::text, (select s.v from km.secrets s where s.k = 'jurnal_key'), 'sha256'), 'hex'), 12),
         r.grade, r.run, r.kind, r.lesson, r.item, r.attempt, r.correct::int, r.answer, r.pos, r.ms, r.away::int, r.helped::int, r.at
    from km.responses r join km.users u on u.id = r.user_id
   where u.role = 'student' and u.research_at is not null
   order by 1, r.at, r.id
$$;


-- Faqat km_* funksiyalari tashqaridan chaqiriladi; ichki km.* funksiyalar yopiq
revoke all on all functions in schema km from public;

-- Sayt (anon/publishable kalit) faqat public.km_* funksiyalarini chaqira olsin.
-- Yangi Supabase loyihalarida bu ruxsat avtomatik berilmasligi mumkin, shuning uchun aniq beramiz.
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

-- ---------------------------------------------------------------------
-- v17: viktorinaga mehmon kirishi (login va parolsiz, faqat PIN va ism bilan)
-- Mehmon — vaqtinchalik "guest" foydalanuvchi. U faqat viktorinada o'ynay oladi:
-- o'yinga kirish, javob berish, qahramon, yordamlar va o'z hisoboti. Boshqa hamma funksiya unga yopiq.
-- Mehmonlar 2 kundan keyin o'zi o'chadi.
-- Muhim: v15 yoki v16 faylini qayta ishga tushirsangiz, keyin shu faylni ham yana bir marta Run qiling.
-- ---------------------------------------------------------------------
alter table km.users drop constraint if exists users_role_check;
alter table km.users add constraint users_role_check check (role in ('admin', 'teacher', 'student', 'guest'));

-- p_role = 'any': mehmon ham o'ta oladi. Qolgan hamma joyda mehmon tokeni sessiya emas deb hisoblanadi.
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

-- O'yinchi ishlatadigan funksiyalar mehmonni ham qabul qiladi (boshlovchi funksiyalari — yo'q)
do $$
declare f record;
begin
  for f in select p.oid from pg_proc p join pg_namespace n on n.oid = p.pronamespace
            where n.nspname = 'public' and p.proname in ('km_me', 'km_game_join', 'km_game_state', 'km_game_answer', 'km_game_avatar', 'km_game_power', 'km_game_report', 'km_game_image') loop
    execute replace(pg_get_functiondef(f.oid), 'km.auth(p_token)', 'km.auth(p_token, ''any'')');
  end loop;
end $$;

-- PIN va ism bilan kirish: mehmon yaratiladi, o'yinga qo'shiladi va token qaytadi
create or replace function public.km_game_join_guest(p_pin text, p_name text) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare g km.games; nm text := regexp_replace(trim(coalesce(p_name, '')), '\s+', ' ', 'g'); u km.users; t text; tn int;
begin
  delete from km.users where role = 'guest' and created_at < now() - interval '2 days';
  if length(nm) < 2 or length(nm) > 24 then perform km.fail('Ismingiz 2–24 belgidan iborat bo''lsin'); end if;
  if nm ~ '[<>&"[:cntrl:]]' then perform km.fail('Ismda < > & " belgilari bo''lmasin'); end if;
  select * into g from km.games where pin = regexp_replace(coalesce(p_pin, ''), '\D', '', 'g') and ended_at is null;
  if not found then perform km.fail('Bunday PIN bilan o''yin topilmadi. Raqamlarni tekshiring.'); end if;
  if g.state = 'end' then perform km.fail('O''yin tugagan'); end if;
  if g.locked then perform km.fail('O''yin qulflangan: yangi o''yinchi qabul qilinmaydi. Boshlovchiga ayting.'); end if;
  if (select count(*) from km.game_players where game_id = g.id) >= 200 then perform km.fail('O''yinda joy qolmadi (200 o''yinchi)'); end if;
  if exists (select 1 from km.game_players p join km.users x on x.id = p.user_id where p.game_id = g.id and lower(x.full_name) = lower(nm)) then
    perform km.fail('Bu ism o''yinda bor. Familiyangizni yoki boshqa ism qo''shib yozing.'); end if;
  insert into km.users(role, login, pass_hash, full_name)
    values ('guest', 'mehmon-' || encode(gen_random_bytes(6), 'hex'), crypt(encode(gen_random_bytes(16), 'hex'), gen_salt('bf')), nm) returning * into u;
  t := encode(gen_random_bytes(24), 'hex');
  insert into km.sessions(token, user_id, expires_at) values (t, u.id, now() + interval '1 day');
  tn := coalesce((g.settings->>'teams')::int, 0);
  insert into km.game_players(game_id, user_id, team) values (g.id, u.id, case when tn > 0 then km.next_team(g.id, tn) end);
  return jsonb_build_object('token', t, 'user', km.user_json(u), 'id', g.id, 'title', g.title);
end $$;

-- v18: Bilim tahlili (o'qituvchi paneli)
-- Bitta guruh o'quvchilarining dars testlaridagi BIRINCHI javoblarini qaytaradi:
-- keyingi urinishlarda to'g'ri javob ko'rsatilgan bo'ladi, ular bilimni o'lchamaydi.
-- Oldin v14_jurnal.sql o'rnatilgan bo'lishi kerak.
-- Supabase → SQL Editor → shu faylni joylashtiring → Run. Qayta ishga tushirish xavfsiz.
-- ---------------------------------------------------------------------
-- rows: [[o'quvchi tartibi, dars, savol, to'g'ri (1/0), tanlangan javob xeshi, ms yoki null, vaqt (sekund)], ...] vaqt tartibida
create or replace function public.km_admin_knowledge(p_token text, p_group uuid) returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'admin'); lim constant int := 30000;
begin
  if p_group is null then perform km.fail('Guruh topilmadi'); end if;
  perform km.chk_group(v, p_group);
  return (
    with st as (
      select u.id, u.full_name, row_number() over (order by u.full_name, u.id) - 1 as k
        from km.group_students(array[p_group]) u
    ), firsts as (
      select distinct on (r.user_id, r.lesson, r.item) st.k, r.id, r.lesson, r.item, r.correct, r.answer, r.ms, r.away, r.at
        from km.responses r join st on st.id = r.user_id
       where r.kind = 'test' and r.attempt = 1
       order by r.user_id, r.lesson, r.item, r.at, r.id
    ), cut as (select * from firsts order by at desc, id desc limit lim)
    select jsonb_build_object(
      'students', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'n', full_name) order by k) from st), '[]'),
      'rows', coalesce((select jsonb_agg(jsonb_build_array(k, lesson, item, correct::int, answer, case when away then null else ms end, extract(epoch from at)::bigint) order by at, id) from cut), '[]'),
      'cut', (select count(*) from firsts) > lim));
end $$;

do $$
declare r text;
begin
  revoke all on function public.km_admin_knowledge(text, uuid) from public;
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('grant execute on function public.km_admin_knowledge(text, uuid) to %I', r);
    end if;
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- v19: Moslashuvchan mashq (o'quvchi uchun)
-- Oldin v14_jurnal.sql o'rnatilgan bo'lishi kerak.
-- Supabase → SQL Editor → shu faylni joylashtiring → Run. Qayta ishga tushirish xavfsiz, javoblar o'chmaydi.
-- Muhim: v14 faylini qayta ishga tushirsangiz, keyin shu faylni ham yana bir marta Run qiling.
-- ---------------------------------------------------------------------
-- Jurnalga yangi tur: adapt = model tanlagan savolga javob
alter table km.responses drop constraint if exists responses_kind_check;
alter table km.responses add constraint responses_kind_check check (kind in ('test', 'review', 'code', 'adapt'));

create or replace function public.km_log_responses(p_token text, p_rows jsonb) returns int
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token); n int; g int;
begin
  if v.role <> 'student' then return 0; end if;
  if jsonb_typeof(p_rows) is distinct from 'array' or jsonb_array_length(p_rows) > 100 then perform km.fail('Jurnal formati noto''g''ri'); end if;
  if (select count(*) from km.responses where user_id = v.id and saved_at > now() - interval '1 day') >= 5000 then return 0; end if;
  select c.grade into g from km.classes c where c.id = v.class_id;
  insert into km.responses(user_id, eid, run, kind, grade, lesson, item, attempt, correct, answer, pos, ms, away, helped, at)
  select v.id, x->>'e', left(x->>'r', 40), x->>'k', g, x->>'l', x->>'i', coalesce(km.to_int(x->>'n', 1, 1000), 1),
         (x->>'c') = 'true', left(x->>'a', 60), km.to_int(x->>'p', 1, 1000), km.to_int(x->>'ms', 0, 86400000),
         coalesce(x->>'w', '') = 'true', coalesce(x->>'h', '') = 'true',
         now() - coalesce(km.to_int(x->>'ago', 0, 2147483647), 0) * interval '1 millisecond'
    from jsonb_array_elements(p_rows) x
   where jsonb_typeof(x) = 'object' and x->>'e' ~ '^[a-z0-9-]{6,40}$' and x->>'k' in ('test', 'review', 'code', 'adapt')
     and x->>'l' ~ '^[A-Za-z0-9_-]{1,40}$' and x->>'i' ~ '^[A-Za-z0-9_-]{1,40}$' and x->>'c' in ('true', 'false')
  on conflict do nothing;
  get diagnostics n = row_count;
  return n;
end $$;

-- O'quvchining o'z javoblari va shu darslardagi savollarning umumiy qiyinligi.
-- p_lessons: brauzer biladigan, jurnaldan oldin yechilgan darslar.
-- rows: [[dars, savol, 1/0, 1 = mashqda berilgan, vaqt (sekund)], ...] vaqt tartibida.
-- items: [[dars, savol, nechta o'quvchi, nechtasi to'g'ri], ...] faqat kamida 5 o'quvchi javob berganlari (boshqalarning ismi yoki javobi chiqmaydi).
create or replace function public.km_practice(p_token text, p_lessons text[] default '{}') returns jsonb
language plpgsql security definer set search_path = km, extensions, public as $$
declare v km.users := km.auth(p_token, 'student'); ls text[];
begin
  select array(select distinct r.lesson from km.responses r where r.user_id = v.id and r.kind in ('test', 'adapt')
               union select l from unnest(p_lessons[1:300]) l) into ls;
  return (
    with own as (
      (select distinct on (lesson, item) lesson, item, correct, 0 as k, at, id from km.responses
        where user_id = v.id and kind = 'test' and attempt = 1 order by lesson, item, at, id)
      union all
      select lesson, item, correct, 1, at, id from km.responses where user_id = v.id and kind = 'adapt' and attempt = 1
    ), cut as (select * from own order by at desc, id desc limit 5000),
    firsts as (
      select distinct on (lesson, item, user_id) lesson, item, correct from km.responses
       where lesson = any(ls) and kind = 'test' and attempt = 1 order by lesson, item, user_id, at, id
    ), it as (select lesson, item, count(*) as n, count(*) filter (where correct) as ok from firsts group by 1, 2 having count(*) >= 5)
    select jsonb_build_object(
      'rows', coalesce((select jsonb_agg(jsonb_build_array(lesson, item, correct::int, k, extract(epoch from at)::bigint) order by at, id) from cut), '[]'),
      'items', coalesce((select jsonb_agg(jsonb_build_array(lesson, item, n, ok)) from it), '[]')));
end $$;

do $$
declare r text;
begin
  revoke all on function public.km_practice(text, text[]) from public;
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('grant execute on function public.km_practice(text, text[]) to %I', r);
    end if;
  end loop;
end $$;

-- API (PostgREST) yangi funksiyalarni darhol ko'rsin
notify pgrst, 'reload schema';
