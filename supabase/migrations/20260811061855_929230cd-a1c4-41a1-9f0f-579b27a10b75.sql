REVOKE ALL ON FUNCTION public.consume_rate_limit(text, integer, interval) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.consume_rate_limit(text, integer, interval) FROM anon;
GRANT EXECUTE ON FUNCTION public.consume_rate_limit(text, integer, interval) TO authenticated;