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

revoke all on function km.responses_gc() from public;
revoke all on function km.to_int(text, int, int) from public;
revoke all on function km.jurnal_export() from public;
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      execute format('grant execute on function public.km_log_responses(text, jsonb) to %I', r);
    end if;
  end loop;
end $$;

notify pgrst, 'reload schema';
