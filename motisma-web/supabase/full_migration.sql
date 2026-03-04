-- ============================================================
-- MOTISMA — MIGRATION COMPLETE
-- Copie-colle tout dans Supabase SQL Editor > New Query > Run
-- ============================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- ============================================================
-- 1. TABLES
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
  is_streamer BOOLEAN DEFAULT FALSE,
  streamer_overlay_key UUID DEFAULT gen_random_uuid(),
  last_active_at TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_profiles_elo_standard ON profiles(elo_standard DESC);
CREATE INDEX idx_profiles_elo_expanded ON profiles(elo_expanded DESC);
CREATE INDEX idx_profiles_country ON profiles(country_code, elo_standard DESC);
CREATE INDEX idx_profiles_city ON profiles(city, elo_standard DESC);
CREATE INDEX idx_profiles_username ON profiles(username);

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

ALTER TABLE profiles ADD CONSTRAINT fk_profiles_league FOREIGN KEY (league_id) REFERENCES leagues(id);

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

CREATE TABLE linked_accounts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('twitch', 'kick', 'discord')),
  platform_user_id TEXT NOT NULL,
  platform_username TEXT NOT NULL,
  platform_display_name TEXT,
  platform_avatar_url TEXT,
  access_token TEXT,
  refresh_token TEXT,
  token_expires_at TIMESTAMPTZ,
  is_live BOOLEAN DEFAULT FALSE,
  stream_url TEXT,
  connected_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, platform),
  UNIQUE(platform, platform_user_id)
);

CREATE INDEX idx_linked_accounts_user ON linked_accounts(user_id);
CREATE INDEX idx_linked_accounts_platform ON linked_accounts(platform, platform_user_id);
CREATE INDEX idx_linked_accounts_live ON linked_accounts(is_live) WHERE is_live = TRUE;

-- ============================================================
-- 2. TRIGGER : Auto-create profile on signup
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

-- ============================================================
-- 3. ROW LEVEL SECURITY
-- ============================================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT
  USING (profile_visibility = 'public' OR user_id = auth.uid());
CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (user_id = auth.uid()) WITH CHECK (user_id = auth.uid());

ALTER TABLE decks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own decks" ON decks FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can create own decks" ON decks FOR INSERT WITH CHECK (user_id = auth.uid());
CREATE POLICY "Users can update own decks" ON decks FOR UPDATE USING (user_id = auth.uid());
CREATE POLICY "Users can delete own decks" ON decks FOR DELETE USING (user_id = auth.uid());

ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Participants can view their matches"
  ON matches FOR SELECT
  USING (player1_id = auth.uid() OR player2_id = auth.uid() OR result IN ('player1_win', 'player2_win', 'draw'));
CREATE POLICY "Authenticated users can create matches"
  ON matches FOR INSERT WITH CHECK (auth.uid() IS NOT NULL AND player1_id = auth.uid());
CREATE POLICY "Participants can update their matches"
  ON matches FOR UPDATE USING (player1_id = auth.uid() OR player2_id = auth.uid());

ALTER TABLE waitlist ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can join waitlist" ON waitlist FOR INSERT WITH CHECK (true);
CREATE POLICY "Only admins can read waitlist" ON waitlist FOR SELECT USING (auth.jwt() ->> 'role' = 'admin');

ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public can read published posts" ON blog_posts FOR SELECT USING (published = true);

ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own notifications" ON notifications FOR SELECT USING (user_id = auth.uid());
CREATE POLICY "Users can update own notifications" ON notifications FOR UPDATE USING (user_id = auth.uid());

ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can create reports" ON reports FOR INSERT WITH CHECK (reporter_id = auth.uid());
CREATE POLICY "Users can view own reports" ON reports FOR SELECT USING (reporter_id = auth.uid());

ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;

ALTER TABLE leagues ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Leagues are publicly viewable" ON leagues FOR SELECT USING (true);
CREATE POLICY "Organizers can update their league" ON leagues FOR UPDATE USING (organizer_user_id = auth.uid());

ALTER TABLE linked_accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view own linked accounts" ON linked_accounts FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own linked accounts" ON linked_accounts FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own linked accounts" ON linked_accounts FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own linked accounts" ON linked_accounts FOR DELETE USING (auth.uid() = user_id);
CREATE POLICY "Public can view live streamers" ON linked_accounts FOR SELECT USING (is_live = TRUE);

