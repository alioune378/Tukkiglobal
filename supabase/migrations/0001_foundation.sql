-- TUKKI GLOBAL — Migration 0001: foundation
-- Target: Supabase (PostgreSQL 15+). Tested locally on PostgreSQL 16 with a
-- minimal auth shim (see supabase/tests/00_supabase_shim.sql).
--
-- Principles
--  * Nothing a contributor submits becomes public without editorial approval.
--  * Status changes happen ONLY through SECURITY DEFINER functions, which check
--    roles and allowed transitions and write an audit event. Clients have no
--    UPDATE privilege on any status column.
--  * Editing published content creates a new revision; the live revision stays
--    public until the new one is approved and published.
--  * Business screening is independent of advertising and payment.
--  * Nobody approves their own content, business or campaign.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------
create type public.app_role as enum
  ('reader','contributor','business_owner','editor','commercial_reviewer','admin');

create type public.platform_section as enum
  ('info','mobility','business','careers','return','community','stories','play');

create type public.content_type as enum
  ('guide','article','personal_story','video','interview','community_info');

create type public.revision_status as enum
  ('draft','submitted','under_review','revision_required','approved',
   'published','rejected','withdrawn','superseded');

create type public.screening_status as enum
  ('pending','under_review','approved','rejected','suspended');

create type public.campaign_status as enum
  ('requested','under_review','approved','rejected','cancelled','ended');

create type public.payment_status as enum
  ('not_invoiced','invoiced','paid_reconciled','waived');

create type public.ad_event_type as enum ('impression','click');

-- ---------------------------------------------------------------------------
-- Geography: every country is supported; flags drive what is shown.
-- ---------------------------------------------------------------------------
create table public.countries (
  iso2            char(2) primary key check (iso2 ~ '^[A-Z]{2}$'),
  name_en         text not null,
  name_fr         text not null,
  continent       text not null check (continent in
                    ('Africa','Europe','Asia','North America','South America','Oceania','Antarctica')),
  is_priority_destination boolean not null default false,
  is_launch_market boolean not null default false
);

create table public.cities (
  id              uuid primary key default gen_random_uuid(),
  country_iso2    char(2) not null references public.countries(iso2),
  name_en         text not null,
  name_fr         text not null,
  is_active_pilot boolean not null default false,
  unique (country_iso2, name_en)
);

-- Sections exist in the data model from day one; only enabled ones are shown.
create table public.sections (
  key        public.platform_section primary key,
  name_en    text not null,
  name_fr    text not null,
  is_enabled boolean not null default false
);

-- ---------------------------------------------------------------------------
-- People and roles
-- ---------------------------------------------------------------------------
create table public.profiles (
  id               uuid primary key references auth.users(id) on delete cascade,
  display_name     text not null default '' check (char_length(display_name) <= 80),
  preferred_locale text not null default 'en' check (preferred_locale in ('en','fr')),
  home_country     char(2) references public.countries(iso2),
  residence_country char(2) references public.countries(iso2),
  created_at       timestamptz not null default now()
);

create table public.user_roles (
  user_id    uuid not null references auth.users(id) on delete cascade,
  role       public.app_role not null,
  granted_by uuid references auth.users(id),
  granted_at timestamptz not null default now(),
  primary key (user_id, role)
);

create or replace function public.has_role(r public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = auth.uid() and role = r)
      or exists (select 1 from public.user_roles where user_id = auth.uid() and role = 'admin');
$$;

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select public.has_role('editor') or public.has_role('commercial_reviewer');
$$;

-- New account => profile + reader + contributor roles (community-powered by default).
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  insert into public.user_roles (user_id, role) values (new.id,'reader'),(new.id,'contributor')
    on conflict do nothing;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- Audit trail (append-only, written only by definer functions)
-- ---------------------------------------------------------------------------
create table public.workflow_events (
  id          bigint generated always as identity primary key,
  entity_type text not null check (entity_type in ('revision','business','campaign','role')),
  entity_id   uuid not null,
  from_status text,
  to_status   text not null,
  actor_id    uuid references auth.users(id),
  note        text check (char_length(note) <= 2000),
  created_at  timestamptz not null default now()
);
create index on public.workflow_events (entity_type, entity_id);

create or replace function public.log_event(etype text, eid uuid, f text, t text, n text)
returns void language sql security definer set search_path = public as $$
  insert into public.workflow_events (entity_type, entity_id, from_status, to_status, actor_id, note)
  values (etype, eid, f, t, auth.uid(), n);
