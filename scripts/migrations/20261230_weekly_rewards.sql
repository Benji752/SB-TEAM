BEGIN;
CREATE TABLE IF NOT EXISTS public.sb_weekly_reports (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 user_id uuid NOT NULL REFERENCES public.profiles(id),
 week_start date NOT NULL CHECK(extract(isodow FROM week_start)=1),
 tokens integer NOT NULL CHECK(tokens>=0 AND tokens<=1000000000),
 status text NOT NULL DEFAULT 'submitted' CHECK(status IN ('draft','submitted','approved')),
 source text NOT NULL DEFAULT 'Saisie du bilan Stripchat',
 submitted_at timestamptz NOT NULL DEFAULT now(),
 approved_at timestamptz,
 approved_by uuid,
 processed_at timestamptz,
 UNIQUE(user_id,week_start)
);
CREATE TABLE IF NOT EXISTS public.sb_weekly_draws (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 user_id uuid NOT NULL REFERENCES public.profiles(id),
 week_start date NOT NULL,
 report_id bigint NOT NULL UNIQUE REFERENCES public.sb_weekly_reports(id),
 tokens integer NOT NULL CHECK(tokens>=2000),
 prize_id text NOT NULL,
 prize_label text NOT NULL,
 rules_version integer NOT NULL,
 eligible_prizes jsonb NOT NULL,
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(user_id,week_start)
);
CREATE TABLE IF NOT EXISTS public.sb_reward_claims (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
 user_id uuid NOT NULL REFERENCES public.profiles(id),
 week_start date NOT NULL,
 reward_key text NOT NULL,
 label text NOT NULL,
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','delivered','rejected')),
 reviewed_by uuid,
 reviewed_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE(user_id,week_start,reward_key)
);
ALTER TABLE public.sb_weekly_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sb_weekly_draws ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sb_reward_claims ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.sb_weekly_reports,public.sb_weekly_draws,public.sb_reward_claims FROM anon,authenticated;
COMMIT;
