BEGIN;
CREATE TABLE IF NOT EXISTS public.sb_presence_state (
 user_id integer PRIMARY KEY,
 last_seen_at timestamptz NOT NULL,
 remainder_seconds integer NOT NULL DEFAULT 0 CHECK(remainder_seconds>=0 AND remainder_seconds<600),
 bonus_day text NOT NULL,
 active_day text NOT NULL,
 daily_seconds integer NOT NULL DEFAULT 0 CHECK(daily_seconds>=0)
);
ALTER TABLE public.sb_presence_state ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.sb_presence_state FROM anon, authenticated;
COMMIT;
