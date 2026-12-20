-- 0004: geographic scope and scale.
-- Every article states the level it was researched for, so the platform can tell a Montréal city
-- guide from a Québec-wide rule, a national procedure, a multi-country explainer or a worldwide guide,
-- and can filter and recommend by destination across hundreds of guides.

alter table public.content_items
  add column geo_scope text check (geo_scope in ('city','subnational','national','regional','global')),
  add column region text;

-- Location fields must support the stated scope.
alter table public.content_items add constraint content_geo_scope_matches check (
  geo_scope is null
  or (geo_scope = 'city' and city_name is not null)
  or (geo_scope = 'subnational' and province is not null and country_iso2 is not null)
  or (geo_scope = 'national' and country_iso2 is not null)
  or (geo_scope = 'regional' and (region is not null or related_countries is not null))
  or geo_scope = 'global');

create index content_items_geo_idx on public.content_items (country_iso2, geo_scope);
create index content_items_related_countries_idx on public.content_items using gin (related_countries);

-- Import step (service role only, like the other import functions). Updates both locale rows.
create or replace function public.import_geo_scope(p_external_id text, p_scope text, p_region text)
returns int language sql security definer set search_path = public as $$
  with u as (
    update content_items set geo_scope = p_scope, region = p_region
    where external_id = p_external_id returning 1)
  select count(*)::int from u;
$$;
revoke all on function public.import_geo_scope(text,text,text) from public, anon, authenticated;

-- Public view gains the geography columns (appended, so existing readers are unaffected).
create or replace view public.published_content with (security_invoker = true) as
  select i.id, i.type, i.section, i.topic, i.slug, i.external_id, i.country_iso2, i.province, i.city_name,
         i.city_id, i.origin_country_iso2, r.locale, r.title, r.summary, r.body, r.disclaimer, r.media_url,
         i.photo_asset, r.published_at, i.source_checked_at, i.reading_minutes, i.attribution, i.external_url,
         i.original_interview, r.search, i.geo_scope, i.region, i.related_countries
  from public.content_items i
  join public.content_revisions r on r.id = i.published_revision_id
  where r.status = 'published' and i.is_fixture = false;
grant select on public.published_content to anon, authenticated;
