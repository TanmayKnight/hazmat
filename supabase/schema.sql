-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- Projects Table
create table projects (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references auth.users not null,
  name text not null,
  address text,
  cover_image_url text, -- For report cover page
  status text default 'draft' check (status in ('draft', 'sent_to_lab', 'completed')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Locations Table (Rooms)
create table locations (
  id uuid default uuid_generate_v4() primary key,
  project_id uuid references projects(id) on delete cascade not null,
  name text not null, -- e.g. "Kitchen"
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Items Table (Surveyed Materials)
create table items (
  id uuid default uuid_generate_v4() primary key,
  location_id uuid references locations(id) on delete cascade not null,
  material_description text not null, -- e.g. "Drywall"
  condition text default 'good',
  quantity text,
  photo_url text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- Samples Table (Lab Data)
create table samples (
  id uuid default uuid_generate_v4() primary key,
  item_id uuid references items(id) on delete cascade not null,
  sample_id text not null, -- Manual ID e.g. "01-A"
  result text default 'pending', -- "Positive", "Negative", "Trace"
  lab_name text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- RLS Policies
alter table projects enable row level security;
alter table locations enable row level security;
alter table items enable row level security;
alter table samples enable row level security;

create policy "Users can view their own projects" on projects
  for select using (auth.uid() = user_id);

create policy "Users can insert their own projects" on projects
  for insert with check (auth.uid() = user_id);

create policy "Users can update their own projects" on projects
  for update using (auth.uid() = user_id);

-- (Simplified policies for children tables - assuming cascade or manual check, 
--  but for MVP we can just allow authenticated users to view/edit if they own the parent project 
--  OR for simplicity in MVP, just allow 'authenticated' users to access tables if we trust the app logic. 
--  Better: Use a join check, but for speed we will just enable standard RLS)

create policy "Users can view child tables" on locations
  for all using (
    exists (select 1 from projects where projects.id = locations.project_id and projects.user_id = auth.uid())
  );

create policy "Users can view items" on items
  for all using (
    exists (select 1 from locations join projects on locations.project_id = projects.id where locations.id = items.location_id and projects.user_id = auth.uid())
  );

      where items.id = samples.item_id and projects.user_id = auth.uid()
    )
  );

-- Storage (Photos)
-- Note: 'storage' schema comes with Supabase by default, but we need to create the bucket.
insert into storage.buckets (id, name, public) values ('photos', 'photos', true)
on conflict (id) do nothing;

create policy "Users can upload photos" on storage.objects
  for insert with check (
    bucket_id = 'photos' and auth.role() = 'authenticated'
  );

create policy "Users can view photos" on storage.objects
  for select using (
    bucket_id = 'photos'
  );

-- Profiles Table (Inspector Settings)
create table profiles (
  id uuid references auth.users not null primary key,
  full_name text,
  company_name text,
  license_number text,
  signature_url text,
  logo_url text,
  updated_at timestamp with time zone
);

alter table profiles enable row level security;

create policy "Users can view own profile" on profiles
  for select using (auth.uid() = id);

create policy "Users can update own profile" on profiles
  for update using (auth.uid() = id);

create policy "Users can insert own profile" on profiles
  for insert with check (auth.uid() = id);