$$;
revoke all on function public.log_event(text,uuid,text,text,text) from public;

-- ---------------------------------------------------------------------------
-- Editorial content
-- ---------------------------------------------------------------------------
create table public.content_items (
  id                    uuid primary key default gen_random_uuid(),
  author_id             uuid not null references auth.users(id),
  type                  public.content_type not null,
  section               public.platform_section not null,
  country_iso2          char(2) references public.countries(iso2),
  city_id               uuid references public.cities(id),
  origin_country_iso2   char(2) references public.countries(iso2),
  slug                  text unique check (slug ~ '^[a-z0-9-]{3,120}$'),
  published_revision_id uuid,
  is_fixture            boolean not null default false,
  created_at            timestamptz not null default now()
);

create table public.content_revisions (
  id           uuid primary key default gen_random_uuid(),
  content_id   uuid not null references public.content_items(id) on delete cascade,
  revision_no  int  not null,
  locale       text not null default 'en' check (locale in ('en','fr')),
  title        text not null default '' check (char_length(title) <= 200),
  summary      text not null default '' check (char_length(summary) <= 600),
  body         text not null default '' check (char_length(body) <= 60000),
  media_url    text check (media_url is null or media_url ~ '^https://'),
  media_rights_confirmed boolean not null default false,
  status       public.revision_status not null default 'draft',
  created_by   uuid not null references auth.users(id),
  reviewed_by  uuid references auth.users(id),
  published_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  search       tsvector generated always as (
                 to_tsvector('simple', coalesce(title,'') || ' ' || coalesce(summary,'') || ' ' || coalesce(body,''))
               ) stored,
  unique (content_id, revision_no)
);
create index on public.content_revisions using gin (search);
create index on public.content_revisions (content_id, status);

alter table public.content_items
  add constraint content_items_published_rev_fk
  foreign key (published_revision_id) references public.content_revisions(id);

-- Only one open (unfinished) revision per item at a time.
create unique index one_open_revision_per_item on public.content_revisions (content_id)
  where status in ('draft','submitted','under_review','revision_required','approved');

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$ begin new.updated_at := now(); return new; end $$;
create trigger content_revisions_touch before update on public.content_revisions
  for each row execute function public.touch_updated_at();

