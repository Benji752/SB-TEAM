BEGIN;
CREATE TABLE IF NOT EXISTS public.sb_wheel_draws (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  user_id text NOT NULL,
  season text NOT NULL CHECK (season ~ '^[0-9]{4}-[0-9]{2}$'),
  prize_id text NOT NULL,
  prize_label text NOT NULL,
  points_at_draw integer NOT NULL CHECK (points_at_draw >= 20000),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','approved','rejected')),
  created_at timestamptz NOT NULL DEFAULT now(),
  reviewed_by text,
  reviewed_at timestamptz,
  UNIQUE (user_id, season)
);
ALTER TABLE public.sb_wheel_draws ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.sb_wheel_draws FROM anon, authenticated;
COMMENT ON TABLE public.sb_wheel_draws IS 'Server-only reward draws. One result per account and calendar month (Europe/Paris).';
COMMIT;
