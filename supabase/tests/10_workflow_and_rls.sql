\set ON_ERROR_STOP on
\o /dev/null
-- helpers ------------------------------------------------------------------
create schema t;
create table t.results (n serial, name text, ok boolean, detail text);
grant usage on schema t to anon, authenticated; grant all on t.results, t.results_n_seq to anon, authenticated;
create function t.ok(name text, cond boolean, detail text default null) returns void language sql as
  $$ insert into t.results(name, ok, detail) values (name, coalesce(cond,false), detail) $$;
create function t.fails(name text, stmt text, expect text default null) returns void language plpgsql as $$
begin
  execute stmt;
  perform t.ok(name, false, 'statement succeeded but should have failed');
exception when others then
  perform t.ok(name, expect is null or sqlerrm ilike '%'||expect||'%', sqlerrm);
end $$;
grant execute on all functions in schema t to anon, authenticated;

insert into auth.users values
 ('00000000-0000-0000-0000-00000000000a','alice@test'),   -- contributor
 ('00000000-0000-0000-0000-00000000000e','eddie@test'),   -- editor
 ('00000000-0000-0000-0000-00000000000c','rita@test'),    -- commercial reviewer
 ('00000000-0000-0000-0000-00000000000b','bob@test'),     -- business owner
 ('00000000-0000-0000-0000-00000000000d','adam@test');    -- admin
insert into public.user_roles(user_id, role) values
 ('00000000-0000-0000-0000-00000000000e','editor'),
 ('00000000-0000-0000-0000-00000000000c','commercial_reviewer'),
 ('00000000-0000-0000-0000-00000000000d','admin');

select t.ok('reference: 54 African countries', (select count(*) from countries where continent='Africa') = 54);
select t.ok('reference: 9 priority destinations', (select count(*) from countries where is_priority_destination) = 9);
select t.ok('reference: launch markets FR, GB, CA, US', (select string_agg(iso2,',' order by iso2) from countries where is_launch_market) = 'CA,FR,GB,US');
select t.ok('reference: 4 sections enabled, 4 hidden', (select count(*) filter (where is_enabled) = 4 and count(*) = 8 from sections));
select t.ok('signup: new user gets reader + contributor',
  (select count(*) from user_roles where user_id='00000000-0000-0000-0000-00000000000a') = 2);

-- ALICE (contributor) --------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000a"}',false);
create temp table ids (k text primary key, v uuid);
insert into ids select 'c1', create_content('guide','mobility','Opening a bank account','How to','Body text','en','CA');
insert into ids select 'r1', id from content_revisions where content_id = (select v from ids where k='c1');
select t.ok('contributor sees own draft', (select count(*) from content_revisions where id=(select v from ids where k='r1')) = 1);
select t.fails('contributor cannot set status directly',
  $$update content_revisions set status='published' where id='$$||(select v from ids where k='r1')||$$'$$, 'permission denied');
select t.fails('contributor cannot insert revisions directly',
  $$insert into content_revisions(content_id,revision_no,created_by) values ('$$||(select v from ids where k='c1')||$$',9,auth.uid())$$, 'permission denied');
select t.fails('contributor cannot publish draft',
  $$select transition_revision('$$||(select v from ids where k='r1')||$$','published')$$, 'not allowed');
select t.fails('contributor cannot approve',
  $$select transition_revision('$$||(select v from ids where k='r1')||$$','approved')$$, 'not allowed');
select transition_revision((select v from ids where k='r1'),'submitted');
select t.fails('contributor cannot start review',
  $$select transition_revision('$$||(select v from ids where k='r1')||$$','under_review')$$, 'editor role required');
select t.fails('contributor cannot grant self editor',
  $$select grant_role(auth.uid(),'editor')$$, 'admin role required');
select t.fails('contributor cannot write audit log',
  $$insert into workflow_events(entity_type,entity_id,to_status) values ('revision',gen_random_uuid(),'published')$$, 'permission denied');
grant select on ids to anon, authenticated;

-- ANON -------------------------------------------------------------------------
set role anon;
select set_config('request.jwt.claims','',false);
select t.ok('anon cannot see submitted content', (select count(*) from content_revisions) = 0 and (select count(*) from published_content) = 0);

