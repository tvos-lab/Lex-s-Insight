-- ============================================
-- Lex's Insights — Full Database Schema
-- ============================================

-- Profiles table (extends Supabase auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  naam TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  role TEXT NOT NULL DEFAULT 'viewer' CHECK (role IN ('admin', 'viewer')),
  tier INTEGER CHECK (tier IN (1, 2, 3)),
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'inactive')),
  invited_at TIMESTAMPTZ,
  last_login TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Invites table
CREATE TABLE public.invites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email TEXT NOT NULL,
  tier INTEGER NOT NULL CHECK (tier IN (1, 2, 3)),
  token TEXT NOT NULL UNIQUE DEFAULT encode(gen_random_bytes(32), 'hex'),
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'expired')),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '7 days'),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Portfolio snapshots
CREATE TABLE public.portfolio_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  snapshot_datetime TIMESTAMPTZ NOT NULL,
  portfolio_index_value NUMERIC NOT NULL,
  source_type TEXT NOT NULL DEFAULT 'manual' CHECK (source_type IN ('csv', 'manual')),
  import_status TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Holding snapshots (per portfolio snapshot)
CREATE TABLE public.holding_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  snapshot_id UUID NOT NULL REFERENCES public.portfolio_snapshots(id) ON DELETE CASCADE,
  symbol TEXT NOT NULL,
  name TEXT NOT NULL,
  asset_class TEXT NOT NULL CHECK (asset_class IN ('ETF', 'Aandeel', 'Obligatie', 'Cash', 'Commodity', 'Crypto')),
  region TEXT NOT NULL CHECK (region IN ('Noord-Amerika', 'Europa', 'Azië', 'Opkomend', 'Globaal', 'Overig')),
  instrument_type TEXT NOT NULL CHECK (instrument_type IN ('ETF', 'Aandeel', 'Obligatie', 'Cash', 'Overig')),
  weight NUMERIC NOT NULL,
  price NUMERIC NOT NULL
);

-- Benchmark series
CREATE TABLE public.benchmark_series (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  date DATE NOT NULL,
  benchmark_name TEXT NOT NULL CHECK (benchmark_name IN ('ACWI', 'S&P 500', 'STOXX Europe')),
  benchmark_value NUMERIC NOT NULL,
  UNIQUE(date, benchmark_name)
);

-- News posts
CREATE TABLE public.news_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  intro TEXT,
  body TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'published')),
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  visible_tiers INTEGER[] NOT NULL DEFAULT '{1,2,3}',
  image_url TEXT,
  published_at TIMESTAMPTZ,
  created_by UUID NOT NULL REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Analysis posts
CREATE TABLE public.analysis_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  subtitle TEXT,
  body TEXT NOT NULL DEFAULT '',
  featured BOOLEAN NOT NULL DEFAULT FALSE,
  visible_tiers INTEGER[] NOT NULL DEFAULT '{1,2,3}',
  published_at TIMESTAMPTZ,
  created_by UUID NOT NULL REFERENCES public.profiles(id),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- Indexes
-- ============================================
CREATE INDEX idx_portfolio_snapshots_datetime ON public.portfolio_snapshots(snapshot_datetime);
CREATE INDEX idx_holding_snapshots_snapshot_id ON public.holding_snapshots(snapshot_id);
CREATE INDEX idx_benchmark_series_date ON public.benchmark_series(date);
CREATE INDEX idx_news_posts_published ON public.news_posts(status, published_at DESC);
CREATE INDEX idx_analysis_posts_published ON public.analysis_posts(published_at DESC);
CREATE INDEX idx_invites_token ON public.invites(token);
CREATE INDEX idx_invites_email ON public.invites(email);

-- ============================================
-- Row Level Security
-- ============================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.invites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.portfolio_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.holding_snapshots ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.benchmark_series ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.news_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analysis_posts ENABLE ROW LEVEL SECURITY;

-- Helper function to get current user's profile
CREATE OR REPLACE FUNCTION public.get_user_role()
RETURNS TEXT AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid()
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

CREATE OR REPLACE FUNCTION public.get_user_tier()
RETURNS INTEGER AS $$
  SELECT tier FROM public.profiles WHERE id = auth.uid()
