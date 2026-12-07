-- Run this SQL in your Supabase Dashboard -> SQL Editor

create extension if not exists "pgcrypto";

create table if not exists public.classifications (
  id uuid primary key default gen_random_uuid(),
  predicted_class text not null check (predicted_class in ('Balut', 'Penoy', 'Baog')),
  confidence double precision not null check (confidence >= 0 and confidence <= 1),
  probabilities jsonb not null,
  image_url text,
  notes text,
  created_at timestamptz not null default now()
);

create index if not exists idx_classifications_created_at
  on public.classifications (created_at desc);

create index if not exists idx_classifications_predicted_class
  on public.classifications (predicted_class);

-- Create a public or private storage bucket named "egg-candling-images"
-- in Supabase Dashboard -> Storage, or run:
insert into storage.buckets (id, name, public)
values ('egg-candling-images', 'egg-candling-images', true)
on conflict (id) do nothing;
