-- Rolling "session" usage window (Claude-style): in addition to the 30-day plan allowance,
-- every user gets a smaller allowance per N-hour window (default 5 hours). The window starts
-- with the first message after the previous one expired and resets itself lazily.
--
--   * Rows live in public.token_usage under the key 's|<original key>' (no schema change).
--   * usage_get_h / usage_add_h: service role only, used by the edge functions.
--   * get_my_usage(): lets a signed-in user read their OWN monthly + session usage for the
--     Settings > Usage screen (the ledger itself stays closed to the browser).
--   * Limits are seeded in system_settings 'session_limits' and are editable in Admin > Settings.

-- ---------------------------------------------------------------------------
-- 1. Session ledger access
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.usage_get_h(p_key text, p_window_hours integer DEFAULT 5)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_row public.token_usage%ROWTYPE;
BEGIN
  SELECT * INTO v_row FROM public.token_usage WHERE key = p_key;
  IF NOT FOUND OR v_row.period_start + make_interval(hours => p_window_hours) <= now() THEN
    RETURN jsonb_build_object('used', 0, 'started_at', NULL);
  END IF;
  RETURN jsonb_build_object('used', v_row.tokens_used, 'started_at', v_row.period_start);
END;
$$;

CREATE OR REPLACE FUNCTION public.usage_add_h(p_key text, p_tokens bigint, p_window_hours integer DEFAULT 5)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_add bigint := GREATEST(COALESCE(p_tokens, 0), 0);
  v_row public.token_usage%ROWTYPE;
BEGIN
  INSERT INTO public.token_usage AS t (key, tokens_used, period_start, updated_at)
  VALUES (p_key, v_add, now(), now())
  ON CONFLICT (key) DO UPDATE
    SET tokens_used  = CASE WHEN t.period_start + make_interval(hours => p_window_hours) <= now()
                            THEN v_add ELSE t.tokens_used + v_add END,
        period_start = CASE WHEN t.period_start + make_interval(hours => p_window_hours) <= now()
                            THEN now() ELSE t.period_start END,
        updated_at   = now()
  RETURNING t.* INTO v_row;
  RETURN jsonb_build_object('used', v_row.tokens_used, 'started_at', v_row.period_start);
END;
$$;

REVOKE ALL ON FUNCTION public.usage_get_h(text, integer) FROM PUBLIC, anon, authenticated;
REVOKE ALL ON FUNCTION public.usage_add_h(text, bigint, integer) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.usage_get_h(text, integer) TO service_role;
GRANT EXECUTE ON FUNCTION public.usage_add_h(text, bigint, integer) TO service_role;

-- ---------------------------------------------------------------------------
-- 2. Limits (editable in Admin > Settings > Session limits)
-- ---------------------------------------------------------------------------
INSERT INTO public.system_settings (key, value)
VALUES (
  'session_limits',
  jsonb_build_object(
    'window_hours',        5,
    'free_tokens',         5000,
    'basic_tokens',        150000,
    'pro_tokens',          300000,
    'premium_tokens',      600000,
    'premium_plus_tokens', 1400000,
    'max_tokens',          3400000,
    'enterprise_tokens',   10000000,
    'guest_tokens',        5000
  )
)
ON CONFLICT (key) DO NOTHING;

-- ---------------------------------------------------------------------------
-- 3. get_my_usage(): the caller's own numbers for the Usage screen
-- ---------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.get_my_usage()
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_uid     uuid := auth.uid();
  v_cfg     jsonb;
  v_hours   integer;
  v_month   public.token_usage%ROWTYPE;
  v_session public.token_usage%ROWTYPE;
  v_sub     public.subscriptions%ROWTYPE;
  v_month_used bigint := 0;
  v_month_start timestamptz;
  v_has_sub boolean;
BEGIN
  IF v_uid IS NULL THEN
    RETURN NULL;
  END IF;

  SELECT value INTO v_cfg FROM public.system_settings WHERE key = 'session_limits';
  v_cfg := COALESCE(v_cfg, '{}'::jsonb);
  v_hours := GREATEST(COALESCE((v_cfg->>'window_hours')::integer, 5), 1);

  SELECT * INTO v_month FROM public.token_usage WHERE key = 'u:' || v_uid::text;
  SELECT * INTO v_sub FROM public.subscriptions
   WHERE user_id = v_uid AND status = 'active' ORDER BY created_at DESC LIMIT 1;

  v_has_sub := FOUND;

  IF v_month.key IS NOT NULL
     AND v_month.period_start + interval '30 days' > now()
     AND (NOT v_has_sub OR v_sub.current_period_start <= v_month.period_start) THEN
    v_month_used := v_month.tokens_used;
    v_month_start := v_month.period_start;
  END IF;

  SELECT * INTO v_session FROM public.token_usage WHERE key = 's|u:' || v_uid::text;

  RETURN jsonb_build_object(
    'month_used',          v_month_used,
    'month_started_at',    v_month_start,
    'month_resets_at',     COALESCE(v_sub.current_period_end, v_month_start + interval '30 days'),
    'session_window_hours', v_hours,
    'session_used',        CASE WHEN v_session.key IS NOT NULL
                                 AND v_session.period_start + make_interval(hours => v_hours) > now()
                                THEN v_session.tokens_used ELSE 0 END,
    'session_started_at',  CASE WHEN v_session.key IS NOT NULL
                                 AND v_session.period_start + make_interval(hours => v_hours) > now()
                                THEN v_session.period_start ELSE NULL END,
    'session_limits',      v_cfg
  );
END;
$$;

REVOKE ALL ON FUNCTION public.get_my_usage() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_my_usage() TO authenticated, service_role;
