\set ON_ERROR_STOP on
\pset format unaligned
\pset tuples_only on

-- Магазин 3.0 (миграция 070): места питомца, стили боя, наклейки с питомцами,
-- живые рамки, наборы одной темы. Откатывается в конце
begin;

\echo === подготовка
do $$ begin
  update students set failed_logins = 0, locked_until = null, pet = null, thermo = null, winfx = null, place = null, board = null, tz = 'Pacific/Pago_Pago'
   where username in ('Лев', 'Кира', 'Максим');
  delete from wallet_log where username in ('Лев', 'Кира', 'Максим');
  delete from wallet where username in ('Лев', 'Кира', 'Максим');
  delete from cosmetics where username in ('Лев', 'Кира', 'Максим');
  delete from shop_deals where username in ('Лев', 'Кира', 'Максим');
  insert into wallet(username, coins, gems) values ('Лев', 5000, 200), ('Кира', 100, 0), ('Максим', 2000, 30);
end $$;
\echo ok

\echo === 1. наклейки в игре и в базе одни и те же: набор и эмоция
create temp table js_stk(kind text, code text);
\copy js_stk from 'say_codes_js.csv' with (format csv, header true)
do $$ begin
  if (select array_agg(code) from js_stk where kind = 'mood') <> sticker_moods() then raise exception 'ОШИБКА: эмоции в игре и в базе разные'; end if;
  if exists (select 1 from shop_catalog() s where s.kind = 'sticker' and not exists (select 1 from shop_catalog() p where p.kind = 'pet' and p.code = s.code)) then
    raise exception 'ОШИБКА: наклейки без питомца';
  end if;
  if sticker_pack('st-dragon-sad') is distinct from 'dragon' or sticker_pack('st-dragon-') is not null or sticker_pack('st-lion-hi') is not null
     or sticker_pack('hi') is not null or sticker_pack(null) is not null then raise exception 'ОШИБКА: sticker_pack'; end if;
end $$;
\echo ok

\echo === 2. место и стиль боя: первый купленный — сразу выбран, второй — нет; чужого не выбрать, вернуть как было можно
do $$
declare k text; a text; b text; no text;
begin
  foreach k in array array['place', 'board'] loop
    if k = 'place' then a := 'treehouse'; b := 'island'; no := 'space'; else a := 'wood'; b := 'ice'; no := 'lava'; end if;
    perform shop_buy('Лев', '1234', k, a);
    if my_look('Лев', '1234')->>k is distinct from a then raise exception 'ОШИБКА: % не выбран сразу', k; end if;
    perform shop_buy('Лев', '1234', k, b);
    if my_look('Лев', '1234')->>k is distinct from a then raise exception 'ОШИБКА: второй % сменил первый', k; end if;
    begin
      if k = 'place' then perform set_place('Лев', '1234', no); else perform set_board('Лев', '1234', no); end if;
      raise exception 'ОШИБКА: чужой %', k;
    exception when others then if sqlerrm not like '%' || k || '_locked%' then raise; end if;
    end;
    if k = 'place' then perform set_place('Лев', '1234', b); else perform set_board('Лев', '1234', b); end if;
    if my_look('Лев', '1234')->>k is distinct from b then raise exception 'ОШИБКА: % не сменился', k; end if;
    if k = 'place' then perform set_place('Лев', '1234', null); else perform set_board('Лев', '1234', null); end if;
    if my_look('Лев', '1234')->>k is not null then raise exception 'ОШИБКА: % не снялся', k; end if;
    begin
      if k = 'place' then perform set_place('Лев', '0000', a); else perform set_board('Лев', '0000', a); end if;
      raise exception 'ОШИБКА: % без PIN', k;
    exception when others then if sqlerrm not like '%auth_failed%' then raise; end if;
    end;
  end loop;
  -- 300 + 350 + 150 + 250, скидки дня могли сделать дешевле, но не дороже
  if (select coins from wallet where username = 'Лев') < 3950 then raise exception 'ОШИБКА: списано больше цены'; end if;
end $$;
\echo ok