-- EDDIE (editor) ---------------------------------------------------------------
set role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000e"}',false);
select transition_revision((select v from ids where k='r1'),'under_review');
select t.fails('revision-required needs a note',
  $$select transition_revision('$$||(select v from ids where k='r1')||$$','revision_required')$$, 'note');
select transition_revision((select v from ids where k='r1'),'revision_required','Please add sources.');
select t.fails('editor cannot publish before approval',
  $$select transition_revision('$$||(select v from ids where k='r1')||$$','published')$$, 'not allowed');

-- editor's own piece cannot be self-approved
insert into ids select 'c2', create_content('article','info','Editor piece','s','b');
insert into ids select 'r2', id from content_revisions where content_id=(select v from ids where k='c2');
select transition_revision((select v from ids where k='r2'),'submitted');
select transition_revision((select v from ids where k='r2'),'under_review');
select t.fails('editor cannot approve own content',
  $$select transition_revision('$$||(select v from ids where k='r2')||$$','approved')$$, 'own content');

-- ALICE corrects and resubmits
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000a"}',false);
update content_revisions set body='Body text with sources' where id=(select v from ids where k='r1');
select transition_revision((select v from ids where k='r1'),'submitted');

select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000e"}',false);
select transition_revision((select v from ids where k='r1'),'under_review');
select transition_revision((select v from ids where k='r1'),'approved');
select transition_revision((select v from ids where k='r1'),'published');

set role anon; select set_config('request.jwt.claims','',false);
select t.ok('anon sees published content', (select title from published_content) = 'Opening a bank account');
select t.ok('full-text search finds published content',
  (select count(*) from published_content where search @@ plainto_tsquery('simple','bank')) = 1);

-- ALICE edits published content -> new revision, live one untouched
set role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000a"}',false);
update content_revisions set title='HACKED' where id=(select v from ids where k='r1');
select t.ok('author cannot edit live revision in place', (select title from content_revisions where id=(select v from ids where k='r1')) = 'Opening a bank account');
insert into ids select 'r3', start_revision((select v from ids where k='c1'));
update content_revisions set title='Opening a bank account (2027 update)' where id=(select v from ids where k='r3');
select transition_revision((select v from ids where k='r3'),'submitted');
set role anon; select set_config('request.jwt.claims','',false);
select t.ok('old version stays live while update is reviewed', (select title from published_content) = 'Opening a bank account');
set role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000e"}',false);
select transition_revision((select v from ids where k='r3'),'under_review');
select transition_revision((select v from ids where k='r3'),'approved');
select transition_revision((select v from ids where k='r3'),'published');
select t.ok('previous revision marked superseded', (select status::text from content_revisions where id=(select v from ids where k='r1'))='superseded');
set role anon; select set_config('request.jwt.claims','',false);
select t.ok('anon sees updated version only', (select count(*) = 1 and max(title) = 'Opening a bank account (2027 update)' from published_content));
set role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000e"}',false);
select transition_revision((select v from ids where k='r3'),'withdrawn','Outdated rule');
set role anon; select set_config('request.jwt.claims','',false);
select t.ok('withdrawn content disappears for public', (select count(*) from published_content) = 0);

set role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000a"}',false);
select t.ok('author sees audit trail of own content',
  (select count(*) from workflow_events where entity_id in (select v from ids where k in ('r1','r3'))) >= 12);
select t.ok('author cannot see other people''s roles', (select count(*) from user_roles where user_id <> auth.uid()) = 0);
select t.ok('author cannot read other profiles', (select count(*) from profiles where id <> auth.uid()) = 0);

-- BUSINESSES ------------------------------------------------------------------
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000b"}',false);
insert into ids select 'b1', register_business('Test Business','Groceries','CA','desc');
select t.ok('registering grants business_owner', has_role('business_owner'));
select t.fails('owner cannot set screening status',
  $$update businesses set screening_status='approved' where id='$$||(select v from ids where k='b1')||$$'$$, 'permission denied');
select t.fails('owner cannot screen own business',
  $$select screen_business('$$||(select v from ids where k='b1')||$$','under_review')$$, 'commercial reviewer');