-- ============================================================
-- 4. FUNCTIONS
-- ============================================================

CREATE OR REPLACE FUNCTION generate_lobby_code()
RETURNS TEXT
LANGUAGE plpgsql AS $$
DECLARE
  v_code TEXT;
  v_exists BOOLEAN;
BEGIN
  LOOP
    v_code := LPAD(FLOOR(RANDOM() * 1000000)::TEXT, 6, '0');
    SELECT EXISTS(
      SELECT 1 FROM matches
      WHERE lobby_code = v_code
      AND lobby_status IN ('waiting', 'ready', 'in_progress')
    ) INTO v_exists;
    IF NOT v_exists THEN RETURN v_code; END IF;
  END LOOP;
END;
$$;

CREATE OR REPLACE FUNCTION calculate_and_apply_elo(
  p_match_id UUID,
  p_winner_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_match RECORD;
  v_winner_elo INTEGER;
  v_loser_elo INTEGER;
  v_loser_id UUID;
  v_k_winner INTEGER;
  v_k_loser INTEGER;
  v_expected NUMERIC;
  v_new_winner_elo INTEGER;
  v_new_loser_elo INTEGER;
  v_elo_change INTEGER;
  v_winner_rank TEXT;
  v_loser_rank TEXT;
  v_format TEXT;
BEGIN
  SELECT * INTO v_match FROM matches WHERE id = p_match_id;
  IF v_match IS NULL THEN RAISE EXCEPTION 'Match not found'; END IF;
  IF v_match.result != 'pending' THEN RAISE EXCEPTION 'Match already resolved'; END IF;

  IF p_winner_id = v_match.player1_id THEN
    v_loser_id := v_match.player2_id;
  ELSIF p_winner_id = v_match.player2_id THEN
    v_loser_id := v_match.player1_id;
  ELSE
    RAISE EXCEPTION 'Winner must be a participant';
  END IF;

  v_format := v_match.format;

  IF v_format = 'standard' THEN
    SELECT elo_standard INTO v_winner_elo FROM profiles WHERE user_id = p_winner_id;
    SELECT elo_standard INTO v_loser_elo FROM profiles WHERE user_id = v_loser_id;
  ELSE
    SELECT elo_expanded INTO v_winner_elo FROM profiles WHERE user_id = p_winner_id;
    SELECT elo_expanded INTO v_loser_elo FROM profiles WHERE user_id = v_loser_id;
  END IF;

  SELECT CASE WHEN total_matches < 30 THEN 40 WHEN elo_standard >= 2000 THEN 16 ELSE 32 END
    INTO v_k_winner FROM profiles WHERE user_id = p_winner_id;
  SELECT CASE WHEN total_matches < 30 THEN 40 WHEN elo_standard >= 2000 THEN 16 ELSE 32 END
    INTO v_k_loser FROM profiles WHERE user_id = v_loser_id;

  v_expected := 1.0 / (1.0 + POWER(10, (v_loser_elo - v_winner_elo)::NUMERIC / 400));
  v_new_winner_elo := v_winner_elo + ROUND(v_k_winner * (1 - v_expected));
  v_new_loser_elo := GREATEST(0, v_loser_elo + ROUND(v_k_loser * (0 - (1 - v_expected))));
  v_elo_change := v_new_winner_elo - v_winner_elo;

  v_winner_rank := CASE
    WHEN v_new_winner_elo >= 2000 THEN 'Master'
    WHEN v_new_winner_elo >= 1800 THEN 'Diamond'
    WHEN v_new_winner_elo >= 1600 THEN 'Platinum'
    WHEN v_new_winner_elo >= 1400 THEN 'Gold'
    WHEN v_new_winner_elo >= 1200 THEN 'Silver'
    ELSE 'Bronze' END;

  v_loser_rank := CASE
    WHEN v_new_loser_elo >= 2000 THEN 'Master'
    WHEN v_new_loser_elo >= 1800 THEN 'Diamond'
    WHEN v_new_loser_elo >= 1600 THEN 'Platinum'
    WHEN v_new_loser_elo >= 1400 THEN 'Gold'
    WHEN v_new_loser_elo >= 1200 THEN 'Silver'
    ELSE 'Bronze' END;

  IF v_format = 'standard' THEN
    UPDATE profiles SET elo_standard = v_new_winner_elo, rank_standard = v_winner_rank,
      total_matches = total_matches + 1, total_wins = total_wins + 1,
      matches_this_month = matches_this_month + 1,
      current_win_streak = current_win_streak + 1,
      best_win_streak = GREATEST(best_win_streak, current_win_streak + 1),
      last_active_at = NOW(), updated_at = NOW()
    WHERE user_id = p_winner_id;

    UPDATE profiles SET elo_standard = v_new_loser_elo, rank_standard = v_loser_rank,
      total_matches = total_matches + 1, total_losses = total_losses + 1,
      matches_this_month = matches_this_month + 1, current_win_streak = 0,
      last_active_at = NOW(), updated_at = NOW()
    WHERE user_id = v_loser_id;
  ELSE
    UPDATE profiles SET elo_expanded = v_new_winner_elo, rank_expanded = v_winner_rank,
      total_matches = total_matches + 1, total_wins = total_wins + 1,
      matches_this_month = matches_this_month + 1,
      current_win_streak = current_win_streak + 1,
      best_win_streak = GREATEST(best_win_streak, current_win_streak + 1),
      last_active_at = NOW(), updated_at = NOW()
    WHERE user_id = p_winner_id;

    UPDATE profiles SET elo_expanded = v_new_loser_elo, rank_expanded = v_loser_rank,
      total_matches = total_matches + 1, total_losses = total_losses + 1,
      matches_this_month = matches_this_month + 1, current_win_streak = 0,
      last_active_at = NOW(), updated_at = NOW()
    WHERE user_id = v_loser_id;
  END IF;

  IF v_match.player1_deck_id IS NOT NULL THEN
    UPDATE decks SET total_matches = total_matches + 1,
      total_wins = total_wins + CASE WHEN p_winner_id = v_match.player1_id THEN 1 ELSE 0 END,
      win_rate = CASE WHEN total_matches + 1 > 0 THEN
        ROUND(((total_wins + CASE WHEN p_winner_id = v_match.player1_id THEN 1 ELSE 0 END)::NUMERIC / (total_matches + 1)) * 100, 2) ELSE 0 END
    WHERE id = v_match.player1_deck_id;
  END IF;

  IF v_match.player2_deck_id IS NOT NULL THEN
    UPDATE decks SET total_matches = total_matches + 1,
      total_wins = total_wins + CASE WHEN p_winner_id = v_match.player2_id THEN 1 ELSE 0 END,
      win_rate = CASE WHEN total_matches + 1 > 0 THEN
        ROUND(((total_wins + CASE WHEN p_winner_id = v_match.player2_id THEN 1 ELSE 0 END)::NUMERIC / (total_matches + 1)) * 100, 2) ELSE 0 END
    WHERE id = v_match.player2_deck_id;
  END IF;

  UPDATE matches SET winner_id = p_winner_id,
    result = CASE WHEN p_winner_id = v_match.player1_id THEN 'player1_win' ELSE 'player2_win' END,
    player1_elo_before = CASE WHEN p_winner_id = v_match.player1_id THEN v_winner_elo ELSE v_loser_elo END,
    player1_elo_after = CASE WHEN p_winner_id = v_match.player1_id THEN v_new_winner_elo ELSE v_new_loser_elo END,
    player2_elo_before = CASE WHEN p_winner_id = v_match.player2_id THEN v_winner_elo ELSE v_loser_elo END,
    player2_elo_after = CASE WHEN p_winner_id = v_match.player2_id THEN v_new_winner_elo ELSE v_new_loser_elo END,
    elo_change = v_elo_change, lobby_status = 'completed', ended_at = NOW()
  WHERE id = p_match_id;

  INSERT INTO audit_log (user_id, action, resource_type, resource_id, details)
  VALUES (p_winner_id, 'elo_update', 'match', p_match_id, jsonb_build_object(
    'winner_id', p_winner_id, 'loser_id', v_loser_id,
    'winner_elo_before', v_winner_elo, 'winner_elo_after', v_new_winner_elo,
    'loser_elo_before', v_loser_elo, 'loser_elo_after', v_new_loser_elo,
    'elo_change', v_elo_change
  ));

  RETURN jsonb_build_object(
    'success', TRUE,
    'winner_elo_before', v_winner_elo, 'winner_elo_after', v_new_winner_elo, 'winner_rank', v_winner_rank,
    'loser_elo_before', v_loser_elo, 'loser_elo_after', v_new_loser_elo, 'loser_rank', v_loser_rank,
    'elo_change', v_elo_change
  );
END;
$$;

CREATE OR REPLACE FUNCTION confirm_match_result(
  p_match_id UUID,
  p_reported_winner_id UUID
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_match RECORD;
  v_caller_id UUID := auth.uid();
  v_other_reported UUID;
BEGIN
  SELECT * INTO v_match FROM matches WHERE id = p_match_id;
  IF v_match IS NULL THEN RAISE EXCEPTION 'Match not found'; END IF;
  IF v_match.lobby_status != 'in_progress' THEN RAISE EXCEPTION 'Match is not in progress'; END IF;
  IF v_caller_id != v_match.player1_id AND v_caller_id != v_match.player2_id THEN
    RAISE EXCEPTION 'Not a participant'; END IF;

  IF v_caller_id = v_match.player1_id THEN
    UPDATE matches SET player1_confirmed = TRUE, player1_reported_winner = p_reported_winner_id WHERE id = p_match_id;
    v_other_reported := v_match.player2_reported_winner;
  ELSE
    UPDATE matches SET player2_confirmed = TRUE, player2_reported_winner = p_reported_winner_id WHERE id = p_match_id;
    v_other_reported := v_match.player1_reported_winner;
  END IF;

  IF (v_caller_id = v_match.player1_id AND v_match.player2_confirmed)
     OR (v_caller_id = v_match.player2_id AND v_match.player1_confirmed) THEN
    IF v_other_reported = p_reported_winner_id THEN
      RETURN calculate_and_apply_elo(p_match_id, p_reported_winner_id);
    ELSE
      UPDATE matches SET result = 'disputed', flagged_for_review = TRUE, review_status = 'pending' WHERE id = p_match_id;
      RETURN jsonb_build_object('success', FALSE, 'reason', 'disputed', 'message', 'Results conflict — match sent for review.');
    END IF;
  END IF;

  RETURN jsonb_build_object('success', TRUE, 'status', 'waiting_for_opponent', 'message', 'Waiting for opponent confirmation.');
END;
$$;

CREATE OR REPLACE FUNCTION validate_deck(p_deck_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_deck RECORD;
  v_errors JSONB := '[]'::JSONB;
  v_card RECORD;
  v_total INTEGER := 0;
BEGIN
  SELECT * INTO v_deck FROM decks WHERE id = p_deck_id;
  IF v_deck IS NULL THEN RAISE EXCEPTION 'Deck not found'; END IF;
  IF v_deck.user_id != auth.uid() THEN RAISE EXCEPTION 'Not the deck owner'; END IF;

  FOR v_card IN SELECT * FROM jsonb_array_elements(v_deck.deck_list) AS card LOOP
    v_total := v_total + (v_card.card ->> 'quantity')::INTEGER;
    IF (v_card.card ->> 'quantity')::INTEGER > 4 AND COALESCE((v_card.card ->> 'is_basic_energy')::BOOLEAN, FALSE) IS NOT TRUE THEN
      v_errors := v_errors || jsonb_build_object('card', v_card.card ->> 'name', 'error', 'Maximum 4 copies allowed');
    END IF;
  END LOOP;

  IF v_total != 60 THEN
    v_errors := v_errors || jsonb_build_object('error', 'Deck must contain exactly 60 cards (found ' || v_total || ')');
  END IF;

  UPDATE decks SET total_cards = v_total,
    is_validated = (jsonb_array_length(v_errors) = 0),
    validation_errors = CASE WHEN jsonb_array_length(v_errors) > 0 THEN v_errors ELSE NULL END,
    validated_at = CASE WHEN jsonb_array_length(v_errors) = 0 THEN NOW() ELSE NULL END,
    updated_at = NOW()
  WHERE id = p_deck_id;

  RETURN jsonb_build_object('valid', jsonb_array_length(v_errors) = 0, 'total_cards', v_total, 'errors', v_errors);
END;
$$;

-- Overlay data function for streamers
CREATE OR REPLACE FUNCTION get_overlay_data(p_overlay_key UUID)
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result JSON;
BEGIN
  SELECT json_build_object(
    'player', json_build_object(
      'username', p.username,
      'display_name', p.display_name,
      'avatar_url', p.avatar_url,
      'elo', p.elo_standard,
      'rank', p.rank_standard,
      'total_matches', p.total_matches,
      'total_wins', p.total_wins,
      'win_streak', p.current_win_streak
    ),
    'linked_accounts', (
      SELECT json_agg(json_build_object(
        'platform', la.platform,
        'username', la.platform_username,
        'is_live', la.is_live
      ))
      FROM linked_accounts la
      WHERE la.user_id = p.user_id
    ),
    'current_match', (
      SELECT json_build_object(
        'id', m.id,
        'status', m.lobby_status,
        'format', m.format,
        'opponent', (
          SELECT json_build_object(
            'username', op.username,
            'elo', op.elo_standard,
            'rank', op.rank_standard
          )
          FROM profiles op
          WHERE op.user_id = CASE
            WHEN m.player1_id = p.user_id THEN m.player2_id
            ELSE m.player1_id
          END
        ),
        'created_at', m.created_at
      )
      FROM matches m
      WHERE (m.player1_id = p.user_id OR m.player2_id = p.user_id)
        AND m.lobby_status = 'in_progress'
      ORDER BY m.created_at DESC
      LIMIT 1
    ),
    'recent_matches', (
      SELECT json_agg(recent ORDER BY created_at DESC)
      FROM (
        SELECT json_build_object(
          'result', CASE
            WHEN m.winner_id = p.user_id THEN 'win'
            WHEN m.winner_id IS NULL THEN 'draw'
            ELSE 'loss'
          END,
          'elo_change', CASE
            WHEN m.player1_id = p.user_id THEN COALESCE(m.player1_elo_after - m.player1_elo_before, 0)
            ELSE COALESCE(m.player2_elo_after - m.player2_elo_before, 0)
          END,
          'opponent_username', (
            SELECT op.username FROM profiles op
            WHERE op.user_id = CASE
              WHEN m.player1_id = p.user_id THEN m.player2_id
              ELSE m.player1_id
            END
          ),
          'created_at', m.created_at
        ) as recent, m.created_at
        FROM matches m
        WHERE (m.player1_id = p.user_id OR m.player2_id = p.user_id)
          AND m.lobby_status = 'completed'
        ORDER BY m.created_at DESC
        LIMIT 5
      ) sub
    )
  ) INTO result
  FROM profiles p
  WHERE p.streamer_overlay_key = p_overlay_key;

  RETURN result;
END;
$$;

-- ============================================================
-- 5. MATERIALIZED VIEW
-- ============================================================
CREATE MATERIALIZED VIEW leaderboard_standard AS
SELECT
  user_id,
  username,
  display_name,
  avatar_url,
  country_code,
  city,
  elo_standard AS elo,
  rank_standard AS rank,
  total_matches,
  total_wins,
  CASE WHEN total_matches > 0
    THEN ROUND((total_wins::NUMERIC / total_matches) * 100, 1)
    ELSE 0
  END AS win_rate,
  ROW_NUMBER() OVER (ORDER BY elo_standard DESC) AS global_rank,
  ROW_NUMBER() OVER (PARTITION BY country_code ORDER BY elo_standard DESC) AS country_rank,
  ROW_NUMBER() OVER (PARTITION BY city ORDER BY elo_standard DESC) AS city_rank
FROM profiles
WHERE total_matches >= 5
  AND is_banned = FALSE
  AND profile_visibility = 'public';

CREATE UNIQUE INDEX idx_leaderboard_user ON leaderboard_standard(user_id);
CREATE INDEX idx_leaderboard_global ON leaderboard_standard(global_rank);
CREATE INDEX idx_leaderboard_country ON leaderboard_standard(country_code, country_rank);
CREATE INDEX idx_leaderboard_city ON leaderboard_standard(city, city_rank);

-- ============================================================
-- 6. CRON JOBS (necessite pg_cron active dans Dashboard > Extensions)
-- Si pg_cron n'est pas active, commente ce bloc
-- ============================================================
-- SELECT cron.schedule('refresh-leaderboard-standard', '*/5 * * * *', 'REFRESH MATERIALIZED VIEW CONCURRENTLY leaderboard_standard;');
-- SELECT cron.schedule('reset-monthly-matches', '0 0 1 * *', 'UPDATE profiles SET matches_this_month = 0;');
-- SELECT cron.schedule('cleanup-audit-log', '0 3 * * *', $$DELETE FROM audit_log WHERE created_at < NOW() - INTERVAL '90 days';$$);