$$ LANGUAGE SQL SECURITY DEFINER STABLE;

-- ============================================
-- PROFILES policies
-- ============================================
-- Users can read their own profile
CREATE POLICY "Users can view own profile"
  ON public.profiles FOR SELECT
  USING (id = auth.uid());

-- Admin can view all profiles
CREATE POLICY "Admin can view all profiles"
  ON public.profiles FOR SELECT
  USING (public.get_user_role() = 'admin');

-- Admin can update all profiles
CREATE POLICY "Admin can update all profiles"
  ON public.profiles FOR UPDATE
  USING (public.get_user_role() = 'admin');

-- Users can update their own profile (limited fields handled in app)
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE
  USING (id = auth.uid());

-- Allow insert for new user registration (service role or trigger)
CREATE POLICY "Allow insert for registration"
  ON public.profiles FOR INSERT
  WITH CHECK (id = auth.uid());

-- ============================================
-- INVITES policies
-- ============================================
-- Only admin can manage invites
CREATE POLICY "Admin can manage invites"
  ON public.invites FOR ALL
  USING (public.get_user_role() = 'admin');

-- Anyone can read an invite by token (for registration flow)
CREATE POLICY "Anyone can read invite by token"
  ON public.invites FOR SELECT
  USING (TRUE);

-- ============================================
-- PORTFOLIO_SNAPSHOTS policies
-- ============================================
-- Admin can do everything
CREATE POLICY "Admin full access to portfolio snapshots"
  ON public.portfolio_snapshots FOR ALL
  USING (public.get_user_role() = 'admin');

-- Tier 1 and 2 can view
CREATE POLICY "Tier 1 and 2 can view portfolio snapshots"
  ON public.portfolio_snapshots FOR SELECT
  USING (
    public.get_user_role() = 'viewer'
    AND public.get_user_tier() IN (1, 2)
  );

-- ============================================
-- HOLDING_SNAPSHOTS policies
-- ============================================
-- Admin can do everything
CREATE POLICY "Admin full access to holding snapshots"
  ON public.holding_snapshots FOR ALL
  USING (public.get_user_role() = 'admin');

-- Tier 1 can view
CREATE POLICY "Tier 1 can view holding snapshots"
  ON public.holding_snapshots FOR SELECT
  USING (
    public.get_user_role() = 'viewer'
    AND public.get_user_tier() = 1
  );

-- ============================================
-- BENCHMARK_SERIES policies
-- ============================================
-- Admin can do everything
CREATE POLICY "Admin full access to benchmark series"
  ON public.benchmark_series FOR ALL
  USING (public.get_user_role() = 'admin');

-- Tier 1 and 2 can view
CREATE POLICY "Tier 1 and 2 can view benchmark series"
  ON public.benchmark_series FOR SELECT
  USING (
    public.get_user_role() = 'viewer'
    AND public.get_user_tier() IN (1, 2)
  );

-- ============================================
-- NEWS_POSTS policies
-- ============================================
-- Admin can do everything
CREATE POLICY "Admin full access to news posts"
  ON public.news_posts FOR ALL
  USING (public.get_user_role() = 'admin');

-- Viewers can see published posts matching their tier
CREATE POLICY "Viewers can see published news for their tier"
  ON public.news_posts FOR SELECT
  USING (
    status = 'published'
    AND public.get_user_tier() = ANY(visible_tiers)
  );

-- ============================================
-- ANALYSIS_POSTS policies
-- ============================================
-- Admin can do everything
CREATE POLICY "Admin full access to analysis posts"
  ON public.analysis_posts FOR ALL
  USING (public.get_user_role() = 'admin');

-- Viewers can see published analyses matching their tier
CREATE POLICY "Viewers can see analyses for their tier"
  ON public.analysis_posts FOR SELECT
  USING (
    published_at IS NOT NULL
    AND public.get_user_tier() = ANY(visible_tiers)
  );

-- ============================================
-- Trigger: auto-create profile on auth signup
-- ============================================
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, naam, email, role, tier, status)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'naam', NEW.raw_user_meta_data->>'name', ''),
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'role', 'viewer'),
    (NEW.raw_user_meta_data->>'tier')::INTEGER,
    'active'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
