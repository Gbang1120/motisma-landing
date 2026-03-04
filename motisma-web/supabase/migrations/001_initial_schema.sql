-- ============================================================
-- MOTISMA — Schema initial
-- ============================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================================
-- TABLE : profiles (extension de auth.users)
-- ============================================================
CREATE TABLE profiles (
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  username TEXT NOT NULL UNIQUE,
  display_name TEXT,
  avatar_url TEXT,
  country_code TEXT NOT NULL DEFAULT 'CH',
  region TEXT,
  city TEXT,
  preferred_language TEXT NOT NULL DEFAULT 'fr',
  deck_language TEXT NOT NULL DEFAULT 'fr',
  player_type TEXT NOT NULL DEFAULT 'independent',
  league_id UUID,
  bio TEXT,
  elo_standard INTEGER NOT NULL DEFAULT 1200,
  elo_expanded INTEGER NOT NULL DEFAULT 1200,
  rank_standard TEXT NOT NULL DEFAULT 'Bronze',
  rank_expanded TEXT NOT NULL DEFAULT 'Bronze',
  total_matches INTEGER NOT NULL DEFAULT 0,
  total_wins INTEGER NOT NULL DEFAULT 0,
  total_losses INTEGER NOT NULL DEFAULT 0,
  current_win_streak INTEGER NOT NULL DEFAULT 0,
  best_win_streak INTEGER NOT NULL DEFAULT 0,
  matches_this_month INTEGER NOT NULL DEFAULT 0,
  profile_visibility TEXT NOT NULL DEFAULT 'public',
  voice_enabled BOOLEAN NOT NULL DEFAULT TRUE,
  trust_score NUMERIC(3,2) NOT NULL DEFAULT 1.00,
  is_banned BOOLEAN NOT NULL DEFAULT FALSE,
  ban_reason TEXT,
  ban_until TIMESTAMPTZ,
  onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
  last_active_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_profiles_elo_standard ON profiles(elo_standard DESC);
CREATE INDEX idx_profiles_elo_expanded ON profiles(elo_expanded DESC);
CREATE INDEX idx_profiles_country ON profiles(country_code, elo_standard DESC);
CREATE INDEX idx_profiles_city ON profiles(city, elo_standard DESC);
CREATE INDEX idx_profiles_username ON profiles(username);

-- ============================================================
-- TABLE : leagues
-- ============================================================
CREATE TABLE leagues (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  league_name TEXT NOT NULL,
  description TEXT,
  country_code TEXT NOT NULL,
  region TEXT,
  city TEXT NOT NULL,
  organizer_user_id UUID REFERENCES profiles(user_id),
  logo_url TEXT,
  website_url TEXT,
  discord_url TEXT,
  subscription_tier TEXT NOT NULL DEFAULT 'free',
  member_count INTEGER NOT NULL DEFAULT 0,
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  latitude NUMERIC(10,7),
  longitude NUMERIC(10,7),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_leagues_city ON leagues(city);
CREATE INDEX idx_leagues_country ON leagues(country_code);

-- Add FK to profiles
ALTER TABLE profiles ADD CONSTRAINT fk_profiles_league FOREIGN KEY (league_id) REFERENCES leagues(id);

-- ============================================================
-- TABLE : decks
-- ============================================================
CREATE TABLE decks (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(user_id) ON DELETE CASCADE NOT NULL,
  deck_name TEXT NOT NULL,
  format TEXT NOT NULL DEFAULT 'standard',
  archetype TEXT,
  card_language TEXT NOT NULL DEFAULT 'fr',
  deck_list JSONB NOT NULL DEFAULT '[]'::JSONB,
  total_cards INTEGER NOT NULL DEFAULT 0,
  is_validated BOOLEAN NOT NULL DEFAULT FALSE,
  validation_errors JSONB,
  validated_at TIMESTAMPTZ,
  total_matches INTEGER NOT NULL DEFAULT 0,
  total_wins INTEGER NOT NULL DEFAULT 0,
  win_rate NUMERIC(5,2) NOT NULL DEFAULT 0.00,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_decks_user ON decks(user_id);
CREATE INDEX idx_decks_format ON decks(format);

-- ============================================================
-- TABLE : matches
-- ============================================================
CREATE TABLE matches (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  player1_id UUID REFERENCES profiles(user_id) NOT NULL,
  player2_id UUID REFERENCES profiles(user_id) NOT NULL,
  player1_deck_id UUID REFERENCES decks(id),
  player2_deck_id UUID REFERENCES decks(id),
  winner_id UUID REFERENCES profiles(user_id),
  result TEXT NOT NULL DEFAULT 'pending',
  format TEXT NOT NULL DEFAULT 'standard',
  match_type TEXT NOT NULL DEFAULT 'ranked',
  match_duration_seconds INTEGER,
  total_turns INTEGER,
  player1_elo_before INTEGER,
  player1_elo_after INTEGER,
  player2_elo_before INTEGER,
  player2_elo_after INTEGER,
  elo_change INTEGER,
  player1_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  player2_confirmed BOOLEAN NOT NULL DEFAULT FALSE,
  player1_reported_winner UUID,
  player2_reported_winner UUID,
  ai_confidence_score NUMERIC(3,2) DEFAULT 1.00,
  flagged_for_review BOOLEAN NOT NULL DEFAULT FALSE,
  review_status TEXT,
  review_notes TEXT,
  lobby_code TEXT,
  lobby_status TEXT NOT NULL DEFAULT 'waiting',
  video_url TEXT,
  match_log JSONB DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  started_at TIMESTAMPTZ,
  ended_at TIMESTAMPTZ,
  CONSTRAINT different_players CHECK (player1_id != player2_id)
);

CREATE INDEX idx_matches_player1 ON matches(player1_id, created_at DESC);
CREATE INDEX idx_matches_player2 ON matches(player2_id, created_at DESC);
CREATE INDEX idx_matches_lobby ON matches(lobby_code) WHERE lobby_status = 'waiting';

-- ============================================================
-- TABLE : waitlist
-- ============================================================
CREATE TABLE waitlist (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  country_code TEXT,
  city TEXT,
  preferred_format TEXT,
  preferred_language TEXT DEFAULT 'fr',
  referral_code TEXT,
  referred_by UUID REFERENCES waitlist(id),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  confirmed BOOLEAN DEFAULT FALSE,
  confirmation_token TEXT
);

-- ============================================================
-- TABLE : blog_posts
-- ============================================================
CREATE TABLE blog_posts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT NOT NULL UNIQUE,
  locale TEXT NOT NULL DEFAULT 'fr',
  title TEXT NOT NULL,
  excerpt TEXT,
  content TEXT NOT NULL,
  cover_image_url TEXT,
  author TEXT DEFAULT 'Motisma Team',
  tags TEXT[],
  published BOOLEAN DEFAULT FALSE,
  published_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE : notifications
-- ============================================================
CREATE TABLE notifications (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES profiles(user_id) ON DELETE CASCADE NOT NULL,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  body TEXT,
  data JSONB,
  read BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_notifications_user ON notifications(user_id, created_at DESC);

-- ============================================================
-- TABLE : reports
-- ============================================================
CREATE TABLE reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  reporter_id UUID REFERENCES profiles(user_id) NOT NULL,
  reported_user_id UUID REFERENCES profiles(user_id),
  match_id UUID REFERENCES matches(id),
  reason TEXT NOT NULL,
  description TEXT,
  evidence_urls TEXT[],
  status TEXT NOT NULL DEFAULT 'open',
  admin_notes TEXT,
  resolved_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================
-- TABLE : audit_log
-- ============================================================
CREATE TABLE audit_log (
  id BIGSERIAL PRIMARY KEY,
  user_id UUID,
  action TEXT NOT NULL,
  resource_type TEXT,
  resource_id UUID,
  details JSONB,
  ip_address INET,
  user_agent TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_audit_user ON audit_log(user_id, created_at DESC);

-- ============================================================
-- TRIGGER : Auto-create profile on signup
-- ============================================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, username)
  VALUES (
    NEW.id,
    COALESCE(
      NEW.raw_user_meta_data ->> 'username',
      'player_' || LEFT(NEW.id::TEXT, 8)
    )
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();
