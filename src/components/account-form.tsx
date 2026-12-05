import { useState, type FormEvent } from 'react';
import { ArrowRight, Eye, EyeOff, LoaderCircle, Mail } from 'lucide-react';
import { LovableMark } from '@lovable.dev/cloud-auth-js/react';
import { supabase } from '@/integrations/supabase/client';
import { lovable } from '@/integrations/lovable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { loginEmail, validUsername } from '@/lib/account-access';

export function AccountForm() {
  const [mode, setMode] = useState('signin');
  const [identity, setIdentity] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  function changeMode(value: string) { setMode(value); setError(''); setNotice(''); setPassword(''); }
  async function submit(event: FormEvent) {
    event.preventDefault(); setError(''); setNotice('');
    if (mode !== 'signin' && !identity.includes('@')) { setError('Enter a real email address for confirmation and recovery.'); return; }
    if (mode === 'signup' && !validUsername(username.trim().toLowerCase())) { setError('Use 3–30 lowercase letters, numbers or underscores for your username.'); return; }
    setBusy(true);
    try {
      if (mode === 'forgot') {
        const result = await supabase.auth.resetPasswordForEmail(identity.trim(), { redirectTo: `${window.location.origin}/reset-password` });
        if (result.error) throw result.error;
        setNotice('If an account matches, a password reset link is on its way.');
      } else if (mode === 'signup') {
        const result = await supabase.auth.signUp({ email: identity.trim(), password, options: { emailRedirectTo: window.location.origin, data: { username: username.trim().toLowerCase() } } });
        if (result.error) throw result.error;
        if (!result.data.session) setNotice('Check your email to confirm your account before signing in.');
      } else {
        const result = await supabase.auth.signInWithPassword({ email: loginEmail(identity), password });
        if (result.error) throw result.error;
      }
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Account access failed. Please try again.'); }
    finally { setBusy(false); }
  }
  async function social(provider: 'google' | 'lovable') {
    setBusy(true); setError('');
    try { const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin }); if (result.error) throw result.error; }
    catch (failure) { setError(failure instanceof Error ? failure.message : 'Unable to sign in.'); }
    finally { setBusy(false); }
  }
  return <div className="account-form">
    {mode !== 'forgot' && <Tabs value={mode} onValueChange={changeMode}><TabsList className="w-full" aria-label="Account access"><TabsTrigger value="signin" className="flex-1" disabled={busy}>Sign in</TabsTrigger><TabsTrigger value="signup" className="flex-1" disabled={busy}>Sign up</TabsTrigger></TabsList></Tabs>}
    {mode === 'forgot' && <h3 className="font-semibold">Reset your password</h3>}
    <form onSubmit={(event) => { void submit(event); }} className="account-fields">
      {mode === 'signup' && <label>Username<Input autoComplete="nickname" value={username} onChange={(event) => setUsername(event.target.value)} required maxLength={30} disabled={busy} /></label>}
      <label>{mode === 'signin' ? 'Email or developer username' : 'Email address'}<Input type={mode === 'signin' ? 'text' : 'email'} autoComplete={mode === 'signin' ? 'username' : 'email'} value={identity} onChange={(event) => setIdentity(event.target.value)} required disabled={busy} /></label>
      {mode !== 'forgot' && <label>Password<div className="account-password"><Input type={showPassword ? 'text' : 'password'} autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} value={password} onChange={(event) => setPassword(event.target.value)} required disabled={busy} /><Button type="button" size="icon" variant="ghost" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(!showPassword)}>{showPassword ? <EyeOff /> : <Eye />}</Button></div></label>}
      {error && <p className="text-destructive text-sm" role="alert">{error}</p>}
      {notice && <p className="account-notice" role="status"><Mail size={17} />{notice}</p>}
      <Button type="submit" disabled={busy}>{busy ? <LoaderCircle className="animate-spin" /> : null}{mode === 'signup' ? 'Create account' : mode === 'forgot' ? 'Send reset link' : 'Sign in'}<ArrowRight /></Button>
    </form>
    <Button type="button" variant="ghost" className="account-forgot" disabled={busy} onClick={() => changeMode(mode === 'forgot' ? 'signin' : 'forgot')}>{mode === 'forgot' ? 'Back to sign in' : 'Forgot password?'}</Button>
    {mode !== 'forgot' && <><div className="account-divider">or</div><div className="account-social"><Button type="button" variant="outline" className="google-sign-in" disabled={busy} onClick={() => { void social('google'); }}><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>Continue with Google</Button><Button type="button" variant="outline" disabled={busy} onClick={() => { void social('lovable'); }}><LovableMark />Continue with Lovable</Button></div></>}
  </div>;
}