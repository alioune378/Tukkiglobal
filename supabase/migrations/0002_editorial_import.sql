-- ADUNYAA — Migration 0002: researched editorial imports, translations, sources, corrections
-- Builds on 0001. Nothing here publishes content: imports land in editorial review.
--
-- Translation model: each locale is its own content item (own review + approval), linked
-- to its siblings by a stable external_id (e.g. "ca-qc-mtl-first-30-days-montreal").

-- Imported research has no individual author; it must never be shown as written by a person.
alter table public.content_items alter column author_id drop not null;
alter table public.content_items
  add column origin text not null default 'contributor' check (origin in ('contributor','editorial_import')),
  add column external_id text check (external_id is null or external_id ~ '^[a-z0-9-]{3,160}$'),
  add column locale text check (locale is null or locale in ('en','fr')),
  add column topic text check (topic is null or char_length(topic) <= 40),
  add column province text check (province is null or char_length(province) <= 10),
  add column city_name text check (city_name is null or char_length(city_name) <= 80),
  add column source_checked_at date,
  add column review_interval_days int check (review_interval_days is null or review_interval_days between 1 and 730),
  add column review_priority text check (review_priority is null or review_priority in ('high','standard','low')),
  add column reading_minutes int,
  add column import_collection text,
  add column photo_asset text check (photo_asset is null or photo_asset ~ '^/photos/[a-z0-9-]+\.webp$'),
  add constraint content_items_author_required check (origin = 'editorial_import' or author_id is not null),
  add constraint content_items_import_identity check (origin = 'contributor' or (external_id is not null and locale is not null));
create unique index content_items_external_locale on public.content_items (external_id, locale) where external_id is not null;

alter table public.content_revisions alter column created_by drop not null;
alter table public.content_revisions add column disclaimer text not null default '' check (char_length(disclaimer) <= 1000);

-- Official sources, kept per collection version so the history of what was cited survives updates.
create table public.content_sources (
  id                  bigint generated always as identity primary key,
  content_external_id text not null,
  collection_version  text not null,
  position            int  not null check (position >= 1),
  organization        text not null,
  label_en            text not null,
  label_fr            text not null,
  url                 text not null check (url ~ '^https://'),
  source_language     text not null check (source_language in ('en','fr')),
  accessed_on         date not null,
  unique (content_external_id, collection_version, position)
);

-- Reader error reports go to the review queue, never straight to the article.
create table public.content_corrections (
  id          uuid primary key default gen_random_uuid(),
  content_id  uuid not null references public.content_items(id) on delete cascade,
  reporter_id uuid references auth.users(id),
  message     text not null check (char_length(message) between 5 and 2000),
  status      text not null default 'open' check (status in ('open','in_review','resolved','rejected')),
  created_at  timestamptz not null default now()
);

-- Service-role only (not granted to clients): create or revise one locale of an imported article.
-- Returns 'created' | 'unchanged' | 'revised' | 'skipped_open_revision'.
create or replace function public.import_editorial_revision(
  p_external_id text, p_locale text, p_type text, p_section text, p_topic text, p_country char(2),
  p_province text, p_city text, p_title text, p_summary text, p_body text, p_disclaimer text,
  p_media_url text, p_checked date, p_interval int, p_priority text, p_minutes int, p_collection text)
returns text language plpgsql security definer set search_path = public as $$
declare item content_items; last content_revisions; rid uuid;
begin
  select * into item from content_items where external_id = p_external_id and locale = p_locale for update;
  if item.id is null then
    insert into content_items (author_id, origin, external_id, locale, type, section, topic, country_iso2,
                               province, city_name, source_checked_at, review_interval_days, review_priority,
                               reading_minutes, import_collection, photo_asset)
      values (null, 'editorial_import', p_external_id, p_locale, p_type::content_type, p_section::platform_section,
              p_topic, p_country, p_province, p_city, p_checked, p_interval, p_priority, p_minutes, p_collection, p_media_url)
      returning * into item;
    insert into content_revisions (content_id, revision_no, locale, title, summary, body, disclaimer, media_url,
                                   media_rights_confirmed, status, created_by)
      values (item.id, 1, p_locale, p_title, p_summary, p_body, p_disclaimer, null, false, 'submitted', null)
      returning id into rid;
    perform log_event('revision', rid, null, 'submitted', 'imported from ' || p_collection || ' — awaiting editorial review');
    return 'created';
  end if;

  update content_items set source_checked_at = p_checked, review_interval_days = p_interval,
         review_priority = p_priority, reading_minutes = p_minutes, import_collection = p_collection, photo_asset = p_media_url
    where id = item.id;
  select * into last from content_revisions where content_id = item.id order by revision_no desc limit 1;
  if (last.title, last.summary, last.body, last.disclaimer) = (p_title, p_summary, p_body, p_disclaimer) then
    return 'unchanged';
  end if;
  if last.status in ('draft','submitted','under_review','revision_required','approved') then
    return 'skipped_open_revision';  -- never overwrite text an editor may be reviewing
  end if;
  insert into content_revisions (content_id, revision_no, locale, title, summary, body, disclaimer, status, created_by)
    values (item.id, last.revision_no + 1, p_locale, p_title, p_summary, p_body, p_disclaimer, 'submitted', null)
    returning id into rid;
  perform log_event('revision', rid, null, 'submitted', 'updated import from ' || p_collection || ' — awaiting editorial review');
  return 'revised';
end $$;
revoke all on function public.import_editorial_revision(text,text,text,text,text,char,text,text,text,text,text,text,text,date,int,text,int,text) from public, anon, authenticated;

create or replace function public.report_correction(p_content uuid, p_message text)
returns uuid language plpgsql security definer set search_path = public as $$
declare cid uuid;
begin
  if not exists (select 1 from content_items where id = p_content and published_revision_id is not null) then
    raise exception 'only published content can be reported';
  end if;
  insert into content_corrections (content_id, reporter_id, message) values (p_content, auth.uid(), p_message)
    returning id into cid;
  return cid;
end $$;
revoke all on function public.report_correction(uuid, text) from public;
grant execute on function public.report_correction(uuid, text) to anon, authenticated;

-- Published view now carries what readers need: sources check date, disclaimer, location.
drop view public.published_content;
create view public.published_content with (security_invoker = true) as
  select i.id, i.type, i.section, i.topic, i.slug, i.external_id, i.country_iso2, i.province, i.city_name,
         i.city_id, i.origin_country_iso2, r.locale, r.title, r.summary, r.body, r.disclaimer, r.media_url, i.photo_asset,
         r.published_at, i.source_checked_at, i.reading_minutes, r.search
  from public.content_items i
  join public.content_revisions r on r.id = i.published_revision_id
  where r.status = 'published' and i.is_fixture = false;
grant select on public.published_content to anon, authenticated;

alter table public.content_sources enable row level security;
alter table public.content_corrections enable row level security;
grant select on public.content_sources to anon, authenticated;
grant select on public.content_corrections to authenticated;
create policy sources_read on public.content_sources for select using (
  public.has_role('editor')
  or exists (select 1 from public.content_items i where i.external_id = content_external_id
             and i.published_revision_id is not null and i.is_fixture = false));
create policy corrections_staff_read on public.content_corrections for select using (public.has_role('editor'));
