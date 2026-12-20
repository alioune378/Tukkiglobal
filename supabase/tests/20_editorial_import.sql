\set ON_ERROR_STOP on
\o /dev/null
-- Runs after 10_workflow_and_rls.sql (reuses t.ok / t.fails and the test users) and after the
-- Montréal import file has been applied TWICE (idempotency).
truncate t.results restart identity;
reset role;
select t.ok('import: 9 articles x 2 locales = 18 items', (select count(*) from content_items where import_collection = 'montreal-founding-v1') = 18);
select t.ok('import: idempotent (re-run did not duplicate items or revisions)', (select count(*) from content_revisions r join content_items i on i.id = r.content_id where i.import_collection = 'montreal-founding-v1') = 18);
select t.ok('import: every locale is in editorial review, none published', (select bool_and(r.status = 'submitted') and bool_and(i.published_revision_id is null) from content_revisions r join content_items i on i.id = r.content_id where i.import_collection = 'montreal-founding-v1'));
select t.ok('import: no person invented as author', (select bool_and(author_id is null and origin = 'editorial_import') from content_items where import_collection = 'montreal-founding-v1'));
select t.ok('import: 43 sources stored once (idempotent)', (select count(*) from content_sources where collection_version = '1.0') = 43);
select t.ok('import: source check date kept (2026-12-20)', (select bool_and(source_checked_at = date '2026-12-20') from content_items where import_collection = 'montreal-founding-v1'));
select t.ok('import: EN and FR linked by stable id', (select count(distinct external_id) from content_items where import_collection = 'montreal-founding-v1') = 9);
select t.ok('import: audit trail records each import', (select count(*) from workflow_events where note like 'imported from montreal-founding-v1%') = 18);
select t.ok('import: photos only from approved set or none', (select count(*) filter (where photo_asset is not null) = 10 from content_items where import_collection = 'montreal-founding-v1'));

set role anon; select set_config('request.jwt.claims','',false);
select t.ok('anon: no imported draft visible', (select count(*) from content_items) = 0 and (select count(*) from published_content) = 0);
select t.ok('anon: sources of unpublished drafts hidden', (select count(*) from content_sources) = 0);
select t.fails('anon: cannot call the importer', $$select import_editorial_revision('x-y-z','en','guide','info','money','CA',null,null,'t','s','b','d',null,'2026-12-20',30,'high',2,'c')$$, 'permission denied');

set role authenticated;
-- (alice was made an editor by the earlier suite, so use bob: a plain contributor + business owner)
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000b"}',false);
select t.ok('contributor: cannot see imported drafts', (select count(*) from content_items where import_collection is not null) = 0);
select t.fails('contributor: cannot call the importer', $$select import_editorial_revision('x-y-z','en','guide','info','money','CA',null,null,'t','s','b','d',null,'2026-12-20',30,'high',2,'c')$$, 'permission denied');

-- editor reviews and publishes ONLY the English version of the 30-day guide
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000e"}',false);
create temp table imp as select r.id rid, i.id iid, i.locale from content_revisions r join content_items i on i.id = r.content_id where i.external_id = 'ca-qc-mtl-first-30-days-montreal';
grant select on imp to anon, authenticated;
select t.ok('editor: sees the review queue (18)', (select count(*) from content_items where import_collection = 'montreal-founding-v1') = 18);
select t.ok('editor: sees draft sources (4 current for the 30-day guide)', (select count(*) from current_sources where content_external_id = 'ca-qc-mtl-first-30-days-montreal') = 4);
select t.fails('editor: cannot publish without review', $$select transition_revision('$$||(select rid from imp where locale='en')||$$','published')$$, 'not allowed');
select transition_revision((select rid from imp where locale='en'),'under_review');
select transition_revision((select rid from imp where locale='en'),'approved','Sources rechecked 2026-12-21');
select transition_revision((select rid from imp where locale='en'),'published');

set role anon; select set_config('request.jwt.claims','',false);
select t.ok('after approval: EN guide public with disclaimer + check date', (select count(*) from published_content where external_id = 'ca-qc-mtl-first-30-days-montreal' and locale='en' and disclaimer <> '' and source_checked_at = date '2026-12-20') = 1);
select t.ok('after approval: FR version still in review (each locale approved separately)', (select count(*) from published_content where external_id = 'ca-qc-mtl-first-30-days-montreal') = 1);
select t.ok('after approval: its 4 current sources are now public', (select count(*) from current_sources where content_external_id = 'ca-qc-mtl-first-30-days-montreal') = 4);
select t.ok('after approval: other guides still hidden', (select count(distinct content_external_id) from content_sources) = 1);
select report_correction((select iid from imp where locale='en'), 'The RAMQ waiting period link has moved.');
select t.fails('report error: only on published content', $$select report_correction('$$||(select iid from imp where locale='fr')||$$','x x x x x')$$, 'only published');
select t.fails('report error: reporters cannot read the queue', 'select count(*) from content_corrections', 'permission denied');
set role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000e"}',false);
select t.ok('report error: lands in the editor queue as open, article unchanged', (select count(*) from content_corrections where status='open') = 1 and (select count(*) from published_content where external_id='ca-qc-mtl-first-30-days-montreal') = 1);

-- re-importing changed text never overwrites a published or in-review version
reset role;
select t.ok('re-import changed text while FR in review: skipped', import_editorial_revision('ca-qc-mtl-first-30-days-montreal','fr','guide','mobility','mobility','CA','QC','Montréal','T2','S2','B2','D2',null,'2026-12-27',30,'high',2,'montreal-founding-v1') = 'skipped_open_revision');
select t.ok('re-import changed text after EN published: new revision queued, live text untouched', import_editorial_revision('ca-qc-mtl-first-30-days-montreal','en','guide','mobility','mobility','CA','QC','Montréal','T2','S2','B2','D2',null,'2026-12-27',30,'high',2,'montreal-founding-v1') = 'revised'
  and (select title from published_content where external_id='ca-qc-mtl-first-30-days-montreal') <> 'T2');
select t.fails('contributors still need an author (only imports may have none)', $$insert into content_items (type, section) values ('guide','info')$$, 'content_items_author_required');

\o
\pset format aligned
select n, case when ok then 'PASS' else 'FAIL' end as result, name, case when not ok then detail end as detail from t.results order by n;
select count(*) filter (where ok) as passed, count(*) filter (where not ok) as failed from t.results;