-- Create a new item with its first draft revision.
create or replace function public.create_content(
  p_type public.content_type, p_section public.platform_section,
  p_title text, p_summary text, p_body text, p_locale text default 'en',
  p_country char(2) default null, p_city uuid default null, p_origin char(2) default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare cid uuid; rid uuid;
begin
  if auth.uid() is null or not public.has_role('contributor') then
    raise exception 'not authorized: contributor role required' using errcode = '42501';
  end if;
  insert into content_items (author_id, type, section, country_iso2, city_id, origin_country_iso2)
    values (auth.uid(), p_type, p_section, p_country, p_city, p_origin) returning id into cid;
  insert into content_revisions (content_id, revision_no, locale, title, summary, body, created_by)
    values (cid, 1, p_locale, p_title, p_summary, p_body, auth.uid()) returning id into rid;
  perform log_event('revision', rid, null, 'draft', 'created');
  return cid;
end $$;

-- Start a correction/update of published content: copies the live revision into a new draft.
create or replace function public.start_revision(p_content uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare item content_items; live content_revisions; rid uuid; nextno int;
begin
  select * into item from content_items where id = p_content;
  if item.id is null then raise exception 'content not found'; end if;
  if auth.uid() is distinct from item.author_id and not public.has_role('editor') then
    raise exception 'not authorized' using errcode = '42501';
  end if;
  select * into live from content_revisions where id = item.published_revision_id;
  if live.id is null then raise exception 'content has no published revision'; end if;
  select max(revision_no) + 1 into nextno from content_revisions where content_id = p_content;
  insert into content_revisions (content_id, revision_no, locale, title, summary, body,
                                 media_url, media_rights_confirmed, created_by)
    values (p_content, nextno, live.locale, live.title, live.summary, live.body,
            live.media_url, live.media_rights_confirmed, auth.uid())
    returning id into rid;
  perform log_event('revision', rid, null, 'draft', 'new revision of published content');
  return rid;
end $$;

-- The single gate for every editorial status change.
create or replace function public.transition_revision(
  p_revision uuid, p_to public.revision_status, p_note text default null)
returns void language plpgsql security definer set search_path = public as $$
declare rev content_revisions; item content_items; uid uuid := auth.uid();
        is_author boolean; is_editor boolean;
begin
  if uid is null then raise exception 'not authenticated' using errcode = '42501'; end if;
  select * into rev from content_revisions where id = p_revision for update;
  if rev.id is null then raise exception 'revision not found'; end if;
  select * into item from content_items where id = rev.content_id for update;
  is_author := (uid = item.author_id or uid = rev.created_by);
  is_editor := public.has_role('editor');

  -- Author actions
  if (rev.status, p_to) in (('draft','submitted'),('revision_required','submitted')) then
    if not is_author then raise exception 'only the author can submit' using errcode='42501'; end if;
    if char_length(trim(rev.title)) = 0 or char_length(trim(rev.body)) = 0 then
      raise exception 'title and body are required before submission';
    end if;
  elsif p_to = 'withdrawn' and rev.status in ('draft','submitted','revision_required') then
    if not (is_author or is_editor) then raise exception 'not authorized' using errcode='42501'; end if;

  -- Editor actions (never on your own work)
  elsif (rev.status, p_to) in (('submitted','under_review'),('under_review','revision_required'),
                               ('under_review','approved'),('under_review','rejected'),
                               ('approved','published'),('published','withdrawn')) then
    if not is_editor then raise exception 'editor role required' using errcode='42501'; end if;
    if is_author and p_to in ('approved','published') then
      raise exception 'editors cannot approve or publish their own content' using errcode='42501';
    end if;
    if p_to in ('revision_required','rejected') and coalesce(trim(p_note),'') = '' then
      raise exception 'a note explaining the decision is required';
    end if;
  else
    raise exception 'transition % -> % is not allowed', rev.status, p_to;
  end if;

  if p_to = 'published' then
    update content_revisions set status = 'superseded'
      where id = item.published_revision_id;
    update content_revisions set status = 'published', published_at = now(), reviewed_by = uid
      where id = rev.id;
    update content_items set published_revision_id = rev.id where id = item.id;
  elsif p_to = 'withdrawn' and rev.status = 'published' then
    update content_revisions set status = 'withdrawn', reviewed_by = uid where id = rev.id;
    update content_items set published_revision_id = null where id = item.id;
  else
    update content_revisions set status = p_to,
      reviewed_by = case when p_to in ('approved','rejected','revision_required') then uid else reviewed_by end
      where id = rev.id;
  end if;

  perform log_event('revision', rev.id, rev.status::text, p_to::text, p_note);
end $$;

-- ---------------------------------------------------------------------------
-- Business directory (free; screening independent of advertising)
-- ---------------------------------------------------------------------------
create table public.businesses (
  id               uuid primary key default gen_random_uuid(),
  owner_id         uuid not null references auth.users(id),
  name             text not null check (char_length(name) between 2 and 140),
  description      text not null default '' check (char_length(description) <= 2000),
  category         text not null check (char_length(category) <= 80),
  country_iso2     char(2) not null references public.countries(iso2),
  city_id          uuid references public.cities(id),
  website          text check (website is null or website ~ '^https?://'),
  phone            text check (char_length(phone) <= 40),
  public_email     text check (char_length(public_email) <= 160),
  screening_status public.screening_status not null default 'pending',
  screened_by      uuid references auth.users(id),
  screened_at      timestamptz,
  is_fixture       boolean not null default false,
  created_at       timestamptz not null default now(),
  updated_at       timestamptz not null default now()
);
create trigger businesses_touch before update on public.businesses
  for each row execute function public.touch_updated_at();

-- Owner edits to an approved listing send it back for screening.
create or replace function public.business_owner_edit_rescreen()
returns trigger language plpgsql as $$
begin
  -- Status changes come only from screen_business() (clients have no column
  -- privilege on screening_status), so they are left untouched here.
  if new.screening_status is not distinct from old.screening_status
     and old.screening_status = 'approved'
     and (new.name, new.description, new.category, new.country_iso2, new.city_id,
          new.website, new.phone, new.public_email)
         is distinct from
         (old.name, old.description, old.category, old.country_iso2, old.city_id,
          old.website, old.phone, old.public_email) then
    new.screening_status := 'pending';
    new.screened_by := null; new.screened_at := null;
  end if;
  return new;
end $$;
create trigger businesses_rescreen before update on public.businesses
  for each row execute function public.business_owner_edit_rescreen();

create or replace function public.register_business(
  p_name text, p_category text, p_country char(2), p_description text default '',
  p_city uuid default null, p_website text default null, p_phone text default null,
  p_email text default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare bid uuid;
begin
  if auth.uid() is null then raise exception 'not authenticated' using errcode='42501'; end if;
  insert into businesses (owner_id, name, description, category, country_iso2, city_id, website, phone, public_email)
    values (auth.uid(), p_name, p_description, p_category, p_country, p_city, p_website, p_phone, p_email)
    returning id into bid;
  insert into user_roles (user_id, role) values (auth.uid(), 'business_owner') on conflict do nothing;
  perform log_event('business', bid, null, 'pending', 'registered');
  return bid;
end $$;

create or replace function public.screen_business(
  p_business uuid, p_to public.screening_status, p_note text default null)
returns void language plpgsql security definer set search_path = public as $$
declare b businesses;
begin
  if not public.has_role('commercial_reviewer') then
    raise exception 'commercial reviewer role required' using errcode='42501'; end if;
  select * into b from businesses where id = p_business for update;
  if b.id is null then raise exception 'business not found'; end if;
  if b.owner_id = auth.uid() then
    raise exception 'cannot screen your own business' using errcode='42501'; end if;
  if not ((b.screening_status, p_to) in (('pending','under_review'),('under_review','approved'),
          ('under_review','rejected'),('approved','suspended'),('suspended','under_review'),
          ('rejected','under_review'))) then
    raise exception 'transition % -> % is not allowed', b.screening_status, p_to; end if;
  if p_to in ('rejected','suspended') and coalesce(trim(p_note),'') = '' then
    raise exception 'a note explaining the decision is required'; end if;
  update businesses set screening_status = p_to, screened_by = auth.uid(), screened_at = now()
    where id = p_business;
  perform log_event('business', p_business, b.screening_status::text, p_to::text, p_note);
end $$;

-- ---------------------------------------------------------------------------
-- Campaigns (manual approval, manual payment reconciliation, real measurement)
-- ---------------------------------------------------------------------------
create table public.campaign_requests (
  id              uuid primary key default gen_random_uuid(),
  business_id     uuid not null references public.businesses(id),
  requested_by    uuid not null references auth.users(id),
  title           text not null check (char_length(title) <= 140),
  message         text not null default '' check (char_length(message) <= 2000),
  placement       text not null check (placement in ('directory_feature','homepage_slot','section_sponsor','sponsored_story')),
  starts_on       date not null,
  ends_on         date not null,
  country_iso2    char(2) references public.countries(iso2),
  city_id         uuid references public.cities(id),
  disclosure_label_en text not null default 'Sponsored',
  disclosure_label_fr text not null default 'Contenu sponsorisé',
  status          public.campaign_status not null default 'requested',
  reviewed_by     uuid references auth.users(id),
  payment_status  public.payment_status not null default 'not_invoiced',
  payment_reference text,
  reconciled_by   uuid references auth.users(id),
  reconciled_at   timestamptz,
  created_at      timestamptz not null default now(),
  check (ends_on >= starts_on)
);

create or replace function public.request_campaign(
  p_business uuid, p_title text, p_placement text, p_starts date, p_ends date,
  p_message text default '', p_country char(2) default null, p_city uuid default null)
returns uuid language plpgsql security definer set search_path = public as $$
declare cid uuid;
begin
  if not exists (select 1 from businesses where id = p_business and owner_id = auth.uid()) then
    raise exception 'only the business owner can request a campaign' using errcode='42501'; end if;
  insert into campaign_requests (business_id, requested_by, title, message, placement, starts_on, ends_on, country_iso2, city_id)
    values (p_business, auth.uid(), p_title, p_message, p_placement, p_starts, p_ends, p_country, p_city)
    returning id into cid;
  perform log_event('campaign', cid, null, 'requested', null);
  return cid;
end $$;

create or replace function public.review_campaign(
  p_campaign uuid, p_to public.campaign_status, p_note text default null)
returns void language plpgsql security definer set search_path = public as $$
declare c campaign_requests; b businesses;
begin
  select * into c from campaign_requests where id = p_campaign for update;
  if c.id is null then raise exception 'campaign not found'; end if;
  select * into b from businesses where id = c.business_id;
  if p_to = 'cancelled' and c.requested_by = auth.uid() and c.status in ('requested','under_review') then
    null; -- requester may cancel before a decision
  else
    if not public.has_role('commercial_reviewer') then
      raise exception 'commercial reviewer role required' using errcode='42501'; end if;
    if auth.uid() in (c.requested_by, b.owner_id) then
      raise exception 'cannot review your own campaign' using errcode='42501'; end if;
    if not ((c.status, p_to) in (('requested','under_review'),('under_review','approved'),
            ('under_review','rejected'),('approved','ended'),('approved','cancelled'))) then
      raise exception 'transition % -> % is not allowed', c.status, p_to; end if;
    if p_to = 'approved' and b.screening_status <> 'approved' then
      raise exception 'business must pass screening before a campaign can be approved'; end if;
  end if;
  update campaign_requests set status = p_to,
    reviewed_by = case when p_to in ('approved','rejected') then auth.uid() else reviewed_by end
    where id = p_campaign;
  perform log_event('campaign', p_campaign, c.status::text, p_to::text, p_note);
end $$;

create or replace function public.reconcile_payment(
  p_campaign uuid, p_to public.payment_status, p_reference text)
returns void language plpgsql security definer set search_path = public as $$
declare c campaign_requests;
begin
  if not public.has_role('commercial_reviewer') then
    raise exception 'commercial reviewer role required' using errcode='42501'; end if;
  select * into c from campaign_requests where id = p_campaign for update;
  if c.requested_by = auth.uid() then raise exception 'cannot reconcile your own campaign' using errcode='42501'; end if;
  if coalesce(trim(p_reference),'') = '' then raise exception 'a payment reference or note is required'; end if;
  update campaign_requests set payment_status = p_to, payment_reference = p_reference,
    reconciled_by = auth.uid(), reconciled_at = now() where id = p_campaign;
  perform log_event('campaign', p_campaign, 'payment:' || c.payment_status, 'payment:' || p_to, p_reference);
end $$;

-- Raw, real events only. No aggregates are stored that could be edited.
create table public.ad_events (
  id          bigint generated always as identity primary key,
  campaign_id uuid not null references public.campaign_requests(id),
  event_type  public.ad_event_type not null,
  occurred_at timestamptz not null default now()
);
create index on public.ad_events (campaign_id, event_type);

create or replace function public.record_ad_event(p_campaign uuid, p_type public.ad_event_type)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from campaign_requests where id = p_campaign and status = 'approved'
                 and current_date between starts_on and ends_on) then
    return; -- silently ignore events for inactive campaigns
  end if;
  insert into ad_events (campaign_id, event_type) values (p_campaign, p_type);
end $$;

-- Role management (admin only, audited).
create or replace function public.grant_role(p_user uuid, p_role public.app_role)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from user_roles where user_id = auth.uid() and role = 'admin') then
    raise exception 'admin role required' using errcode='42501'; end if;
  insert into user_roles (user_id, role, granted_by) values (p_user, p_role, auth.uid()) on conflict do nothing;
  perform log_event('role', p_user, null, 'grant:' || p_role, null);
end $$;

create or replace function public.revoke_role(p_user uuid, p_role public.app_role)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from user_roles where user_id = auth.uid() and role = 'admin') then
    raise exception 'admin role required' using errcode='42501'; end if;
  if p_user = auth.uid() and p_role = 'admin' then raise exception 'admins cannot remove their own admin role'; end if;
  delete from user_roles where user_id = p_user and role = p_role;
  perform log_event('role', p_user, 'grant:' || p_role, 'revoked', null);
