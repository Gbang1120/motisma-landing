-- ============================================================
-- ROW LEVEL SECURITY POLICIES
-- ============================================================

-- PROFILES
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public profiles are viewable by everyone"
  ON profiles FOR SELECT
  USING (profile_visibility = 'public' OR user_id = auth.uid());

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  USING (user_id = auth.uid())
  WITH CHECK (user_id = auth.uid());

-- DECKS
ALTER TABLE decks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own decks"
  ON decks FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can create own decks"
  ON decks FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can update own decks"
  ON decks FOR UPDATE USING (user_id = auth.uid());

CREATE POLICY "Users can delete own decks"
  ON decks FOR DELETE USING (user_id = auth.uid());

-- MATCHES
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Participants can view their matches"
  ON matches FOR SELECT
  USING (
    player1_id = auth.uid()
    OR player2_id = auth.uid()
    OR result IN ('player1_win', 'player2_win', 'draw')
  );

CREATE POLICY "Authenticated users can create matches"
  ON matches FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL AND player1_id = auth.uid());

CREATE POLICY "Participants can update their matches"
  ON matches FOR UPDATE
  USING (player1_id = auth.uid() OR player2_id = auth.uid());

-- WAITLIST
ALTER TABLE waitlist ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can join waitlist"
  ON waitlist FOR INSERT WITH CHECK (true);

CREATE POLICY "Only admins can read waitlist"
  ON waitlist FOR SELECT
  USING (auth.jwt() ->> 'role' = 'admin');

-- BLOG
ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read published posts"
  ON blog_posts FOR SELECT USING (published = true);

-- NOTIFICATIONS
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own notifications"
  ON notifications FOR SELECT USING (user_id = auth.uid());

CREATE POLICY "Users can update own notifications"
  ON notifications FOR UPDATE USING (user_id = auth.uid());

-- REPORTS
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can create reports"
  ON reports FOR INSERT WITH CHECK (reporter_id = auth.uid());

CREATE POLICY "Users can view own reports"
  ON reports FOR SELECT USING (reporter_id = auth.uid());

-- AUDIT LOG
ALTER TABLE audit_log ENABLE ROW LEVEL SECURITY;
-- No policies = no client access. Only SECURITY DEFINER functions can write.

-- LEAGUES
ALTER TABLE leagues ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Leagues are publicly viewable"
  ON leagues FOR SELECT USING (true);

CREATE POLICY "Organizers can update their league"
  ON leagues FOR UPDATE USING (organizer_user_id = auth.uid());
