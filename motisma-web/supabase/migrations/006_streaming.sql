-- Linked streaming accounts (Twitch, Kick, Discord)
CREATE TABLE IF NOT EXISTS linked_accounts (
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

-- Add streaming fields to profiles
ALTER TABLE profiles
  ADD COLUMN IF NOT EXISTS is_streamer BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS streamer_overlay_key UUID DEFAULT gen_random_uuid();

-- RLS
ALTER TABLE linked_accounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own linked accounts"
  ON linked_accounts FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own linked accounts"
  ON linked_accounts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own linked accounts"
  ON linked_accounts FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete own linked accounts"
  ON linked_accounts FOR DELETE
  USING (auth.uid() = user_id);

-- Public read for overlay (by overlay key, not user_id directly)
CREATE POLICY "Public can view live streamers"
  ON linked_accounts FOR SELECT
  USING (is_live = TRUE);

-- Function to get overlay data for a streamer
CREATE OR REPLACE FUNCTION get_overlay_data(overlay_key UUID)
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
        'status', m.status,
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
        AND m.status = 'in_progress'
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
            WHEN m.player1_id = p.user_id THEN m.elo_change_p1
            ELSE m.elo_change_p2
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
          AND m.status = 'completed'
        ORDER BY m.created_at DESC
        LIMIT 5
      ) sub
    )
  ) INTO result
  FROM profiles p
  WHERE p.streamer_overlay_key = overlay_key;

  RETURN result;
END;
$$;