end $$;

-- ---------------------------------------------------------------------------
-- Public read model
-- ---------------------------------------------------------------------------
create view public.published_content with (security_invoker = true) as
  select i.id, i.type, i.section, i.slug, i.country_iso2, i.city_id, i.origin_country_iso2,
         r.locale, r.title, r.summary, r.body, r.media_url, r.published_at, r.search
  from public.content_items i
  join public.content_revisions r on r.id = i.published_revision_id
  where r.status = 'published' and i.is_fixture = false;

-- ---------------------------------------------------------------------------
-- Privileges: clients read via RLS, write only through functions or safe columns.
-- ---------------------------------------------------------------------------
revoke all on all tables in schema public from anon, authenticated;
revoke execute on all functions in schema public from public, anon;

grant select on public.countries, public.cities, public.sections to anon, authenticated;
grant select on public.published_content to anon, authenticated;
grant select on public.content_items, public.content_revisions, public.businesses to anon, authenticated;
grant select on public.profiles, public.user_roles, public.workflow_events, public.campaign_requests to authenticated;
grant select on public.ad_events to authenticated;

grant update (display_name, preferred_locale, home_country, residence_country) on public.profiles to authenticated;
grant update (title, summary, body, locale, media_url, media_rights_confirmed) on public.content_revisions to authenticated;
grant update (country_iso2, city_id, origin_country_iso2) on public.content_items to authenticated;
grant update (name, description, category, country_iso2, city_id, website, phone, public_email) on public.businesses to authenticated;

