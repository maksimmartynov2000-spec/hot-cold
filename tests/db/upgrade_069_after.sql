-- После 069 (её применили дважды): см. upgrade_069_before.sql
do $$
declare s students; r jsonb;
begin
  select * into s from students where username = 'Ада';
  if s.adventure <> 100 or s.adventure_stars <> repeat('3', 100) then raise exception 'ОШИБКА: прогресс Ады % %', s.adventure, s.adventure_stars; end if;
  if s.avatar <> 'adv-100' then raise exception 'ОШИБКА: иконка Ады %', s.avatar; end if;
  if (select adventure || adventure_stars || avatar from students where username = 'Боря') <> '132222222222111🧙' then raise exception 'ОШИБКА: Боря изменился'; end if;
  -- Доплата только за миры 1–10 и один раз: 300 × 10, 10 × 7 + 10 × 10; 23 × 10 и 7. Прежнее остаётся
  if (select coins || '/' || gems from wallet where username = 'Ада') <> '8400/320'
     or (select coins || '/' || gems from wallet where username = 'Боря') <> '460/10' then
    raise exception 'ОШИБКА: доплата % %', (select coins || '/' || gems from wallet where username = 'Ада'),
      (select coins || '/' || gems from wallet where username = 'Боря');
  end if;
  if exists (select 1 from gifts where username = 'Вера') then raise exception 'ОШИБКА: подарок без игр'; end if;
  -- Прежней игре подарок econ3 не показывается: подписи в ней старые
  if my_gift('Ада', '1234') is not null then raise exception 'ОШИБКА: подарок в прежней игре'; end if;
  if my_gift('Ада', '1234', 2) <> '{"code": "econ3", "coins": 3000, "gems": 170}'::jsonb then raise exception 'ОШИБКА: my_gift %', my_gift('Ада', '1234', 2); end if;
  -- Уже выплаченное второй раз не платится
  if adventure_wallet('Ада') <> '{"coins": 0, "gems": 0}'::jsonb or adventure_wallet('Боря') <> '{"coins": 0, "gems": 0}'::jsonb then
    raise exception 'ОШИБКА: выплата второй раз';
  end if;
  if exists (select 1 from achievements where code in ('adv_stars_600', 'adv_stars_1000', 'adv_stars_1500', 'adv_worlds_25', 'adv_worlds_50', 'adv_gold_25', 'adv_gold_50'))
     or not exists (select 1 from achievements where username = 'Ада' and code = 'adv_gold_10') then raise exception 'ОШИБКА: достижения'; end if;
  -- Телефон с прежней игрой: шлёт 300 соперников и победу над № 200 — без ошибок и без наград
  r := adventure_sync('Ада', '1234', 300, repeat('3', 300));
  if (r->>'done')::int <> 100 or length(r->>'stars') <> 100 or (r->>'coins')::int <> 0 then raise exception 'ОШИБКА: прежний телефон %', r; end if;
  r := adventure_result('Ада', '1234', 199, 3);
  if (r->>'done')::int <> 100 or (r->>'coins')::int <> 0 or (r->>'new')::int <> 0 then raise exception 'ОШИБКА: победа над удалённым %', r; end if;
  -- Вера начала играть уже по новым ставкам: повторная миграция ей ничего не доплатит
  r := adventure_result('Вера', '1234', 0, 3);
  if (r->>'coins')::int <> 60 then raise exception 'ОШИБКА: новая ставка %', r; end if;
end $$;
\ir ../../supabase/migrations/069_ten_worlds.txt
do $$ begin
  if (select coins || '/' || gems from wallet where username = 'Вера') <> '60/0' or exists (select 1 from gifts where username = 'Вера') then
    raise exception 'ОШИБКА: доплата игроку, которому платили по новым ставкам';
  end if;
end $$;
\echo переход на 069: ok
