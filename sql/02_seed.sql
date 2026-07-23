-- ============================================================
-- AR RAHMAN SHOPPING — Seed Data
-- Run this AFTER 01_schema.sql in the Supabase SQL Editor.
-- Safe to re-run: uses ON CONFLICT (name) DO NOTHING.
-- ============================================================

INSERT INTO public.categories (name, image_url, display_order) VALUES
  ('Dry Fruits',     NULL, 1),
  ('Stationeries',   NULL, 2),
  ('Fancy Items',    NULL, 3),
  ('Gifts & Toys',   NULL, 4),
  ('Cosmetics',      NULL, 5),
  ('Hand Bag',       NULL, 6),
  ('Plastic Items',  NULL, 7),
  ('House Keeping',  NULL, 8)
ON CONFLICT (name) DO NOTHING;
