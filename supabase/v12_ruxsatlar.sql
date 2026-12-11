-- ---------------------------------------------------------------------
-- v12: "permission denied for function km_..." xatosini tuzatish
-- Sayt (anon / authenticated) barcha public.km_* funksiyalarini chaqira olsin.
-- Supabase yangi funksiyalarga bu ruxsatni avtomatik bermasligi mumkin,
-- shuning uchun hammasiga qayta beramiz va keyingilari uchun ham oldindan yoqamiz.
-- Ma'lumotlarga tegmaydi, xohlagancha qayta ishga tushirish mumkin.
-- ---------------------------------------------------------------------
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
      -- Keyin yaratiladigan funksiyalar ham avtomatik ochiq bo'lsin
      execute format('alter default privileges in schema public grant execute on functions to %I', r);
    end if;
  end loop;
end $$;

notify pgrst, 'reload schema';

-- Tekshiruv: ikkala ustun ham "true" bo'lishi kerak
select has_function_privilege('anon', 'public.km_admin_overview(text)', 'execute') as anon_ok,
       has_function_privilege('authenticated', 'public.km_admin_overview(text)', 'execute') as auth_ok;
