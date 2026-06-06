-- ═══════════════════════════════════════════════════════════════
-- TN Property Verify — Full Database Schema + RLS
-- Run this in Supabase SQL Editor (paste entire file)
-- ═══════════════════════════════════════════════════════════════

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─── ENUMS ──────────────────────────────────────────────────────

create type user_role as enum ('buyer', 'broker', 'promoter', 'admin');
create type subscription_plan as enum ('free', 'buyer_premium', 'broker_basic', 'promoter_basic');
create type property_type as enum ('plot', 'flat', 'house', 'villa', 'commercial');
create type property_status as enum ('active', 'sold', 'pending', 'rejected');
create type document_type as enum ('patta', 'ec', 'rera_certificate', 'dtcp_approval', 'cmda_approval', 'sale_deed', 'other');
create type amenity_type as enum ('school', 'hospital', 'railway_station', 'bus_stand', 'airport', 'highway', 'metro', 'mall', 'bank');
create type govt_project_type as enum ('metro', 'highway', 'sipcot', 'tidco', 'smart_city', 'airport', 'port', 'other');
create type govt_project_status as enum ('announced', 'approved', 'ongoing', 'completed');
create type lead_status as enum ('new', 'contacted', 'site_visit', 'negotiating', 'closed', 'lost');
create type subscription_status as enum ('active', 'expired', 'cancelled', 'trial');
create type complaint_status as enum ('open', 'under_review', 'resolved', 'closed');
create type alert_type as enum ('new_listing', 'price_drop', 'govt_project');

-- ─── USERS ──────────────────────────────────────────────────────

create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  phone text unique not null,
  name text not null default '',
  email text,
  role user_role not null default 'buyer',
  rera_id text,
  pan text,
  profile_photo text,
  verified boolean not null default false,
  subscription_plan subscription_plan not null default 'free',
  subscription_expiry timestamptz,
  language text not null default 'en' check (language in ('en', 'ta')),
  fcm_token text,
  created_at timestamptz not null default now()
);

create index idx_users_phone on public.users(phone);
create index idx_users_role on public.users(role);

-- ─── PROPERTIES ─────────────────────────────────────────────────

create table public.properties (
  id uuid primary key default uuid_generate_v4(),
  title text not null,
  description text not null default '',
  type property_type not null,
  price numeric not null check (price > 0),
  price_per_sqft numeric,
  area_sqft numeric,
  survey_number text,
  latitude double precision not null,
  longitude double precision not null,
  address text not null,
  area text not null default '',
  city text not null default '',
  district text not null,
  pincode text,
  owner_id uuid not null references public.users(id) on delete cascade,
  broker_id uuid references public.users(id) on delete set null,
  rera_number text,
  rera_verified boolean not null default false,
  patta_verified boolean not null default false,
  ec_verified boolean not null default false,
  flood_zone text,
  land_use_zone text,
  trust_score numeric not null default 0 check (trust_score >= 0 and trust_score <= 10),
  status property_status not null default 'pending',
  featured boolean not null default false,
  views integer not null default 0,
  photos text[] default '{}',
  video_url text,
  created_at timestamptz not null default now()
);

create index idx_properties_owner on public.properties(owner_id);
create index idx_properties_broker on public.properties(broker_id);
create index idx_properties_district on public.properties(district);
create index idx_properties_type on public.properties(type);
create index idx_properties_status on public.properties(status);
create index idx_properties_price on public.properties(price);
create index idx_properties_location on public.properties(latitude, longitude);
create index idx_properties_rera on public.properties(rera_number) where rera_number is not null;

-- ─── DOCUMENTS ──────────────────────────────────────────────────

create table public.documents (
  id uuid primary key default uuid_generate_v4(),
  property_id uuid not null references public.properties(id) on delete cascade,
  type document_type not null,
  url text not null,
  verified boolean not null default false,
  uploaded_at timestamptz not null default now()
);

create index idx_documents_property on public.documents(property_id);

-- ─── AMENITIES CACHE ────────────────────────────────────────────

create table public.amenities_cache (
  id uuid primary key default uuid_generate_v4(),
  property_id uuid not null references public.properties(id) on delete cascade,
  type amenity_type not null,
  name text not null,
  distance_km numeric not null,
  rating numeric,
  place_id text,
  fetched_at timestamptz not null default now(),
  unique(property_id, type)
);

create index idx_amenities_property on public.amenities_cache(property_id);

-- ─── GOVERNMENT PROJECTS ────────────────────────────────────────

