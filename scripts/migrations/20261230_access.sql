-- Restrict this private workspace to its existing profiles. No business rows are removed.
BEGIN;
CREATE OR REPLACE FUNCTION public.sb_member() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$ SELECT EXISTS(SELECT 1 FROM public.profiles WHERE id=auth.uid() AND role IN ('admin','model','staff')); $$;
CREATE OR REPLACE FUNCTION public.sb_admin() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$ SELECT EXISTS(SELECT 1 FROM public.profiles WHERE id=auth.uid() AND role='admin'); $$;
CREATE OR REPLACE FUNCTION public.sb_member_number() RETURNS integer LANGUAGE sql STABLE SECURITY DEFINER SET search_path='' AS $$ SELECT user_id FROM public.profiles WHERE id=auth.uid() AND role IN ('admin','model','staff'); $$;
REVOKE ALL ON FUNCTION public.sb_member(),public.sb_admin(),public.sb_member_number() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.sb_member(),public.sb_admin(),public.sb_member_number() TO authenticated;
DO $$ DECLARE t text; p record; BEGIN
 FOR t IN SELECT tablename FROM pg_tables WHERE schemaname='public' LOOP
  EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY',t);
  EXECUTE format('REVOKE ALL ON public.%I FROM anon',t);
  FOR p IN SELECT policyname FROM pg_policies WHERE schemaname='public' AND tablename=t LOOP EXECUTE format('DROP POLICY %I ON public.%I',p.policyname,t); END LOOP;
  IF t IN ('sb_wheel_draws','sb_presence_state','sb_weekly_reports','sb_weekly_draws','sb_reward_claims','gamification_profiles','xp_activity_log','work_sessions','hunter_leads','users') THEN EXECUTE format('REVOKE ALL ON public.%I FROM authenticated',t); CONTINUE; END IF;
  EXECUTE format('CREATE POLICY sb_admin_access ON public.%I FOR ALL TO authenticated USING (public.sb_admin()) WITH CHECK (public.sb_admin())',t);
  IF t IN ('tasks','events','client_requests','orders','projects','resources','savings_goals','prospects','drive_assets','drive_files','ai_chat_history') THEN
   EXECUTE format('CREATE POLICY sb_team_access ON public.%I FOR ALL TO authenticated USING (public.sb_member()) WITH CHECK (public.sb_member())',t);
  ELSIF t IN ('profiles','models','stats','group_messages') THEN
   EXECUTE format('CREATE POLICY sb_team_read ON public.%I FOR SELECT TO authenticated USING (public.sb_member())',t);
  END IF;
 END LOOP;
END $$;
CREATE POLICY sb_profile_update ON public.profiles FOR UPDATE TO authenticated USING(id=auth.uid()) WITH CHECK(id=auth.uid());
CREATE OR REPLACE FUNCTION public.sb_protect_profile_identity() RETURNS trigger LANGUAGE plpgsql SET search_path='' AS $$ BEGIN
 IF auth.uid() IS NOT NULL AND NOT public.sb_admin() AND (NEW.role IS DISTINCT FROM OLD.role OR NEW.user_id IS DISTINCT FROM OLD.user_id OR NEW.id IS DISTINCT FROM OLD.id) THEN RAISE EXCEPTION 'Profile identity and role require an administrator'; END IF;
 RETURN NEW; END $$;
DROP TRIGGER IF EXISTS sb_profile_identity_guard ON public.profiles;
CREATE TRIGGER sb_profile_identity_guard BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION public.sb_protect_profile_identity();
CREATE POLICY sb_message_read ON public.messages FOR SELECT TO authenticated USING(public.sb_member() AND (sender_id::text=auth.uid()::text OR receiver_id::text=auth.uid()::text));
CREATE POLICY sb_message_send ON public.messages FOR INSERT TO authenticated WITH CHECK(public.sb_member() AND sender_id::text=auth.uid()::text);
CREATE POLICY sb_message_update ON public.messages FOR UPDATE TO authenticated USING(public.sb_member() AND receiver_id::text=auth.uid()::text) WITH CHECK(receiver_id::text=auth.uid()::text);
CREATE POLICY sb_group_send ON public.group_messages FOR INSERT TO authenticated WITH CHECK(public.sb_member() AND sender_id=public.sb_member_number());
CREATE POLICY sb_log_own ON public.activity_logs FOR INSERT TO authenticated WITH CHECK(public.sb_member() AND user_id::text=auth.uid()::text);
CREATE POLICY sb_auth_log_own ON public.auth_logs FOR INSERT TO authenticated WITH CHECK(public.sb_member() AND user_id=auth.uid());
CREATE POLICY sb_ticket_own_read ON public.tickets FOR SELECT TO authenticated USING(public.sb_member() AND created_by::text=auth.uid()::text);
CREATE POLICY sb_ticket_own_create ON public.tickets FOR INSERT TO authenticated WITH CHECK(public.sb_member() AND created_by::text=auth.uid()::text AND status='pending');
CREATE OR REPLACE FUNCTION public.sb_protect_message() RETURNS trigger LANGUAGE plpgsql SET search_path='' AS $$ BEGIN
 IF auth.uid() IS NOT NULL AND NOT public.sb_admin() AND (to_jsonb(NEW)-'is_read') IS DISTINCT FROM (to_jsonb(OLD)-'is_read') THEN RAISE EXCEPTION 'Recipients can only mark a message as read'; END IF;
 RETURN NEW; END $$;
DROP TRIGGER IF EXISTS sb_message_guard ON public.messages;
CREATE TRIGGER sb_message_guard BEFORE UPDATE ON public.messages FOR EACH ROW EXECUTE FUNCTION public.sb_protect_message();
ALTER VIEW public.gamification_leaderboard_view SET (security_invoker=true);
REVOKE ALL ON public.gamification_leaderboard_view FROM anon,authenticated;
-- Remove existing unauthenticated access to the shared storage bucket.
DROP POLICY IF EXISTS "Ajouter Fichiers SB Drive" ON storage.objects;
DROP POLICY IF EXISTS "Public Access" ON storage.objects;
DROP POLICY IF EXISTS "Supprimer Fichiers SB Drive" ON storage.objects;
DROP POLICY IF EXISTS "Voir Liste SB Drive" ON storage.objects;
CREATE POLICY sb_drive_members ON storage.objects FOR ALL TO authenticated USING(bucket_id='sb-drive' AND public.sb_member()) WITH CHECK(bucket_id='sb-drive' AND public.sb_member());
COMMIT;
