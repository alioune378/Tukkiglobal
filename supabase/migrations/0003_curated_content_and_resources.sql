-- ADUNYAA — Migration 0003: attribution for curated external content, Play links, public resources
-- Needed by the Global Founding Content v2 package: curated stories/interviews must credit the
-- original publisher, Play items point to official providers (no hosting/embeds), and public
-- institutional links must live apart from the screened business directory.

alter table public.content_items
  add column attribution text check (attribution is null or char_length(attribution) <= 300),
  add column external_url text check (external_url is null or external_url ~ '^https://'),
  add column playback_mode text check (playback_mode is null or playback_mode in ('external_link')),
  add column original_interview boolean not null default false,
  add column related_countries char(2)[];

-- Service-role only. Applies attribution/link metadata to every locale of one imported article.
create or replace function public.import_editorial_metadata(
  p_external_id text, p_attribution text, p_external_url text, p_playback text,
  p_original_interview boolean, p_related char(2)[])
returns int language sql security definer set search_path = public as $$
  with u as (
    update content_items set attribution = p_attribution, external_url = p_external_url,
           playback_mode = p_playback, original_interview = coalesce(p_original_interview, false),
           related_countries = p_related
    where external_id = p_external_id returning 1)
  select count(*)::int from u;
$$;
revoke all on function public.import_editorial_metadata(text,text,text,text,boolean,char(2)[]) from public, anon, authenticated;

-- Public institutional links (ministries, registries, city services). NOT businesses, partners,
-- advertisers or screened listings — kept out of public.businesses on purpose.
create table public.public_resources (
  id                   uuid primary key default gen_random_uuid(),
  external_id          text not null unique,
  organization         text not null,
  title_en             text not null,
  title_fr             text not null,
  url                  text not null check (url ~ '^https://'),
  country_iso2         char(2) references public.countries(iso2),
  city_name            text,
  category             text not null,
  related_article_slug text,
  source_checked_at    date not null,
  status               text not null default 'in_review' check (status in ('in_review','approved','withdrawn')),
  reviewed_by          uuid references auth.users(id),
  reviewed_at          timestamptz,
  import_collection    text
);
alter table public.public_resources enable row level security;
grant select on public.public_resources to anon, authenticated;
create policy resources_read on public.public_resources for select using (status = 'approved' or public.has_role('editor'));

create or replace function public.review_public_resource(p_resource uuid, p_status text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.has_role('editor') then raise exception 'editor role required' using errcode = '42501'; end if;
  if p_status not in ('approved','withdrawn','in_review') then raise exception 'bad status'; end if;
  update public_resources set status = p_status, reviewed_by = auth.uid(), reviewed_at = now() where id = p_resource;
  perform log_event('revision', p_resource, null, 'resource:' || p_status, null);
end $$;
revoke all on function public.review_public_resource(uuid, text) from public, anon;
grant execute on function public.review_public_resource(uuid, text) to authenticated;

-- Readers see the credit and the official link of published items.
drop view public.published_content;
create view public.published_content with (security_invoker = true) as
  select i.id, i.type, i.section, i.topic, i.slug, i.external_id, i.country_iso2, i.province, i.city_name,
         i.city_id, i.origin_country_iso2, r.locale, r.title, r.summary, r.body, r.disclaimer, r.media_url,
         i.photo_asset, r.published_at, i.source_checked_at, i.reading_minutes, i.attribution, i.external_url,
         i.original_interview, r.search
  from public.content_items i
  join public.content_revisions r on r.id = i.published_revision_id
  where r.status = 'published' and i.is_fixture = false;
grant select on public.published_content to anon, authenticated;

-- Latest cited sources per article (older collection versions stay in content_sources as history).
create view public.current_sources with (security_invoker = true) as
  select s.* from public.content_sources s
  where s.collection_version = (select max(collection_version) from public.content_sources x
                                where x.content_external_id = s.content_external_id);
grant select on public.current_sources to anon, authenticated;
