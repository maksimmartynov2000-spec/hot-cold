-- Проверка миграции 059_adventure_50_worlds.txt.
-- Вставить целиком в Supabase → SQL Editor → Run. Ничего не меняет, только читает.
-- В колонке «итог» должно быть ✔ у каждой строки.
-- Число миров потом стало десять (069), поэтому здесь — только то, что осталось.

with fn as (
  select p.proname as name, p.prosrc as src
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public'
),
checks(nn, what, ok) as (values
  (1, 'прогресс и звёзды ограничены',
      exists (select 1 from pg_constraint where conname = 'student_adventure_range')
      and exists (select 1 from pg_constraint where conname = 'student_adventure_stars')),
  (2, 'иконки боссов: первые пять прежние, дальше портреты',
      (adventure_icons())[1:5] = array['🧙','🦍','🦑','🐲','🛸']
      and (adventure_icons())[6] = 'adv-60'),
  (3, 'портреты соперников adv-01 … adv-100 и дальше',
      coalesce(array_length(adventure_char_icons(), 1), 0) >= 100 and (adventure_char_icons())[100] = 'adv-100'),
  (4, 'миры считаются после пятого',
      adventure_worlds(100) = 10 and adventure_gold_worlds(repeat('3', 100)) = 10),
  (5, 'сохранение и победа на месте',
      exists (select 1 from fn where name = 'adventure_save')
      and exists (select 1 from fn where name = 'adventure_sync')
      and exists (select 1 from fn where name = 'adventure_result')),
  (6, 'достижения за 10 миров и 300 звёзд',
      achievement_codes() @> array['adv_stars_300', 'adv_worlds_10', 'adv_gold_10'])
)
select nn as "№",
       case when ok then '✔' else '✘ НЕ ПРИМЕНЕНО' end as "итог",
       what as "проверка"
from checks
union all
select 99, case when (select bool_and(ok) from checks) then '✔ МИГРАЦИЯ НА МЕСТЕ'
                else '✘ ЕСТЬ ПРОБЕЛЫ' end, 'итого'
order by 1;
