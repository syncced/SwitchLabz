CREATE TABLE public.user_roles (
 user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 role text NOT NULL CHECK (role IN ('developer', 'user'))
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own role" ON public.user_roles FOR SELECT TO authenticated USING ((select auth.uid()) = user_id);
CREATE OR REPLACE FUNCTION public.create_signup_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE handle text;
BEGIN
 handle := lower(coalesce(NEW.raw_user_meta_data->>'username', ''));
 IF handle !~ '^[a-z0-9_]{3,30}$' THEN handle := 'user_' || left(replace(NEW.id::text, '-', ''), 25); END IF;
 INSERT INTO public.profiles(id, username, display_name, avatar_url) VALUES (NEW.id, handle, left(coalesce(NEW.raw_user_meta_data->>'display_name', NEW.raw_user_meta_data->>'full_name', ''), 80), left(coalesce(NEW.raw_user_meta_data->>'avatar_url', ''), 2048));
 RETURN NEW;
END;
$$;