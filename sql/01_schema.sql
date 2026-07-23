-- ============================================================
-- AR RAHMAN SHOPPING — Database Schema
-- Run this FIRST in the Supabase SQL Editor.
-- ============================================================

-- =========================
-- 1. CATEGORIES
-- =========================
CREATE TABLE IF NOT EXISTS public.categories (
  id            uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  name          text        NOT NULL UNIQUE,
  image_url     text,
  display_order integer     NOT NULL DEFAULT 0
);

COMMENT ON TABLE public.categories IS 'Product categories displayed on the home screen.';

-- =========================
-- 2. PRODUCTS
-- =========================
CREATE TABLE IF NOT EXISTS public.products (
  id            uuid          PRIMARY KEY DEFAULT gen_random_uuid(),
  name          text          NOT NULL,
  description   text,
  price         numeric(10,2) NOT NULL CHECK (price >= 0),
  category_id   uuid          NOT NULL REFERENCES public.categories(id) ON DELETE RESTRICT,
  image_url     text,
  stock_status  text          NOT NULL DEFAULT 'in_stock'
                              CHECK (stock_status IN ('in_stock', 'out_of_stock', 'low_stock')),
  created_at    timestamptz   DEFAULT now()
);

COMMENT ON TABLE public.products IS 'All products available in the store.';

-- =========================
-- 3. PROFILES
-- =========================
-- Extends auth.users with app-specific fields.
CREATE TABLE IF NOT EXISTS public.profiles (
  id          uuid    PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role        text    NOT NULL DEFAULT 'customer'
                      CHECK (role IN ('customer', 'admin')),
  name        text,
  phone       text,
  created_at  timestamptz DEFAULT now()
);

COMMENT ON TABLE public.profiles IS 'Public profile for every authenticated user (customer or admin).';

-- =========================
-- 4. CART ITEMS
-- =========================
CREATE TABLE IF NOT EXISTS public.cart_items (
  user_id     uuid    NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_id  uuid    NOT NULL REFERENCES public.products(id) ON DELETE CASCADE,
  quantity    integer NOT NULL DEFAULT 1 CHECK (quantity > 0),
  PRIMARY KEY (user_id, product_id)
);

COMMENT ON TABLE public.cart_items IS 'Shopping-cart rows; one row per user+product combination.';

-- =========================
-- 5. ORDERS
-- =========================
CREATE TABLE IF NOT EXISTS public.orders (
  id          uuid          PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid          NOT NULL REFERENCES auth.users(id),
  items       jsonb         NOT NULL,
  total       numeric(10,2) NOT NULL,
  status      text          NOT NULL DEFAULT 'placed'
                            CHECK (status IN ('placed', 'confirmed', 'delivered')),
  created_at  timestamptz   DEFAULT now()
);

COMMENT ON TABLE public.orders IS 'Completed orders with a JSONB snapshot of purchased items.';


-- ============================================================
-- ROW-LEVEL SECURITY
-- ============================================================

-- Helper: returns TRUE when the current user has role = 'admin'.
-- Used inside multiple policies below.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS boolean AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

COMMENT ON FUNCTION public.is_admin() IS 'Returns true if the authenticated user is an admin.';

-- ─── CATEGORIES ─────────────────────────────────────────────
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;

-- Anyone (including anonymous / not-logged-in) can read categories.
CREATE POLICY "categories: anyone can read"
  ON public.categories FOR SELECT
  USING (true);

-- Only admins can insert new categories.
CREATE POLICY "categories: admins can insert"
  ON public.categories FOR INSERT
  WITH CHECK (public.is_admin());

-- Only admins can update categories.
CREATE POLICY "categories: admins can update"
  ON public.categories FOR UPDATE
  USING (public.is_admin());

-- Only admins can delete categories.
CREATE POLICY "categories: admins can delete"
  ON public.categories FOR DELETE
  USING (public.is_admin());

-- ─── PRODUCTS ───────────────────────────────────────────────
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "products: anyone can read"
  ON public.products FOR SELECT
  USING (true);

CREATE POLICY "products: admins can insert"
  ON public.products FOR INSERT
  WITH CHECK (public.is_admin());

CREATE POLICY "products: admins can update"
  ON public.products FOR UPDATE
  USING (public.is_admin());

CREATE POLICY "products: admins can delete"
  ON public.products FOR DELETE
  USING (public.is_admin());

-- ─── PROFILES ───────────────────────────────────────────────
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- Users can read their own profile; admins can read all profiles.
CREATE POLICY "profiles: read own or admin reads all"
  ON public.profiles FOR SELECT
  USING (id = auth.uid() OR public.is_admin());

-- Users can update only their own profile row.
CREATE POLICY "profiles: update own"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid());

-- ─── CART ITEMS ─────────────────────────────────────────────
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "cart_items: users manage own rows"
  ON public.cart_items FOR SELECT
  USING (user_id = auth.uid());

CREATE POLICY "cart_items: users insert own"
  ON public.cart_items FOR INSERT
  WITH CHECK (user_id = auth.uid());

CREATE POLICY "cart_items: users update own"
  ON public.cart_items FOR UPDATE
  USING (user_id = auth.uid());

CREATE POLICY "cart_items: users delete own"
  ON public.cart_items FOR DELETE
  USING (user_id = auth.uid());

-- ─── ORDERS ─────────────────────────────────────────────────
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- Users see their own orders; admins see everything.
CREATE POLICY "orders: read own or admin reads all"
  ON public.orders FOR SELECT
  USING (user_id = auth.uid() OR public.is_admin());

-- Users can place (insert) their own orders.
CREATE POLICY "orders: users insert own"
  ON public.orders FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Only admins can update order status (confirm / deliver).
CREATE POLICY "orders: admins can update"
  ON public.orders FOR UPDATE
  USING (public.is_admin());


-- ============================================================
-- AUTO-CREATE PROFILE ON SIGN-UP
-- ============================================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger AS $$
BEGIN
  INSERT INTO public.profiles (id, role, name)
  VALUES (new.id, 'customer', COALESCE(new.raw_user_meta_data->>'name', ''));
  RETURN new;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

COMMENT ON FUNCTION public.handle_new_user() IS
  'Trigger function: creates a profiles row whenever a new auth user signs up.';

-- Drop the trigger first (safe for re-runs).
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();


-- ============================================================
-- STORAGE — product-images bucket & policies
-- ============================================================

-- Create the bucket if it doesn't already exist.
INSERT INTO storage.buckets (id, name, public)
VALUES ('product-images', 'product-images', true)
ON CONFLICT (id) DO NOTHING;

-- Anyone can view / download product images (public bucket).
CREATE POLICY "product-images: public read"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'product-images');

-- Only admins can upload images.
CREATE POLICY "product-images: admins can upload"
  ON storage.objects FOR INSERT
  WITH CHECK (
    bucket_id = 'product-images'
    AND public.is_admin()
  );

-- Only admins can overwrite / rename images.
CREATE POLICY "product-images: admins can update"
  ON storage.objects FOR UPDATE
  USING (
    bucket_id = 'product-images'
    AND public.is_admin()
  );

-- Only admins can delete images.
CREATE POLICY "product-images: admins can delete"
  ON storage.objects FOR DELETE
  USING (
    bucket_id = 'product-images'
    AND public.is_admin()
  );
