-- AI Workbench Supabase schema
-- Run this in the Supabase SQL editor before using STORE_DRIVER=supabase.

create extension if not exists vector;

create table if not exists public.content_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text,
  url text not null,
  summary text not null default '',
  keywords text[] not null default '{}',
  cover_image text,
  source_type text not null default 'article'
    check (source_type in ('youtube', 'article', 'note', 'other')),
  embedding vector(1536),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists content_items_created_at_idx
  on public.content_items (created_at desc);

create index if not exists content_items_embedding_idx
  on public.content_items
  using ivfflat (embedding vector_cosine_ops)
  with (lists = 100);

create or replace function public.match_content_items(
  query_embedding vector(1536),
  match_threshold float default 0.5,
  match_count int default 5
)
returns table (
  id uuid,
  title text,
  url text,
  summary text,
  keywords text[],
  cover_image text,
  source_type text,
  created_at timestamptz,
  similarity float
)
language sql
stable
as $$
  select
    content_items.id,
    content_items.title,
    content_items.url,
    content_items.summary,
    content_items.keywords,
    content_items.cover_image,
    content_items.source_type,
    content_items.created_at,
    1 - (content_items.embedding <=> query_embedding) as similarity
  from public.content_items
  where content_items.embedding is not null
    and 1 - (content_items.embedding <=> query_embedding) > match_threshold
  order by content_items.embedding <=> query_embedding
  limit match_count;
$$;
