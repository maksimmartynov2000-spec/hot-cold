-- Переход на 069 (десять миров): база в том виде, какой она была до неё — игроки
-- в удалённых мирах, выплаты по прежним ставкам. Потом run.sh применяет 069 дважды,
-- а upgrade_069_after.sql проверяет, что стёрлось, что осталось и какая доплата
insert into students(username, pin_hash) values
  ('Ада', extensions.crypt('1234', extensions.gen_salt('bf'))),
  ('Боря', extensions.crypt('1234', extensions.gen_salt('bf'))),
  ('Вера', extensions.crypt('1234', extensions.gen_salt('bf')));
-- Ада: 30 миров, первые 12 — целиком на ★★★; Боря: 13 соперников; Вера не играла
update students set adventure = 300, adventure_stars = repeat('3', 120) || repeat('1', 180) where username = 'Ада';
update students set adventure = 13, adventure_stars = '2222222222111' where username = 'Боря';
select adventure_wallet('Ада'), adventure_wallet('Боря');
select achievements_sync('Ада'), achievements_sync('Боря');
do $$ begin
  if set_avatar('Ада', '1234', 'adv-300') <> 'adv-300' then raise exception 'ОШИБКА: подготовка, иконка'; end if;
  if set_avatar('Боря', '1234', '🧙') <> '🧙' then raise exception 'ОШИБКА: подготовка, иконка'; end if;
  -- По прежним ставкам: 540 звёзд × 10, 30 боссов × 3, 12 миров × 5; 23 × 10 и 3
  if (select coins || '/' || gems from wallet where username = 'Ада') <> '5400/150'
     or (select coins || '/' || gems from wallet where username = 'Боря') <> '230/3' then
    raise exception 'ОШИБКА: подготовка, кошелёк % %', (select coins || '/' || gems from wallet where username = 'Ада'),
      (select coins || '/' || gems from wallet where username = 'Боря');
  end if;
  if not exists (select 1 from achievements where username = 'Ада' and code = 'adv_worlds_25') then raise exception 'ОШИБКА: подготовка, достижения'; end if;
end $$;
