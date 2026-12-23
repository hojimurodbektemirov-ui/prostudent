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

notify pgrst, 'reload schema';
