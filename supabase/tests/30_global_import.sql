\set ON_ERROR_STOP on
\o /dev/null
-- Global Founding Content v2 (47 articles; 9 re-use the Montréal stable ids).
truncate t.results restart identity;
reset role;
select t.ok('v2: 47 articles x 2 locales = 94 items, no duplicates', (select count(*) from content_items where origin = 'editorial_import') = 94 and (select count(distinct external_id) from content_items where origin = 'editorial_import') = 47);
select t.ok('v2: 38 new articles created under global-founding-v2', (select count(*) from content_items where import_collection = 'global-founding-v2') = 76);
select t.ok('v2: Montréal items keep their original collection and history', (select count(*) from content_items where import_collection = 'montreal-founding-v1') = 18);
select t.ok('v2: no Montréal revision created by the re-import (texts identical)', (select count(*) from workflow_events where note like 'updated import from global-founding-v2%') = 0);
select t.ok('v2: all 76 new locale versions queued for review, none published', (select bool_and(r.status = 'submitted') and bool_and(i.published_revision_id is null) from content_items i join content_revisions r on r.content_id = i.id where i.import_collection = 'global-founding-v2'));
select t.ok('v2: nothing auto-approved anywhere (only the one EN guide a test editor approved)', (select count(*) from content_items where published_revision_id is not null and origin = 'editorial_import') = 1);
select t.ok('v2: no invented authors', (select bool_and(author_id is null) from content_items where origin = 'editorial_import'));
select t.ok('v2: source history kept (v1 and v2 both stored); current view shows one set', (select count(*) from current_sources where content_external_id = 'ca-qc-mtl-first-30-days-montreal') = 4 and (select count(*) from content_sources where content_external_id = 'ca-qc-mtl-first-30-days-montreal') = 8);
select t.ok('v2: 111 sources stored for version 2.0', (select count(*) from content_sources where collection_version = '2.0') = 111);
select t.ok('v2: non-EN/FR source languages kept (es, it, tr)', (select count(distinct source_language) from content_sources where source_language not in ('en','fr')) = 3);
select t.ok('v2: curated stories/interviews credit the original publisher and are not My African Network interviews', (select count(*) = 8 and bool_and(attribution is not null) and bool_and(not original_interview) from content_items where external_id in ('adunyaa-hafizou-waziri-story','adunyaa-joyce-iganjo-story','adunyaa-interview-adichie-unesco','adunyaa-interview-hugo-soares-unesco')));
select t.ok('v2: 4 Play items link to official providers only (external_link)', (select count(*) = 8 and bool_and(playback_mode = 'external_link' and external_url like 'https://%') from content_items where section = 'play'));
select t.ok('v2: multi-country articles keep no single country', (select count(*) from content_items where origin = 'editorial_import' and country_iso2 is null) = 6);
select t.ok('v2: 17 public resources imported, all in review', (select count(*) = 17 and bool_and(status = 'in_review') from public_resources));
select t.ok('v2: resources are not businesses (directory untouched)', (select count(*) from businesses where name ilike any (select organization from public_resources)) = 0);

set role anon; select set_config('request.jwt.claims','',false);
select t.ok('anon: no v2 draft, resource or source visible (only the one approved EN guide)', (select count(*) from content_items) = 1 and (select count(*) from public_resources) = 0 and (select count(*) from content_sources where collection_version = '2.0' and content_external_id <> 'ca-qc-mtl-first-30-days-montreal') = 0);
select t.fails('anon: cannot call metadata importer', $$select import_editorial_metadata('x',null,null,null,false,null)$$, 'permission denied');

set role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000b"}',false);
select t.fails('contributor: cannot approve a resource', $$select review_public_resource((select id from public_resources limit 1),'approved')$$, 'editor role required');
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000e"}',false);
select t.ok('editor: sees 17 resources in review', (select count(*) from public_resources) = 17);
select review_public_resource((select id from public_resources where external_id = 'resource-register-business-senegal'),'approved');
set role anon; select set_config('request.jwt.claims','',false);
select t.ok('anon: only the editor-approved resource is public', (select count(*) from public_resources) = 1);

reset role;
\o
\pset format aligned
select n, case when ok then 'PASS' else 'FAIL' end as result, name, case when not ok then detail end as detail from t.results order by n;
select count(*) filter (where ok) as passed, count(*) filter (where not ok) as failed from t.results;
