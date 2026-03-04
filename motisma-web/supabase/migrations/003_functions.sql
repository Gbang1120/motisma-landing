-- ============================================================
-- GENERATE LOBBY CODE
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

-- ============================================================
-- CALCULATE AND APPLY ELO
-- ============================================================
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

  -- K-factors
  SELECT CASE WHEN total_matches < 30 THEN 40 WHEN elo_standard >= 2000 THEN 16 ELSE 32 END
    INTO v_k_winner FROM profiles WHERE user_id = p_winner_id;
  SELECT CASE WHEN total_matches < 30 THEN 40 WHEN elo_standard >= 2000 THEN 16 ELSE 32 END
    INTO v_k_loser FROM profiles WHERE user_id = v_loser_id;

  -- Elo formula
  v_expected := 1.0 / (1.0 + POWER(10, (v_loser_elo - v_winner_elo)::NUMERIC / 400));
  v_new_winner_elo := v_winner_elo + ROUND(v_k_winner * (1 - v_expected));
  v_new_loser_elo := GREATEST(0, v_loser_elo + ROUND(v_k_loser * (0 - (1 - v_expected))));
  v_elo_change := v_new_winner_elo - v_winner_elo;

  -- Rank calc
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

  -- Update winner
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

  -- Update deck stats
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

  -- Update match
  UPDATE matches SET winner_id = p_winner_id,
    result = CASE WHEN p_winner_id = v_match.player1_id THEN 'player1_win' ELSE 'player2_win' END,
    player1_elo_before = CASE WHEN p_winner_id = v_match.player1_id THEN v_winner_elo ELSE v_loser_elo END,
    player1_elo_after = CASE WHEN p_winner_id = v_match.player1_id THEN v_new_winner_elo ELSE v_new_loser_elo END,
    player2_elo_before = CASE WHEN p_winner_id = v_match.player2_id THEN v_winner_elo ELSE v_loser_elo END,
    player2_elo_after = CASE WHEN p_winner_id = v_match.player2_id THEN v_new_winner_elo ELSE v_new_loser_elo END,
    elo_change = v_elo_change, lobby_status = 'completed', ended_at = NOW()
  WHERE id = p_match_id;

  -- Audit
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

-- ============================================================
-- CONFIRM MATCH RESULT
-- ============================================================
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

-- ============================================================
-- VALIDATE DECK
-- ============================================================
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