grant execute on function public.has_role(public.app_role), public.is_staff(),
  public.create_content(public.content_type, public.platform_section, text, text, text, text, char, uuid, char),
  public.start_revision(uuid), public.transition_revision(uuid, public.revision_status, text),
  public.register_business(text, text, char, text, uuid, text, text, text),
  public.screen_business(uuid, public.screening_status, text),
  public.request_campaign(uuid, text, text, date, date, text, char, uuid),
  public.review_campaign(uuid, public.campaign_status, text),
  public.reconcile_payment(uuid, public.payment_status, text),
  public.grant_role(uuid, public.app_role), public.revoke_role(uuid, public.app_role)
  to authenticated;
grant execute on function public.record_ad_event(uuid, public.ad_event_type) to anon, authenticated;
grant execute on function public.has_role(public.app_role) to anon;

-- ---------------------------------------------------------------------------
-- Row-level security
-- ---------------------------------------------------------------------------
alter table public.countries         enable row level security;
alter table public.cities            enable row level security;
alter table public.sections          enable row level security;
alter table public.profiles          enable row level security;
alter table public.user_roles        enable row level security;
alter table public.workflow_events   enable row level security;
alter table public.content_items     enable row level security;
alter table public.content_revisions enable row level security;
alter table public.businesses        enable row level security;
alter table public.campaign_requests enable row level security;
alter table public.ad_events         enable row level security;

