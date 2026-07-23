-- ============================================================
-- AR RAHMAN SHOPPING — Security Audit & RLS Policies Update
-- Run this in the Supabase SQL Editor to enforce strict RLS
-- and prevent privilege escalation (role changes).
-- ============================================================

-- 1. Ensure RLS is active on all tables
ALTER TABLE public.categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cart_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;

-- 2. Drop all existing policies to avoid duplicates / conflicts
DROP POLICY IF EXISTS "categories: anyone can read" ON public.categories;
DROP POLICY IF EXISTS "categories: admins can insert" ON public.categories;
DROP POLICY IF EXISTS "categories: admins can update" ON public.categories;
DROP POLICY IF EXISTS "categories: admins can delete" ON public.categories;

DROP POLICY IF EXISTS "products: anyone can read" ON public.products;
DROP POLICY IF EXISTS "products: admins can insert" ON public.products;
DROP POLICY IF EXISTS "products: admins can update" ON public.products;
DROP POLICY IF EXISTS "products: admins can delete" ON public.products;

DROP POLICY IF EXISTS "profiles: read own or admin reads all" ON public.profiles;
DROP POLICY IF EXISTS "profiles: update own" ON public.profiles;

DROP POLICY IF EXISTS "cart_items: users manage own rows" ON public.cart_items;
DROP POLICY IF EXISTS "cart_items: users insert own" ON public.cart_items;
DROP POLICY IF EXISTS "cart_items: users update own" ON public.cart_items;
DROP POLICY IF EXISTS "cart_items: users delete own" ON public.cart_items;

DROP POLICY IF EXISTS "orders: read own or admin reads all" ON public.orders;
DROP POLICY IF EXISTS "orders: users insert own" ON public.orders;
DROP POLICY IF EXISTS "orders: admins can update" ON public.orders;


-- ============================================================
-- CATEGORIES POLICIES
-- ============================================================
CREATE POLICY "categories: public read"
  ON public.categories FOR SELECT
  USING (true);

CREATE POLICY "categories: admin write"
  ON public.categories FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());


-- ============================================================
-- PRODUCTS POLICIES
-- ============================================================
CREATE POLICY "products: public read"
  ON public.products FOR SELECT
  USING (true);

CREATE POLICY "products: admin write"
  ON public.products FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());


-- ============================================================
-- PROFILES POLICIES
-- ============================================================
-- User can read their own profile. Admin can also read all profiles
-- to display customer details on the Manage Orders page.
CREATE POLICY "profiles: read own or admin"
  ON public.profiles FOR SELECT
  USING (id = auth.uid() OR public.is_admin());

-- User can update their own name or phone, but cannot escalate role (handled by trigger below).
CREATE POLICY "profiles: update own"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());


-- ============================================================
-- CART ITEMS POLICIES
-- ============================================================
-- Users can only select, insert, update, or delete their own cart items.
CREATE POLICY "cart_items: user access"
  ON public.cart_items FOR ALL
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());


-- ============================================================
-- ORDERS POLICIES
-- ============================================================
-- Users can read their own orders. Admin can read all orders.
CREATE POLICY "orders: read own or admin"
  ON public.orders FOR SELECT
  USING (user_id = auth.uid() OR public.is_admin());

-- Users can place (insert) their own orders.
CREATE POLICY "orders: insert own"
  ON public.orders FOR INSERT
  WITH CHECK (user_id = auth.uid());

-- Only admins can update orders (e.g. change status to confirmed/delivered).
CREATE POLICY "orders: admin update"
  ON public.orders FOR UPDATE
  USING (public.is_admin())
  WITH CHECK (public.is_admin());


-- ============================================================
-- SECURITY: PREVENT ROLE COLUMN UPDATE VIA APP API
-- ============================================================
-- A trigger that intercepts update operations on the profiles table.
-- If an app-facing user tries to modify the 'role' column, the update
-- is silently ignored for the role column, keeping it unchanged.
CREATE OR REPLACE FUNCTION public.prevent_profile_role_update()
RETURNS trigger AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    -- If the database role is authenticated or anonymous (client API), block changing 'role'
    IF current_setting('role', true) IN ('authenticated', 'anon') THEN
      NEW.role := OLD.role; -- Revert the role change to the old value
    END IF;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Drop trigger if exists
DROP TRIGGER IF EXISTS check_profile_role_update ON public.profiles;

-- Create the trigger
CREATE TRIGGER check_profile_role_update
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.prevent_profile_role_update();
