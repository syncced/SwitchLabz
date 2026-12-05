CREATE TABLE public.profiles (
 id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 username text NOT NULL UNIQUE CHECK (username ~ '^[a-z0-9_]{3,30}$'),
 display_name text NOT NULL DEFAULT '' CHECK (char_length(display_name) <= 80),
 avatar_url text NOT NULL DEFAULT '' CHECK (char_length(avatar_url) <= 2048),
 created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, UPDATE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own profile" ON public.profiles FOR SELECT TO authenticated USING ((select auth.uid()) = id);
CREATE POLICY "Update own profile" ON public.profiles FOR UPDATE TO authenticated USING ((select auth.uid()) = id) WITH CHECK ((select auth.uid()) = id);
CREATE FUNCTION public.create_signup_profile() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE handle text;
BEGIN
 handle := lower(coalesce(NEW.raw_user_meta_data->>'username', ''));
 IF handle !~ '^[a-z0-9_]{3,30}$' THEN handle := 'user_' || replace(NEW.id::text, '-', ''); handle := left(handle, 30); END IF;
 IF EXISTS (SELECT 1 FROM public.profiles WHERE username = handle) THEN handle := 'user_' || left(replace(NEW.id::text, '-', ''), 25); END IF;
 INSERT INTO public.profiles(id, username, display_name, avatar_url) VALUES (NEW.id, handle, left(coalesce(NEW.raw_user_meta_data->>'display_name', NEW.raw_user_meta_data->>'full_name', ''), 80), left(coalesce(NEW.raw_user_meta_data->>'avatar_url', ''), 2048));
 RETURN NEW;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.create_signup_profile() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER on_switchlab_signup AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.create_signup_profile();