\echo === 3. наборы одной темы: скидка, место и стиль выбраны сразу, космический — за кристаллы
do $$
declare r jsonb;
begin
  r := shop_buy_bundle('Максим', '1111', 'set_ice');
  if (r->>'paid')::int <> 800 or (select coins from wallet where username = 'Максим') <> 1200 then raise exception 'ОШИБКА: ледяной %', r; end if;
  if (select place || board from students where username = 'Максим') is distinct from 'iglooice' then raise exception 'ОШИБКА: набор не выбран'; end if;
  if not cosmetic_has('Максим', 'frame', 'snow') then raise exception 'ОШИБКА: рамки из набора нет'; end if;
  if shop_bundle_price('Лев', 'set_space') <> 49 then raise exception 'ОШИБКА: космический %', shop_bundle_price('Лев', 'set_space'); end if;
  begin
    perform shop_buy_bundle('Максим', '1111', 'set_space');
    raise exception 'ОШИБКА: набор без кристаллов';
  exception when others then if sqlerrm not like '%not_enough%' then raise; end if;
  end;
  r := shop_buy_bundle('Лев', '1234', 'set_space');
  if (r->>'gems')::int <> 151 then raise exception 'ОШИБКА: списано за космический %', r; end if;
  -- Остров уже есть: морской набор — за градусник и рамку, 600 → 480
  if shop_bundle_price('Лев', 'set_sea') <> 480 then raise exception 'ОШИБКА: морской %', shop_bundle_price('Лев', 'set_sea'); end if;
end $$;
\echo ok

\echo === 4. наклейка в партии: только из своего набора, доходит до друга
do $$
declare mid bigint; bad text;
begin
  delete from matches;
  perform shop_buy('Лев', '1234', 'sticker', 'owl');
  insert into matches(p0, p1, status, range_min, range_max) values ('Лев', 'Кира', 'active', 1, 100) returning id into mid;
  if not send_phrase('Лев', '1234', mid, 'st-owl-win') then raise exception 'ОШИБКА: своя наклейка'; end if;
  if match_state('Кира', '4321', mid)->'chat' @> '[{"code": "st-owl-win"}]' is not true then
    raise exception 'ОШИБКА: друг не видит наклейку %', match_state('Кира', '4321', mid)->'chat';
  end if;
  begin
    perform send_phrase('Кира', '4321', mid, 'st-owl-win');
    raise exception 'ОШИБКА: чужая наклейка';
  exception when others then if sqlerrm not like '%phrase_locked%' then raise; end if;
  end;
  foreach bad in array array['st-owl-nope', 'st-', 'st-lion-hi'] loop
    begin
      perform send_phrase('Лев', '1234', mid, bad);
      raise exception 'ОШИБКА: такой наклейки нет: %', bad;
    exception when others then if sqlerrm not like '%bad_phrase%' then raise; end if;
    end;
  end loop;
  begin
    perform send_phrase('Лев', '1234', mid, null);
    raise exception 'ОШИБКА: пустая фраза';
  exception when others then if sqlerrm not like '%bad_phrase%' then raise; end if;
  end;
  if not send_phrase('Лев', '1234', mid, 'hi') then raise exception 'ОШИБКА: обычная фраза'; end if;
end $$;
\echo ok

\echo === 5. наклейка в переписке с другом
do $$
declare th jsonb;
begin
  delete from friend_chat; delete from friend_chat_read;
  if friend_status('Лев', 'Кира') is distinct from 'friend' then
    perform send_friend_request('Лев', '1234', 'Кира');
    if friend_status('Лев', 'Кира') is distinct from 'friend' then perform respond_friend_request('Кира', '4321', 'Лев', true); end if;
  end if;
  perform send_friend_phrase('Лев', '1234', 'Кира', 'st-owl-love');
  th := friend_thread('Кира', '4321', 'Лев');
  if th->'messages'->0->>'code' is distinct from 'st-owl-love' then raise exception 'ОШИБКА: наклейка не дошла %', th; end if;
  begin
    perform send_friend_phrase('Кира', '4321', 'Лев', 'st-owl-love');
    raise exception 'ОШИБКА: чужая наклейка в переписке';
  exception when others then if sqlerrm not like '%phrase_locked%' then raise; end if;
  end;
  begin
    perform send_friend_phrase('Лев', '1234', 'Кира', 'st-owl-hm');
    raise exception 'ОШИБКА: такой наклейки нет';
  exception when others then if sqlerrm not like '%bad_phrase%' then raise; end if;
  end;
  perform send_friend_phrase('Лев', '1234', 'Кира', 'play');
end $$;
\echo ok

rollback;
