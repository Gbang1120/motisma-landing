-- ============================================================
-- CRON JOBS (requires pg_cron extension enabled in Supabase dashboard)
-- ============================================================

-- Refresh leaderboard every 5 minutes
SELECT cron.schedule(
  'refresh-leaderboard-standard',
  '*/5 * * * *',
  'REFRESH MATERIALIZED VIEW CONCURRENTLY leaderboard_standard;'
);

-- Reset monthly match count on 1st of each month
SELECT cron.schedule(
  'reset-monthly-matches',
  '0 0 1 * *',
  'UPDATE profiles SET matches_this_month = 0;'
);

-- Cleanup old audit logs (> 90 days) daily at 3am
SELECT cron.schedule(
  'cleanup-audit-log',
  '0 3 * * *',
  $$DELETE FROM audit_log WHERE created_at < NOW() - INTERVAL '90 days';$$
);
