-- Проверка миграции 069_ten_worlds.txt.
-- Вставить целиком в Supabase → SQL Editor → Run. Ничего не меняет, только читает.
-- В колонке «итог» должно быть ✔ у каждой строки.

with fn as (
  select p.proname as name, p.prosrc as src
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public'
),
checks(nn, what, ok) as (values
  (1, 'прогресс и звёзды миров 11–50 стёрты, дальше 100 соперников не записать',
      not exists (select 1 from students where adventure > 100 or length(adventure_stars) > 100)
      and exists (select 1 from pg_constraint where conname = 'student_adventure_range' and pg_get_constraintdef(oid) like '%100%'
                  and pg_get_constraintdef(oid) not like '%500%')
      and exists (select 1 from pg_constraint where conname = 'student_adventure_stars' and pg_get_constraintdef(oid) like '%<= 100%')),
  (2, 'иконки: боссы и соперники десяти миров, удалённых ни у кого нет',
      coalesce(array_length(adventure_icons(), 1), 0) = 10 and (adventure_icons())[10] = 'adv-100'
      and coalesce(array_length(adventure_char_icons(), 1), 0) = 100 and (adventure_char_icons())[100] = 'adv-100'
      and not exists (select 1 from students where avatar like 'adv-%' and not avatar = any (adventure_char_icons()))),
  (3, 'достижения, которых в десяти мирах не получить, убраны у всех',
      not (achievement_codes() && array['adv_stars_600', 'adv_stars_1000', 'adv_stars_1500', 'adv_worlds_25', 'adv_worlds_50', 'adv_gold_25', 'adv_gold_50'])
      and not exists (select 1 from achievements where not code = any (achievement_codes()))),
  (4, 'награды: 20 🪙 за звезду, 10 💎 за босса, 15 💎 за мир на ★★★',
      exists (select 1 from fn where name = 'adventure_wallet' and src like '%20 * (cur - paid)%' and src like '%g := g + 10;%' and src like '%g := g + 15;%')),
  (5, 'подарок-перерасчёт выдан и ждёт в игре',
      not exists (select 1 from wallet w where wallet_person(w.username) and w.adv_paid ~ '[1-3]'
                  and not exists (select 1 from gifts g where g.username = w.username and g.code = 'econ3')
                  and w.updated_at < (select min(created_at) from gifts where code = 'econ3'))
      and to_regprocedure('my_gift(text,text)') is null and to_regprocedure('my_gift(text,text,int)') is not null
      and has_function_privilege('anon', to_regprocedure('my_gift(text,text,int)'), 'execute')
      and not has_function_privilege('anon', to_regprocedure('econ3_gift()'), 'execute'))
)
select nn as "№",
       case when ok then '✔' else '✘ НЕ ПРИМЕНЕНО' end as "итог",
       what as "проверка"
from checks
union all
select 99, case when (select bool_and(ok) from checks) then '✔ МИГРАЦИЯ НА МЕСТЕ'
                else '✘ ЕСТЬ ПРОБЕЛЫ' end, 'итого'
union all
select 100, (select count(*) from gifts where code = 'econ3')::text, 'сколько игроков получили подарок'
order by 1;
