-- Проверка миграции 070_shop_big.txt.
-- Вставить целиком в Supabase → SQL Editor → Run. Ничего не меняет, только читает.
-- В колонке «итог» должно быть ✔ у каждой строки.

with fn as (
  select p.proname as name, p.prosrc as src
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public'
),
checks(nn, what, ok) as (values
  (1, 'новые товары: 8 мест, 6 стилей боя, 8 наборов наклеек, живые рамки, градусники, эффекты победы',
      (select count(*) from shop_catalog()) = 168
      and (select count(*) from shop_catalog() where kind = 'place') = 8
      and (select count(*) from shop_catalog() where kind = 'board') = 6
      and (select count(*) from shop_catalog() where kind = 'sticker') = 8
      and (select count(*) from shop_catalog() where kind = 'frame') = 14
      and (select count(*) from shop_catalog() where kind = 'thermo') = 8
      and (select count(*) from shop_catalog() where kind = 'winfx') = 10),
  (2, 'наборы: ледяной, сладкий, морской и космический; каждая вещь продаётся и в валюте набора',
      (select count(*) from shop_bundles()) = 12
      and (select count(*) from shop_bundles() where code in ('set_ice', 'set_candy', 'set_sea', 'set_space')) = 4
      and not exists (select 1 from shop_bundles() b cross join lateral unnest(b.items) as it(item)
                        left join shop_catalog() c on c.kind || ':' || c.code = it.item
                       where c.kind is null or (b.currency = 'coins' and c.coins = 0) or (b.currency = 'gems' and c.gems = 0))),
  (3, 'место и стиль боя запоминаются, купленное можно хранить',
      (select count(*) from information_schema.columns where table_schema = 'public' and table_name = 'students' and column_name in ('place', 'board')) = 2
      and exists (select 1 from pg_constraint where conname = 'cosmetic_kind' and pg_get_constraintdef(oid) like '%place%'
                  and pg_get_constraintdef(oid) like '%board%' and pg_get_constraintdef(oid) like '%sticker%')
      and exists (select 1 from fn where name = 'my_look' and src like '%s.place%' and src like '%s.board%')
      and exists (select 1 from fn where name = 'shop_buy' and src like '%set place%' and src like '%set board%')
      and exists (select 1 from fn where name = 'shop_buy_bundle' and src like '%set place%' and src like '%set board%')),
  (4, 'наклейки отправляются в партии и в переписке',
      sticker_pack('st-owl-win') = 'owl' and sticker_pack('st-owl-nope') is null and sticker_pack('owl') is null
      and exists (select 1 from fn where name = 'send_phrase' and src like '%sticker_pack%')
      and exists (select 1 from fn where name = 'send_friend_phrase' and src like '%sticker_pack%')),
  (5, 'права: игра может выбрать место и стиль, внутреннее закрыто',
      has_function_privilege('anon', to_regprocedure('set_place(text,text,text)'), 'execute')
      and has_function_privilege('anon', to_regprocedure('set_board(text,text,text)'), 'execute')
      and not has_function_privilege('anon', to_regprocedure('sticker_pack(text)'), 'execute')
      and not has_function_privilege('anon', to_regprocedure('shop_deals_today(text)'), 'execute'))
)
select nn as "№",
       case when ok then '✔' else '✘ НЕ ПРИМЕНЕНО' end as "итог",
       what as "проверка"
from checks
union all
select 99, case when (select bool_and(ok) from checks) then '✔ МИГРАЦИЯ НА МЕСТЕ'
                else '✘ ЕСТЬ ПРОБЕЛЫ' end, 'итого'
order by 1;