set role anon; select set_config('request.jwt.claims','',false);
select t.ok('pending business hidden from public', (select count(*) from businesses) = 0);

set role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000c"}',false);
insert into ids select 'b2', register_business('Rita Own Co','Services','CA');
select screen_business((select v from ids where k='b2'),'under_review') where false; -- no-op
select t.fails('reviewer cannot screen own business',
  $$select screen_business('$$||(select v from ids where k='b2')||$$','under_review')$$, 'own business');
select screen_business((select v from ids where k='b1'),'under_review');
select screen_business((select v from ids where k='b1'),'approved');
set role anon; select set_config('request.jwt.claims','',false);
select t.ok('approved business visible to public', (select count(*) from businesses) = 1);

set role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000b"}',false);
update businesses set description='changed claims' where id=(select v from ids where k='b1');
select t.ok('owner edit sends approved listing back to screening', (select screening_status::text from businesses where id=(select v from ids where k='b1'))='pending');

-- CAMPAIGNS -------------------------------------------------------------------
insert into ids select 'k1', request_campaign((select v from ids where k='b1'),'Spring promo','directory_feature', current_date, current_date + 30);
select t.fails('owner cannot approve own campaign',
  $$select review_campaign('$$||(select v from ids where k='k1')||$$','under_review')$$, 'commercial reviewer');
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000c"}',false);
select review_campaign((select v from ids where k='k1'),'under_review');
select t.fails('campaign needs a screened business',
  $$select review_campaign('$$||(select v from ids where k='k1')||$$','approved')$$, 'screening');
select screen_business((select v from ids where k='b1'),'under_review');
select screen_business((select v from ids where k='b1'),'approved');
select review_campaign((select v from ids where k='k1'),'approved');
select t.fails('payment reconciliation needs a reference',
  $$select reconcile_payment('$$||(select v from ids where k='k1')||$$','paid_reconciled','')$$, 'reference');
select reconcile_payment((select v from ids where k='k1'),'paid_reconciled','E-transfer ref 0001 (test)');
select t.ok('screening unaffected by payment', (select screening_status::text from businesses where id=(select v from ids where k='b1'))='approved');

set role anon; select set_config('request.jwt.claims','',false);
select record_ad_event((select v from ids where k='k1'),'impression');
select record_ad_event((select v from ids where k='k1'),'click');
select t.fails('anon cannot insert raw ad events',
  $$insert into ad_events(campaign_id,event_type) values ('$$||(select v from ids where k='k1')||$$','click')$$, 'permission denied');
select t.fails('anon cannot read campaigns', 'select count(*) from campaign_requests', 'permission denied');
set role authenticated;
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000b"}',false);
select t.ok('owner sees real event counts (1 impression, 1 click)',
  (select count(*) filter (where event_type='impression') = 1 and count(*) filter (where event_type='click') = 1 from ad_events));
select t.fails('ad events cannot be edited',
  $$update ad_events set event_type='click'$$, 'permission denied');

-- ADMIN -------------------------------------------------------------------------
select set_config('request.jwt.claims','{"sub":"00000000-0000-0000-0000-00000000000d"}',false);
select grant_role('00000000-0000-0000-0000-00000000000a','editor');
select t.ok('admin can grant roles', (select count(*) from user_roles where user_id='00000000-0000-0000-0000-00000000000a' and role='editor') = 1);
select t.fails('admin cannot remove own admin role', $$select revoke_role(auth.uid(),'admin')$$, 'own admin');

-- FIXTURES never public
reset role;
update content_items set is_fixture = true, published_revision_id = (select v from ids where k='r1') where id=(select v from ids where k='c1');
update content_revisions set status='published' where id=(select v from ids where k='r1');
set role anon; select set_config('request.jwt.claims','',false);
select t.ok('fixture content never public', (select count(*) from published_content) = 0 and (select count(*) from content_items) = 0);
reset role;

\o
\pset format aligned
select n, case when ok then 'PASS' else 'FAIL' end as result, name, case when not ok then detail end as detail from t.results order by n;
select count(*) filter (where ok) as passed, count(*) filter (where not ok) as failed from t.results;