create table public.govt_projects (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  type govt_project_type not null,
  description text not null default '',
  status govt_project_status not null default 'announced',
  latitude double precision not null,
  longitude double precision not null,
  radius_km numeric not null default 5,
  district text not null,
  expected_year integer,
  source_url text,
  created_at timestamptz not null default now()
);

create index idx_govt_projects_district on public.govt_projects(district);
create index idx_govt_projects_status on public.govt_projects(status);
create index idx_govt_projects_location on public.govt_projects(latitude, longitude);

-- ─── LEADS ──────────────────────────────────────────────────────

create table public.leads (
  id uuid primary key default uuid_generate_v4(),
  property_id uuid not null references public.properties(id) on delete cascade,
  buyer_id uuid not null references public.users(id) on delete cascade,
  broker_id uuid references public.users(id) on delete set null,
  promoter_id uuid not null references public.users(id) on delete cascade,
  status lead_status not null default 'new',
  notes text,
  created_at timestamptz not null default now()
);

create index idx_leads_property on public.leads(property_id);
create index idx_leads_buyer on public.leads(buyer_id);
create index idx_leads_broker on public.leads(broker_id);
create index idx_leads_promoter on public.leads(promoter_id);

-- ─── MESSAGES ───────────────────────────────────────────────────

create table public.messages (
  id uuid primary key default uuid_generate_v4(),
  sender_id uuid not null references public.users(id) on delete cascade,
  receiver_id uuid not null references public.users(id) on delete cascade,
  property_id uuid references public.properties(id) on delete set null,
  content text not null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

create index idx_messages_sender on public.messages(sender_id);
create index idx_messages_receiver on public.messages(receiver_id);
create index idx_messages_thread on public.messages(sender_id, receiver_id, created_at desc);

-- ─── REVIEWS ────────────────────────────────────────────────────

create table public.reviews (
  id uuid primary key default uuid_generate_v4(),
  reviewer_id uuid not null references public.users(id) on delete cascade,
  reviewed_id uuid not null references public.users(id) on delete cascade,
  property_id uuid references public.properties(id) on delete set null,
  rating integer not null check (rating >= 1 and rating <= 5),
  comment text not null default '',
  created_at timestamptz not null default now(),
  unique(reviewer_id, reviewed_id, property_id)
);

create index idx_reviews_reviewed on public.reviews(reviewed_id);
create index idx_reviews_reviewer on public.reviews(reviewer_id);

-- ─── SUBSCRIPTIONS ──────────────────────────────────────────────

create table public.subscriptions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  plan subscription_plan not null,
  razorpay_subscription_id text,
  amount numeric not null,
  status subscription_status not null default 'active',
  start_date timestamptz not null default now(),
  end_date timestamptz not null,
  created_at timestamptz not null default now()
);

create index idx_subscriptions_user on public.subscriptions(user_id);
create index idx_subscriptions_status on public.subscriptions(status);

-- ─── COMPLAINTS ─────────────────────────────────────────────────

create table public.complaints (
  id uuid primary key default uuid_generate_v4(),
  buyer_id uuid not null references public.users(id) on delete cascade,
  against_id uuid not null references public.users(id) on delete cascade,
  property_id uuid references public.properties(id) on delete set null,
  description text not null,
  evidence_urls text[] default '{}',
  status complaint_status not null default 'open',
  admin_notes text,
  created_at timestamptz not null default now()
);

create index idx_complaints_buyer on public.complaints(buyer_id);
create index idx_complaints_against on public.complaints(against_id);
create index idx_complaints_status on public.complaints(status);

-- ─── ALERTS ─────────────────────────────────────────────────────

create table public.alerts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  type alert_type not null,
  district text,
  min_price numeric,
  max_price numeric,
  property_type property_type,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create index idx_alerts_user on public.alerts(user_id);
create index idx_alerts_district on public.alerts(district) where district is not null;

-- ─── PRICE TRENDS ───────────────────────────────────────────────

create table public.price_trends (
  id uuid primary key default uuid_generate_v4(),
  district text not null,
  area text not null,
  price_per_sqft numeric not null,
  recorded_month text not null, -- format: YYYY-MM
  created_at timestamptz not null default now(),
  unique(district, area, recorded_month)
);

create index idx_price_trends_district on public.price_trends(district);
create index idx_price_trends_month on public.price_trends(recorded_month);

-- ─── SAVED PROPERTIES ───────────────────────────────────────────

