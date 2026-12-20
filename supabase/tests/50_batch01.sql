-- Batch 01: 45 new articles join the 47 founding ones without duplicates; all stay in review;
-- founding articles are untouched; sources, scopes, new countries and drafts' privacy hold.
\set ON_ERROR_STOP 1
do $$
declare n int; m int; ok boolean;
begin
  select count(distinct external_id), count(*) into n, m from content_items where origin = 'editorial_import';
  assert n = 92 and m = 184, format('B1 expected 92 canonical articles / 184 locale rows, got %s / %s', n, m);
  raise notice 'ok B1 library holds 92 canonical articles and 184 language versions';

  select count(*) into n from content_items where import_collection = 'global-expansion-batch-01';
  assert n = 90, format('B2 expected 90 batch-01 locale rows, got %s', n);
  select count(*) into n from content_revisions r join content_items i on i.id = r.content_id
   where i.import_collection = 'global-expansion-batch-01' and r.status <> 'submitted';
  assert n = 0, 'B2 a batch-01 revision is not in editorial review';
  select count(*) into n from content_items where import_collection = 'global-expansion-batch-01' and (published_revision_id is not null or author_id is not null);
  assert n = 0, 'B2 a batch-01 article is published or carries an author';
  raise notice 'ok B2 all 90 new language versions are submitted for review; none published, no invented authors';

  select count(*) into n from (
    (select r.id, r.status, r.content_id from content_revisions r join content_items i on i.id = r.content_id
      where i.import_collection in ('global-founding-v2','montreal-founding-v1')
     except select id, status, content_id from _before_batch01)
    union all
    (select id, status, content_id from _before_batch01
     except select r.id, r.status, r.content_id from content_revisions r join content_items i on i.id = r.content_id
      where i.import_collection in ('global-founding-v2','montreal-founding-v1'))) d;
  assert n = 0, format('B3 founding revisions changed during batch import: %s differences', n);
  raise notice 'ok B3 founding articles keep exactly their existing revisions (no reset, no duplicates)';

  select count(*) into n from published_content where external_id in (select external_id from content_items where import_collection = 'global-expansion-batch-01');
  assert n = 0, 'B4 a draft is visible through published_content';
  raise notice 'ok B4 drafts are invisible in the public view';

  select count(*) into n from current_sources s join (select distinct external_id from content_items where import_collection = 'global-expansion-batch-01') x on x.external_id = s.content_external_id;
  assert n = 56, format('B5 expected 56 source citations, got %s', n);
  select count(*) into n from (select distinct external_id from content_items where import_collection = 'global-expansion-batch-01') x
   where not exists (select 1 from content_sources s where s.content_external_id = x.external_id);
  assert n = 0, 'B5 an article has no sources';
  raise notice 'ok B5 56 citations, every new article has sources';

  select bool_and(province in ('ENG')) into ok from content_items where external_id like '%register-gp-england%';
  assert ok, 'B6 England GP guide should carry ISO code ENG';
  select bool_and(geo_scope = 'national' and city_name is null) into ok from content_items where import_collection = 'global-expansion-batch-01' and geo_scope = 'national';
  assert ok, 'B6 a nationwide guide is tied to a city';
  select bool_and(geo_scope = 'regional' and country_iso2 = 'KE') into ok from content_items where external_id like '%kenyan-passport-abroad%';
  assert ok, 'B6 Kenyan passport guide should be multi-country for Kenyan citizens';
  raise notice 'ok B6 scopes and ISO subdivision codes map correctly; nationwide guides have no city';

  select count(*) into n from countries where iso2 in ('BE','DE','PT') and continent = 'Europe' and not is_priority_destination;
  assert n = 3, 'B7 BE/DE/PT reference rows missing';
  raise notice 'ok B7 Belgium, Germany and Portugal added to reference data (not priority destinations)';
end $$;
set role anon;
do $$ declare n int; begin
  select count(*) into n from content_items where import_collection = 'global-expansion-batch-01';
  assert n = 0, format('B8 anon can read %s draft rows', n);
  raise notice 'ok B8 anonymous readers cannot see drafts';
end $$;
reset role;
