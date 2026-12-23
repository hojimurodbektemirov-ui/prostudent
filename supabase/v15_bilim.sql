-- ---------------------------------------------------------------------
-- v15: Bilim tahlili (o'qituvchi paneli)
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

notify pgrst, 'reload schema';