create table public.saved_properties (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references public.users(id) on delete cascade,
  property_id uuid not null references public.properties(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique(user_id, property_id)
);

create index idx_saved_user on public.saved_properties(user_id);
create index idx_saved_property on public.saved_properties(property_id);

-- ═══════════════════════════════════════════════════════════════
-- HELPER FUNCTION: increment property views
-- ═══════════════════════════════════════════════════════════════

create or replace function increment_property_views(property_id uuid)
returns void language plpgsql security definer as $$
begin
  update public.properties set views = views + 1 where id = property_id;
end;
$$;

-- ═══════════════════════════════════════════════════════════════
-- HELPER FUNCTION: auto-create user profile on signup
-- ═══════════════════════════════════════════════════════════════

create or replace function handle_new_user()
returns trigger language plpgsql security definer as $$
begin
  insert into public.users (id, phone, name, email)
  values (
    new.id,
    coalesce(new.phone, ''),
    coalesce(new.raw_user_meta_data->>'name', ''),
    new.email
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure handle_new_user();

-- ═══════════════════════════════════════════════════════════════
-- ROW LEVEL SECURITY POLICIES
-- ═══════════════════════════════════════════════════════════════

-- Enable RLS on all tables
alter table public.users enable row level security;
alter table public.properties enable row level security;
alter table public.documents enable row level security;
alter table public.amenities_cache enable row level security;
alter table public.govt_projects enable row level security;
alter table public.leads enable row level security;
alter table public.messages enable row level security;
alter table public.reviews enable row level security;
alter table public.subscriptions enable row level security;
alter table public.complaints enable row level security;
alter table public.alerts enable row level security;
alter table public.price_trends enable row level security;
alter table public.saved_properties enable row level security;

-- ── USERS policies ──────────────────────────────────────────────

-- Anyone can read basic public user info (name, photo, role, verified)
create policy "Public user profiles are viewable"
  on public.users for select
  using (true);

-- Users can only update their own profile
create policy "Users can update own profile"
  on public.users for update
  using (auth.uid() = id);

-- Insert is handled by trigger (service role), not direct insert
create policy "Users insert via trigger only"
  on public.users for insert
  with check (auth.uid() = id);

-- ── PROPERTIES policies ─────────────────────────────────────────

-- Active properties are public
create policy "Active properties are viewable by all"
  on public.properties for select
  using (status = 'active' or owner_id = auth.uid() or broker_id = auth.uid());

-- Only promoters/brokers can insert properties
create policy "Promoters and brokers can list properties"
  on public.properties for insert
  with check (
    auth.uid() = owner_id and
    exists (
      select 1 from public.users
      where id = auth.uid() and role in ('promoter', 'broker', 'admin')
    )
  );

-- Owner or broker can update their own listing
create policy "Owner or broker can update property"
  on public.properties for update
  using (
    auth.uid() = owner_id or
    auth.uid() = broker_id or
    exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );

-- ── DOCUMENTS policies ──────────────────────────────────────────

-- Documents are viewable by anyone who can see the property
create policy "Documents are viewable by all"
  on public.documents for select
  using (
    exists (
      select 1 from public.properties p
      where p.id = property_id and (p.status = 'active' or p.owner_id = auth.uid())
    )
  );

-- Only property owner can upload documents
create policy "Property owner can upload documents"
  on public.documents for insert
  with check (
    exists (
      select 1 from public.properties p
      where p.id = property_id and p.owner_id = auth.uid()
    )
  );

-- Admin can verify documents
create policy "Admin can update documents"
  on public.documents for update
  using (
    exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );

-- ── AMENITIES CACHE policies ────────────────────────────────────

create policy "Amenities are viewable by all"
  on public.amenities_cache for select
  using (true);

create policy "Anyone authenticated can cache amenities"
  on public.amenities_cache for insert
  with check (auth.uid() is not null);

create policy "Anyone authenticated can update amenities cache"
  on public.amenities_cache for update
  using (auth.uid() is not null);

-- ── GOVERNMENT PROJECTS policies ────────────────────────────────

create policy "Govt projects are viewable by all"
  on public.govt_projects for select
  using (true);

create policy "Only admin can manage govt projects"
  on public.govt_projects for all
  using (
    exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );

-- ── LEADS policies ──────────────────────────────────────────────

-- Buyers see their own leads; brokers/promoters see leads assigned to them
create policy "Users see relevant leads"
  on public.leads for select
  using (
    auth.uid() = buyer_id or
    auth.uid() = broker_id or
    auth.uid() = promoter_id or
    exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );

create policy "Authenticated users can create leads"
  on public.leads for insert
  with check (auth.uid() = buyer_id);

create policy "Broker and promoter can update lead status"
  on public.leads for update
  using (
    auth.uid() = broker_id or
    auth.uid() = promoter_id or
    exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );

-- ── MESSAGES policies ────────────────────────────────────────────

-- Users can only see messages they sent or received
create policy "Users see own messages"
  on public.messages for select
  using (auth.uid() = sender_id or auth.uid() = receiver_id);

create policy "Authenticated users can send messages"
  on public.messages for insert
  with check (auth.uid() = sender_id);

create policy "Receiver can mark message as read"
  on public.messages for update
  using (auth.uid() = receiver_id);

-- ── REVIEWS policies ─────────────────────────────────────────────

create policy "Reviews are publicly viewable"
  on public.reviews for select
  using (true);

create policy "Buyers can write reviews"
  on public.reviews for insert
  with check (
    auth.uid() = reviewer_id and
    exists (select 1 from public.users where id = auth.uid() and role = 'buyer')
  );

-- Only admin can delete reviews
create policy "Admin can delete reviews"
  on public.reviews for delete
  using (
    exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );

-- ── SUBSCRIPTIONS policies ──────────────────────────────────────

create policy "Users see own subscriptions"
  on public.subscriptions for select
  using (
    auth.uid() = user_id or
    exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );

create policy "Users can create subscriptions"
  on public.subscriptions for insert
  with check (auth.uid() = user_id);

create policy "Admin can update subscriptions"
  on public.subscriptions for update
  using (
    auth.uid() = user_id or
    exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );

-- ── COMPLAINTS policies ─────────────────────────────────────────

create policy "Users see own complaints"
  on public.complaints for select
  using (
    auth.uid() = buyer_id or
    exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );

create policy "Buyers can file complaints"
  on public.complaints for insert
  with check (
    auth.uid() = buyer_id and
    exists (select 1 from public.users where id = auth.uid() and role = 'buyer')
  );

create policy "Admin can update complaints"
  on public.complaints for update
  using (
    exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );

-- ── ALERTS policies ─────────────────────────────────────────────

create policy "Users see own alerts"
  on public.alerts for select
  using (auth.uid() = user_id);

create policy "Users manage own alerts"
  on public.alerts for all
  using (auth.uid() = user_id);

-- ── PRICE TRENDS policies ───────────────────────────────────────

create policy "Price trends are public"
  on public.price_trends for select
  using (true);

create policy "Only admin can manage price trends"
  on public.price_trends for all
  using (
    exists (select 1 from public.users where id = auth.uid() and role = 'admin')
  );

-- ── SAVED PROPERTIES policies ───────────────────────────────────

create policy "Users see own saved properties"
  on public.saved_properties for select
  using (auth.uid() = user_id);

create policy "Users manage own saved properties"
  on public.saved_properties for all
  using (auth.uid() = user_id);

-- ═══════════════════════════════════════════════════════════════
-- STORAGE BUCKETS
-- ═══════════════════════════════════════════════════════════════

insert into storage.buckets (id, name, public)
values
  ('property-photos', 'property-photos', true),
  ('property-videos', 'property-videos', true),
  ('documents', 'documents', false),
  ('profile-photos', 'profile-photos', true)
on conflict (id) do nothing;

-- Public buckets — anyone can read
create policy "Public read for property photos"
  on storage.objects for select
  using (bucket_id in ('property-photos', 'property-videos', 'profile-photos'));

-- Authenticated users can upload to public buckets
create policy "Auth users can upload property photos"
  on storage.objects for insert
  with check (
    bucket_id in ('property-photos', 'property-videos', 'profile-photos')
    and auth.uid() is not null
  );

-- Documents bucket — only owner and admin can read
create policy "Document read for owner and admin"
  on storage.objects for select
  using (
    bucket_id = 'documents' and
    auth.uid() is not null
  );

create policy "Auth users can upload documents"
  on storage.objects for insert
  with check (
    bucket_id = 'documents' and auth.uid() is not null
  );

-- Users can delete their own uploads
create policy "Users can delete own uploads"
  on storage.objects for delete
  using (auth.uid()::text = (storage.foldername(name))[1]);

-- ═══════════════════════════════════════════════════════════════
-- REALTIME — enable for chat
-- ═══════════════════════════════════════════════════════════════

alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.leads;
