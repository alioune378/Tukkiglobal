-- Geography: every imported article states its scope; scope must match its location fields;
-- only the service role can set it; the public view exposes it.
\set ON_ERROR_STOP 1
do $$
declare n int; ok boolean;
begin
  select count(*) into n from content_items where origin = 'editorial_import' and geo_scope is null;
  assert n = 0, format('G1 %s imported rows without geo_scope', n);
  raise notice 'ok G1 every imported article has a geographic scope';

  select bool_and(geo_scope = 'national') into ok from content_items where external_id like '%register-business-senegal%';
  assert ok, 'G2 Senegal registration should be national (procedure covers the whole country)';
  select bool_and(geo_scope = 'subnational') into ok from content_items where external_id like '%buy-used-car-quebec%';
  assert ok, 'G2 Québec used-car guide should be province-wide';
  select bool_and(geo_scope = 'city') into ok from content_items where external_id like '%rent-apartment-montreal%';
  assert ok, 'G2 Montréal rental guide stays a city guide';
  select bool_and(geo_scope = 'global') into ok from content_items where external_id like '%compare-remittance-costs%';
  assert ok, 'G2 remittance guide is worldwide';
  raise notice 'ok G2 scopes distinguish city, province, national and worldwide guides';

  select count(distinct geo_scope) into n from content_items where origin = 'editorial_import';
  assert n = 5, format('G3 expected all five scope levels in use, got %s', n);
  raise notice 'ok G3 all five scope levels are represented';

  begin
    update content_items set geo_scope = 'city', city_name = null where external_id like '%settle-paris%';
    assert false, 'G4 city scope without a city was accepted';
  exception when check_violation then raise notice 'ok G4 a city scope without a city is rejected';
  end;
end $$;

-- G5: readers cannot set scope
set role anon;
do $$ begin
  perform public.import_geo_scope('x', 'global', null);
  assert false, 'G5 anon could call import_geo_scope';
exception when insufficient_privilege then raise notice 'ok G5 anon cannot set geographic scope';
end $$;
reset role;
set role authenticated;
do $$ begin
  perform public.import_geo_scope('x', 'global', null);
  assert false, 'G5 authenticated could call import_geo_scope';
exception when insufficient_privilege then raise notice 'ok G5 signed-in users cannot set geographic scope';
end $$;
reset role;

do $$
declare n int;
begin
  select count(*) into n from information_schema.columns where table_schema = 'public' and table_name = 'published_content' and column_name in ('geo_scope','region','related_countries');
  assert n = 3, 'G6 published_content lacks geography columns';
  raise notice 'ok G6 the public view exposes scope, region and related countries';
end $$;
