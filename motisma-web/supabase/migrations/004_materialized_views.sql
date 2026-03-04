-- ============================================================
-- LEADERBOARD MATERIALIZED VIEW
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
