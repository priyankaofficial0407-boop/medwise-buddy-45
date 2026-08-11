ALTER TABLE public.medicine_prices ADD COLUMN IF NOT EXISTS external_url text;

CREATE TABLE IF NOT EXISTS public.rate_limits (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  bucket text NOT NULL DEFAULT 'ai_assistant',
  request_count integer NOT NULL DEFAULT 0,
  window_start timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, bucket)
);

GRANT SELECT ON public.rate_limits TO authenticated;
GRANT ALL ON public.rate_limits TO service_role;

ALTER TABLE public.rate_limits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "rate_limits_read_own" ON public.rate_limits
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.consume_rate_limit(_bucket text, _limit integer, _window interval)
RETURNS TABLE(allowed boolean, remaining integer, reset_at timestamptz)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  uid uuid := auth.uid();
  rec public.rate_limits%ROWTYPE;
BEGIN
  IF uid IS NULL THEN
    RETURN QUERY SELECT false, 0, now();
    RETURN;
  END IF;

  INSERT INTO public.rate_limits (user_id, bucket, request_count, window_start)
  VALUES (uid, _bucket, 0, now())
  ON CONFLICT (user_id, bucket) DO NOTHING;

  SELECT * INTO rec FROM public.rate_limits
    WHERE user_id = uid AND bucket = _bucket FOR UPDATE;

  IF rec.window_start < now() - _window THEN
    UPDATE public.rate_limits SET request_count = 0, window_start = now()
      WHERE id = rec.id RETURNING * INTO rec;
  END IF;

  IF rec.request_count >= _limit THEN
    RETURN QUERY SELECT false, 0, rec.window_start + _window;
    RETURN;
  END IF;

  UPDATE public.rate_limits SET request_count = rec.request_count + 1
    WHERE id = rec.id RETURNING * INTO rec;

  RETURN QUERY SELECT true, _limit - rec.request_count, rec.window_start + _window;
END;
$$;

GRANT EXECUTE ON FUNCTION public.consume_rate_limit(text, integer, interval) TO authenticated;