create policy read_all on public.countries for select using (true);
create policy read_all on public.cities    for select using (true);
create policy read_all on public.sections  for select using (true);

create policy own_profile_read   on public.profiles for select using (id = auth.uid() or public.is_staff());
create policy own_profile_update on public.profiles for update using (id = auth.uid()) with check (id = auth.uid());

create policy own_roles_read on public.user_roles for select using (user_id = auth.uid() or public.has_role('admin'));

create policy events_read on public.workflow_events for select using (
  public.is_staff()
  or actor_id = auth.uid()
  or (entity_type = 'revision' and exists (
        select 1 from public.content_revisions r join public.content_items i on i.id = r.content_id
        where r.id = entity_id and i.author_id = auth.uid()))
  or (entity_type = 'business' and exists (
        select 1 from public.businesses b where b.id = entity_id and b.owner_id = auth.uid()))
  or (entity_type = 'campaign' and exists (
        select 1 from public.campaign_requests c where c.id = entity_id and c.requested_by = auth.uid()))
);

create policy items_read on public.content_items for select using (
  (published_revision_id is not null and is_fixture = false)
  or author_id = auth.uid() or public.has_role('editor'));
create policy items_author_update on public.content_items for update
  using (author_id = auth.uid()) with check (author_id = auth.uid());

create policy revisions_read on public.content_revisions for select using (
  (status = 'published' and exists (select 1 from public.content_items i
                                    where i.id = content_id and i.is_fixture = false))
  or created_by = auth.uid()
  or exists (select 1 from public.content_items i where i.id = content_id and i.author_id = auth.uid())
  or public.has_role('editor'));
create policy revisions_author_edit on public.content_revisions for update
  using (created_by = auth.uid() and status in ('draft','revision_required'))
  with check (created_by = auth.uid() and status in ('draft','revision_required'));

create policy businesses_read on public.businesses for select using (
  (screening_status = 'approved' and is_fixture = false)
  or owner_id = auth.uid() or public.has_role('commercial_reviewer'));
create policy businesses_owner_update on public.businesses for update
  using (owner_id = auth.uid() and screening_status in ('pending','approved','rejected'))
  with check (owner_id = auth.uid());

create policy campaigns_read on public.campaign_requests for select using (
  requested_by = auth.uid() or public.has_role('commercial_reviewer'));

create policy ad_events_read on public.ad_events for select using (
  public.has_role('commercial_reviewer')
  or exists (select 1 from public.campaign_requests c where c.id = campaign_id and c.requested_by = auth.uid()));
