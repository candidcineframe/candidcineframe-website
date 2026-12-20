-- GLO online store (www.candidcineframe.com/online) — Supabase setup.
-- Applied to project glo-studio (ajwmbvwpyaojattengty) as migration "glo_online_store".
-- The public site never reads or writes public.docs directly. It only calls these
-- SECURITY DEFINER functions, which re-check everything and work out prices from the
-- catalogue (co/gd/cfg/items). Staff and HR paths are never touched.

-- Photo uploads: public bucket, unguessable folder per order (t/<24 random chars>/...).
-- Anyone may upload images into such a folder; nobody can list the bucket.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('web-orders', 'web-orders', true, 52428800,
        array['image/jpeg','image/png','image/webp','image/heic','image/heif','image/gif','image/tiff'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "web order uploads" on storage.objects;
create policy "web order uploads" on storage.objects for insert to anon, authenticated
  with check (bucket_id = 'web-orders' and name ~ '^t/[a-z0-9]{24}/[A-Za-z0-9._-]{1,120}$');

-- Opening hours in minutes after midnight (Colombo). Sunday and holidays 10–6, else 9–7.
create or replace function public.glo_hours(d date)
returns int[] language sql stable security definer set search_path = public as $$
  select case when extract(dow from d) = 0 or exists (
      select 1 from public.docs where path = 'co/gd/holidays/' || to_char(d, 'YYYY-MM')
        and data->'days' ? to_char(d, 'YYYY-MM-DD'))
    then array[600, 1080] else array[540, 1140] end;
$$;

-- What the public page needs: prices from the catalogue, holidays, booked slots, contact.
create or replace function public.glo_public_info()
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare it jsonb; st jsonb; today date := (now() at time zone 'Asia/Colombo')::date;
  glass jsonb := '{}'; duro jsonb := '{}'; prints jsonb := '{}'; bulk numeric; dbl numeric; x jsonb; m text[];
  hol jsonb := '{}'; taken jsonb;
begin
  select data->'list' into it from docs where path = 'co/gd/cfg/items';
  select data into st from docs where path = 'co/gd/cfg/settings';
  for x in select * from jsonb_array_elements(coalesce(it, '[]')) loop
    m := regexp_match(x->>'name', '^(Glass|Duro) frame (\d+×\d+)$');
    if m is not null then
      if m[1] = 'Glass' then glass := glass || jsonb_build_object(m[2], (x->>'price')::numeric);
      else duro := duro || jsonb_build_object(m[2], (x->>'price')::numeric); end if;
      continue;
    end if;
    m := regexp_match(x->>'name', '^Print (\d+×\d+)( \(1–50 copies\))?$');
    if m is not null then prints := prints || jsonb_build_object(m[1], (x->>'price')::numeric); continue; end if;
    if x->>'name' = 'Print 4×6 (51+ copies)' then bulk := (x->>'price')::numeric; end if;
    if x->>'name' ilike '%double side frame%' then dbl := (x->>'price')::numeric; end if;
  end loop;
  select coalesce(jsonb_object_agg(k, v), '{}') into hol from docs, jsonb_each(data->'days') as e(k, v)
   where path in ('co/gd/holidays/' || to_char(today, 'YYYY-MM'),
                  'co/gd/holidays/' || to_char(today + 31, 'YYYY-MM'),
                  'co/gd/holidays/' || to_char(today + 62, 'YYYY-MM'));
  select coalesce(jsonb_agg(jsonb_build_object('at', data->'web'->>'at', 'len', (data->'web'->>'len')::int)), '[]') into taken
    from docs where coll = 'co/gd/orders' and data->>'series' = 'OG-' and data->'web'->>'kind' = 'booking'
     and coalesce(data->>'status', '') <> 'cancelled' and data->'web'->>'at' >= to_char(today, 'YYYY-MM-DD');
  return jsonb_build_object('glass', glass, 'duro', duro, 'prints', prints, 'bulk46', bulk, 'double', dbl,
    'holidays', hol, 'taken', taken, 'today', today,
    'phones', st->'phones', 'whatsapp', st->'whatsapp', 'address', st->'address',
    'policies', jsonb_build_object('frame', st->'policies'->'frame', 'photo', st->'policies'->'photo', 'refund', st->'policies'->'refund'));
end $$;

-- Shared bits for writing an OG order.
create or replace function public.glo_next_og()
returns int language sql volatile security definer set search_path = public as $$
  select coalesce(max((data->>'seq')::int), 0) + 1 from docs
   where coll = 'co/gd/orders' and data->>'series' = 'OG-' and data->>'seq' ~ '^\d+$';
$$;
revoke all on function public.glo_next_og() from public, anon, authenticated;

-- Place a web order. Prices are worked out here, never taken from the page.
create or replace function public.glo_public_order(p jsonb)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  it jsonb; st jsonb; x jsonb; f jsonb; ln jsonb; ci jsonb;
  phone text := regexp_replace(coalesce(p->>'phone', ''), '[^0-9+]', '', 'g');
  cname text := left(trim(coalesce(p->>'name', '')), 80);
  email text := left(trim(coalesce(p->>'email', '')), 120);
  tok text := coalesce(p->>'token', '');
  nowc timestamp := now() at time zone 'Asia/Colombo'; today date := (now() at time zone 'Asia/Colombo')::date;
  now_t text := to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  lines jsonb := '[]'; items jsonb := '[]'; det text[] := '{}'; borders text[] := '{}';
  lead int := 0; nframes int := 0; fsum numeric := 0; sub numeric := 0; pct int := 0; damt numeric := 0;
  q int; pq int; nm text; sz text; price numeric; quotes int := 0; firstk text; orient text;
  day date; due timestamptz; seq int; id text; no text; asg text; recent int; files jsonb; nfiles int := 0;
begin
  if length(p::text) > 200000 then return jsonb_build_object('error', 'Too much information in one order.'); end if;
  if cname = '' then return jsonb_build_object('error', 'Please type your name.'); end if;
  if length(regexp_replace(phone, '\D', '', 'g')) < 9 then return jsonb_build_object('error', 'Please type your phone number.'); end if;
  if tok !~ '^[a-z0-9]{24}$' then return jsonb_build_object('error', 'Please reload the page and try again.'); end if;
  if jsonb_typeof(p->'items') <> 'array' or jsonb_array_length(p->'items') = 0 or jsonb_array_length(p->'items') > 30 then
    return jsonb_build_object('error', 'Your basket is empty.'); end if;
  select count(*) into recent from docs where coll = 'co/gd/orders' and data->>'series' = 'OG-'
     and right(regexp_replace(data->>'phone', '\D', '', 'g'), 9) = right(regexp_replace(phone, '\D', '', 'g'), 9)
     and updated_at > now() - interval '1 day';
  if recent >= 8 then return jsonb_build_object('error', 'Many orders from this number today. Please message us on WhatsApp.'); end if;

  select data->'list' into it from docs where path = 'co/gd/cfg/items';
  select data into st from docs where path = 'co/gd/cfg/settings';

  for x in select * from jsonb_array_elements(p->'items') loop
    -- keep only files inside this order's own folder
    select coalesce(jsonb_agg(jsonb_build_object('path', e->>'path', 'name', left(coalesce(e->>'name', ''), 120),
             'qty', greatest(1, least(500, coalesce((e->>'qty')::int, 1))), 'w', (e->>'w')::int, 'h', (e->>'h')::int)), '[]')
      into files from jsonb_array_elements(coalesce(x->'files', '[]')) e
     where e->>'path' like 't/' || tok || '/%' and e->>'path' ~ '^t/[a-z0-9]{24}/[A-Za-z0-9._-]{1,120}$';
    nfiles := nfiles + jsonb_array_length(files);
    ci := null; price := 0; q := 1;

    if x->>'type' = 'frame' then
      nframes := nframes + 1;
      sz := x->>'size';
      if coalesce((x->>'custom')::boolean, false) then
        sz := greatest(3, least(72, coalesce((x->>'cw')::int, 0))) || '×' || greatest(3, least(72, coalesce((x->>'ch')::int, 0)));
        nm := (case when x->>'kind' = 'Duro' then 'Duro' else 'Glass' end) || ' frame ' || sz || ' custom (price on WhatsApp)';
        quotes := quotes + 1;
      else
        nm := (case when x->>'kind' = 'Duro' then 'Duro' else 'Glass' end) || ' frame ' || coalesce(sz, '');
        select e into ci from jsonb_array_elements(it) e where e->>'name' = nm;
        if ci is null then return jsonb_build_object('error', 'Size ' || coalesce(sz, '?') || ' is not available. Please choose another.'); end if;
        price := (ci->>'price')::numeric; fsum := fsum + price;
      end if;
      lead := greatest(lead, case when x->>'kind' = 'Duro' then 1 else 2 end);
      firstk := coalesce(firstk, case when x->>'kind' = 'Duro' then 'Duro' else 'Glass' end);
      orient := coalesce(orient, case when coalesce((x->>'land')::boolean, false) then 'Landscape' else 'Portrait' end);
      if x->>'kind' <> 'Duro' and coalesce(x->>'border', '') ~ '^[A-Za-z0-9-]{1,12}$' then borders := borders || (x->>'border'); end if;
      det := det || ('🖼 ' || nm || case when x->>'kind' <> 'Duro' then ' · border ' || coalesce(x->>'border', '?') else '' end
        || ' · ' || left(coalesce(x->>'mat', 'Thin'), 10) || ' white border'
        || case when coalesce((x->>'land')::boolean, false) then ' · landscape' else ' · portrait' end
        || case when x->>'fill' = 'Frame only' then ' · FRAME ONLY, customer brings the item' else '' end
        || case when coalesce(x->>'edits', '') <> '' then ' · edits: ' || left(x->>'edits', 200) else '' end
        || case when coalesce(x->>'note', '') <> '' then ' · note: ' || left(x->>'note', 400) else '' end);

    elsif x->>'type' = 'print' then
      select coalesce(sum((e->>'qty')::int), 0) into pq from jsonb_array_elements(files) e;
      if pq = 0 then return jsonb_build_object('error', 'Please add the photos to print.'); end if;
      q := pq;
      if coalesce((x->>'custom')::boolean, false) then
        nm := 'Print custom size (price on WhatsApp)'; quotes := quotes + 1;
      else
        sz := x->>'size';
        nm := case when sz = '4×6' and pq >= 51 then 'Print 4×6 (51+ copies)' when sz = '4×6' then 'Print 4×6 (1–50 copies)' else 'Print ' || coalesce(sz, '') end;
        select e into ci from jsonb_array_elements(it) e where e->>'name' = nm;
        if ci is null then return jsonb_build_object('error', 'Print size ' || coalesce(sz, '?') || ' is not available.'); end if;
        price := (ci->>'price')::numeric;
      end if;
      det := det || ('🖨 ' || pq || ' × ' || nm || ' · ' || left(coalesce(x->>'finish', 'Glossy'), 10)
        || ' · white border ' || greatest(0, least(12, coalesce((x->>'pbw')::int, 0))) || ' mm ' || left(coalesce(x->>'pbc', ''), 10)
        || ' · ' || left(coalesce(x->>'fit', 'Fill'), 20));

    elsif x->>'type' = 'design' then
      lead := greatest(lead, 2); quotes := quotes + 1;
      nm := case x->>'service' when 'Photo restoration' then 'Photo restoration (quote)'
              when 'Memorial photo' then 'Memorial photo design (quote)' when 'Photo album' then 'Album'
              else 'Graphic design (quote)' end;
      select e into ci from jsonb_array_elements(it) e where e->>'name' = nm;
      nm := left(coalesce(x->>'service', 'Design'), 40) || case when x->>'service' = 'Photo album'
              then ' ' || left(coalesce(x->>'albSize', ''), 10) || ' · ' || left(coalesce(x->>'albPg', ''), 4) || ' pages'
              else ' · ' || left(coalesce(x->>'style', ''), 12) || ' · ' || left(coalesce(x->>'dsize', ''), 10) || ' · ' || left(coalesce(x->>'out', ''), 20) end
            || ' (quote)';
      det := det || ('🎨 ' || nm
        || case when coalesce(x->>'t1', '') || coalesce(x->>'t2', '') <> '' then ' · words: ' || left(concat_ws(' / ', nullif(x->>'t1', ''), nullif(x->>'t2', '')), 200) else '' end
        || case when coalesce(x->>'layout', '') <> '' then ' · ' || left(x->>'layout', 20) else '' end
        || case when coalesce(x->>'drive', '') ~ '^https://' then ' · Drive: ' || left(x->>'drive', 300) else '' end
        || case when coalesce(x->>'note', '') <> '' then ' · note: ' || left(x->>'note', 400) else '' end);

    elsif x->>'type' = 'gift' then
      lead := greatest(lead, 2);
      q := greatest(1, least(100, coalesce((x->>'qty')::int, 1)));
      if x->>'gift' = 'Double-side frame' then
        select e into ci from jsonb_array_elements(it) e where e->>'name' ilike '%double side frame%';
        price := coalesce((ci->>'price')::numeric, 0);
        nm := coalesce(ci->>'name', 'Double side frame');
      else
        nm := case x->>'gift' when 'Photo mug' then 'Mug printing' when 'Photo album' then 'Album' else null end;
        if nm is not null then select e into ci from jsonb_array_elements(it) e where e->>'name' = nm; end if;
        nm := left(coalesce(x->>'gift', 'Gift'), 30)
          || case when x->>'gift' in ('T-shirt', 'Photo mug') then ' · ' || left(coalesce(x->>'pcol', ''), 10) else '' end
          || case when x->>'gift' = 'T-shirt' then ' · size ' || left(coalesce(x->>'tsize', ''), 4) else '' end
          || ' (quote)';
        quotes := quotes + 1;
      end if;
      det := det || ('🎁 ' || q || ' × ' || nm
        || case when coalesce(x->>'text', '') <> '' then ' · text "' || left(x->>'text', 120) || '" ' || left(coalesce(x->>'tcol', ''), 10) || ', ' || left(coalesce(x->>'tplace', ''), 10) else '' end);
    else
      continue;
    end if;

    ln := jsonb_build_object('iid', ci->>'id', 'qty', q, 'use', coalesce(ci->'recipe', '[]'), 'cost', null, 'free', false,
            'kind', coalesce(ci->>'kind', case x->>'type' when 'frame' then 'frame' when 'print' then 'print' when 'design' then 'design' else 'service' end),
            'name', nm, 'price', price, 'listPrice', price);
    lines := lines || jsonb_build_array(ln);
    sub := sub + price * q;
    items := items || jsonb_build_array(jsonb_build_object('type', x->>'type', 'line', nm, 'files', files));
  end loop;

  if jsonb_array_length(lines) = 0 then return jsonb_build_object('error', 'Your basket is empty.'); end if;
  pct := case when nframes >= 5 then 10 when nframes >= 3 then 5 else 0 end;
  damt := round(fsum * pct / 100.0);

  -- the day: never before the ready day, never more than 3 weeks out
  begin day := (p->>'day')::date; exception when others then day := null; end;
  if day is null or day < today + lead then day := today + lead; end if;
  if day > today + lead + 21 then day := today + lead + 21; end if;
  if day = today then due := now() + interval '60 minutes';
  else due := ((day::timestamp + make_interval(mins => (public.glo_hours(day))[1] + 120)) at time zone 'Asia/Colombo'); end if;

  perform pg_advisory_xact_lock(hashtext('glo-og-seq'));
  seq := public.glo_next_og();
  no := 'OG-' || lpad(seq::text, 4, '0');
  id := 'w' || to_char(now(), 'YYMMDDHH24MISS') || substr(md5(random()::text), 1, 5);
  asg := coalesce(st->'counterOrder'->>0, '');

  insert into docs(path, coll, data, ts, updated_at) values ('co/gd/orders/' || id, 'co/gd/orders', jsonb_build_object(
    'by', 'web', 'no', no, 'ts', now_t, 'series', 'OG-', 'seq', seq,
    'due', to_char(due at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
    'due0', to_char(due at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
    'log', jsonb_build_array(jsonb_build_object('s', 'new', 'by', 'customer', 'ts', now_t, 'note', 'Online order · waiting for bank transfer')),
    'pts', null, 'vch', null, 'late', null, 'lang', 'en', 'delays', '[]'::jsonb, 'walkin', false, 'noWa', false,
    'name', cname, 'phone', phone, 'email', email,
    'lines', lines, 'sub', sub,
    'disc', case when damt > 0 then jsonb_build_object('by', 'web', 'amt', damt, 'pct', pct, 'appr', null) else null end,
    'total', sub - damt, 'pays', '[]'::jsonb, 'status', 'new', 'assignee', asg,
    'frame', case when firstk is null then null else jsonb_build_object('type', firstk, 'model', array_to_string(borders, ', '),
               'supplier', '', 'glass', '', 'orient', orient, 'stand', '', 'clip', '', 'src', '') end,
    'details', left('🌐 ONLINE ORDER · PAYMENT PENDING: start only after the bank transfer is confirmed. '
      || case when p->>'get' = 'Deliver to me' then '🚚 Deliver by ' || left(coalesce(p->>'ride', 'Uber'), 10) || ' to: ' || left(coalesce(p->>'address', ''), 200) || ' (confirm the charge first). '
              else '🏬 Collect at GLO. ' end
      || '📅 ' || to_char(day, 'Dy DD Mon') || '. '
      || case when coalesce((p->>'proof')::boolean, true) then '✅ Send a proof on WhatsApp before printing. ' else '' end
      || case when nfiles > 0 then '📷 ' || nfiles || ' photo' || case when nfiles > 1 then 's' else '' end || ': www.candidcineframe.com/online/files/#' || tok || ' . ' else '' end
      || array_to_string(det, ' | '), 2000),
    'web', jsonb_build_object('src', 'online', 'kind', 'order', 'pay', 'pending', 'token', tok, 'get', left(coalesce(p->>'get', ''), 20),
      'ride', left(coalesce(p->>'ride', ''), 10), 'address', left(coalesce(p->>'address', ''), 300), 'day', day,
      'proof', coalesce((p->>'proof')::boolean, true), 'items', items, 'quotes', quotes)
  ), now_t, now());

  return jsonb_build_object('ok', true, 'no', no, 'sub', sub, 'disc', damt, 'pct', pct, 'total', sub - damt, 'quotes', quotes,
    'day', day, 'files', nfiles);
end $$;

-- Book a sitting. Saved as an OG order with a sitting line, so it shows in Studio Books.
create or replace function public.glo_public_book(p jsonb)
returns jsonb language plpgsql volatile security definer set search_path = public as $$
declare
  phone text := regexp_replace(coalesce(p->>'phone', ''), '[^0-9+]', '', 'g');
  cname text := left(trim(coalesce(p->>'name', '')), 80);
  sess text := p->>'sess'; len int := case when coalesce(p->>'len', '') ~ '^[0-9]{1,3}$' then (p->>'len')::int end; day date;
  o1 text := left(coalesce(p->>'o1', ''), 40); o2 text := left(coalesce(p->>'o2', ''), 40); visa text := left(trim(coalesce(p->>'visa', '')), 60);
  allowed int[]; busy boolean; mins int; hrs int[]; at timestamp; recent int;
  today date := (now() at time zone 'Asia/Colombo')::date; nowc timestamp := now() at time zone 'Asia/Colombo';
  now_t text := to_char(now() at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"');
  seq int; no text; id text; st jsonb; clash int; due timestamptz;
begin
  if cname = '' then return jsonb_build_object('error', 'Please type your name.'); end if;
  if length(regexp_replace(phone, '\D', '', 'g')) < 9 then return jsonb_build_object('error', 'Please type your phone number.'); end if;
  allowed := case sess when 'Convocation' then array[15,30,45] when 'Family' then array[30,60,90]
    when 'Studio portrait' then array[10,15,30] when 'Baby & newborn' then array[30,60] when 'Passport & visa' then array[5,10] when 'Studio sitting' then array[15] else null end;
  if allowed is null then return jsonb_build_object('error', 'Please choose a sitting.'); end if;
  if len is null then len := allowed[1]; end if;
  if not (len = any(allowed)) then return jsonb_build_object('error', 'Please choose how long the sitting is.'); end if;
  begin day := (p->>'day')::date; exception when others then day := null; end;
  if day is null or day < today or day > today + 4 then return jsonb_build_object('error', 'Please choose a day in the next 4 days.'); end if;
  if coalesce(p->>'time', '') !~ '^\d{1,2}:\d{2}$' then return jsonb_build_object('error', 'Please choose a time.'); end if;
  mins := split_part(p->>'time', ':', 1)::int * 60 + split_part(p->>'time', ':', 2)::int;
  hrs := public.glo_hours(day);
  if mins < hrs[1] or mins + len > hrs[2] or mins % 5 <> 0 then return jsonb_build_object('error', 'That time is outside our opening hours.'); end if;
  at := day::timestamp + make_interval(mins => mins);
  -- busy time (extra charge): Sundays and holidays all day, other days from 4 pm. Placeholder until GLO sets it.
  busy := hrs[1] = 600 or mins >= 960;
  if at < nowc + interval '30 minutes' then return jsonb_build_object('error', 'That time has passed. Please pick a later one.'); end if;
  select count(*) into recent from docs where coll = 'co/gd/orders' and data->>'series' = 'OG-'
     and right(regexp_replace(data->>'phone', '\D', '', 'g'), 9) = right(regexp_replace(phone, '\D', '', 'g'), 9)
     and updated_at > now() - interval '1 day';
  if recent >= 8 then return jsonb_build_object('error', 'Many bookings from this number today. Please message us on WhatsApp.'); end if;

  perform pg_advisory_xact_lock(hashtext('glo-og-seq'));
  select count(*) into clash from docs where coll = 'co/gd/orders' and data->>'series' = 'OG-' and data->'web'->>'kind' = 'booking'
     and coalesce(data->>'status', '') <> 'cancelled'
     and (data->'web'->>'at')::timestamp < at + make_interval(mins => len)
     and (data->'web'->>'at')::timestamp + make_interval(mins => (data->'web'->>'len')::int) > at;
  if clash > 0 then return jsonb_build_object('error', 'Sorry, that time was just taken. Please pick another.'); end if;

  select data into st from docs where path = 'co/gd/cfg/settings';
  seq := public.glo_next_og();
  no := 'OG-' || lpad(seq::text, 4, '0');
  id := 'w' || to_char(now(), 'YYMMDDHH24MISS') || substr(md5(random()::text), 1, 5);
  due := at at time zone 'Asia/Colombo';
  insert into docs(path, coll, data, ts, updated_at) values ('co/gd/orders/' || id, 'co/gd/orders', jsonb_build_object(
    'by', 'web', 'no', no, 'ts', now_t, 'series', 'OG-', 'seq', seq,
    'due', to_char(due at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'), 'due0', to_char(due at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
    'log', jsonb_build_array(jsonb_build_object('s', 'new', 'by', 'customer', 'ts', now_t, 'note', 'Sitting booked online')),
    'pts', null, 'vch', null, 'late', null, 'lang', 'en', 'delays', '[]'::jsonb, 'walkin', false, 'noWa', false,
    'name', cname, 'phone', phone, 'email', left(coalesce(p->>'email', ''), 120),
    'lines', jsonb_build_array(jsonb_build_object('iid', null, 'qty', 1, 'use', '[]'::jsonb, 'cost', null, 'free', false, 'kind', 'sitting',
       'name', sess || ' sitting · ' || coalesce(nullif(o1, ''), len || ' min') || case when o2 <> '' then ' · ' || o2 else '' end || case when busy then ' · busy time' else '' end || ' · booked online', 'price', 0, 'listPrice', 0)),
    'sub', 0, 'disc', null, 'total', 0, 'pays', '[]'::jsonb, 'status', 'new', 'assignee', coalesce(st->'counterOrder'->>0, ''), 'frame', null,
    'details', left('📅 SITTING BOOKED ONLINE · PAYMENT PENDING: ' || sess || ' (' || coalesce(nullif(o1, ''), len || ' min') || case when o2 <> '' then ', ' || o2 else '' end || ', ' || len || ' min)'
      || case when visa <> '' then ' · visa for ' || visa else '' end
      || ' on ' || to_char(at, 'Dy DD Mon') || ' at ' || to_char(at, 'HH12:MI AM') || case when busy then ' · BUSY TIME (extra charge)' else '' end
      || '. Send bank details on WhatsApp; confirm once the advance is paid.' || case when coalesce(p->>'note', '') <> '' then ' Note: ' || left(p->>'note', 400) else '' end, 1000),
    'web', jsonb_build_object('src', 'online', 'kind', 'booking', 'sess', sess, 'len', len, 'o1', o1, 'o2', o2, 'visa', visa, 'busy', busy, 'pay', 'pending', 'at', to_char(at, 'YYYY-MM-DD"T"HH24:MI'))
  ), now_t, now());
  return jsonb_build_object('ok', true, 'no', no, 'at', to_char(at, 'YYYY-MM-DD"T"HH24:MI'), 'label', to_char(at, 'Dy DD Mon, HH12:MI AM'), 'busy', busy);
end $$;

-- Staff page: list the photos of one online order by its secret folder name.
create or replace function public.glo_order_files(tok text)
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce((select jsonb_build_object('no', data->>'no', 'ts', data->>'ts', 'items', data->'web'->'items')
    from docs where coll = 'co/gd/orders' and data->'web'->>'token' = tok and tok ~ '^[a-z0-9]{24}$' limit 1), '{}'::jsonb);
$$;

revoke all on function public.glo_hours(date) from public;
grant execute on function public.glo_public_info() to anon, authenticated;
grant execute on function public.glo_public_order(jsonb) to anon, authenticated;
grant execute on function public.glo_public_book(jsonb) to anon, authenticated;
grant execute on function public.glo_order_files(text) to anon, authenticated;
