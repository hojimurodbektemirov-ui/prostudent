-- v10: Olimpiadaga tayyorlov sertifikati
-- Shart: hamma 7 orol 3 yulduz bilan (21 ★) va chempion testi kamida 18 ball (bronza va undan yuqori)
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
do $$
declare f record; r text;
begin
  foreach r in array array['anon', 'authenticated'] loop
    if exists (select 1 from pg_roles where rolname = r) then
      for f in select p.oid::regprocedure as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace
               where n.nspname = 'public' and p.proname = 'km_olymp_cert' loop
        execute format('grant execute on function %s to %I', f.sig, r);
      end loop;
    end if;
  end loop;
end $$;

notify pgrst, 'reload schema';
