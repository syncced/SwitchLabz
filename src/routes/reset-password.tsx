import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect, useState, type FormEvent } from 'react';
import { KeyRound } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { SwitchLogo } from '@/components/switch-logo';

export const Route = createFileRoute('/reset-password')({ head: () => ({ meta: [
  { title: 'Reset your password — SwitchLab' }, { name: 'description', content: 'Securely set a new password for your SwitchLab account.' }, { property: 'og:title', content: 'Reset your password — SwitchLab' }, { property: 'og:description', content: 'Recover access to your SwitchLab account.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
] }), component: ResetPassword });

function ResetPassword() {
  const navigate = useNavigate(); const [recovery, setRecovery] = useState(false); const [ready, setReady] = useState(false); const [password, setPassword] = useState(''); const [confirm, setConfirm] = useState(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false); const [saved, setSaved] = useState(false);
  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.slice(1));
    const hashRecovery = params.get('type') === 'recovery';
    const persistedRecovery = sessionStorage.getItem('switchlab.password-recovery') === 'active';
    if (hashRecovery) sessionStorage.setItem('switchlab.password-recovery', 'active');
    void supabase.auth.getUser().then(({ data }) => { setRecovery((hashRecovery || persistedRecovery) && !!data.user); setReady(true); });
  }, []);
  async function submit(event: FormEvent) {
    event.preventDefault(); setError('');
    if (password !== confirm) { setError('The passwords do not match.'); return; }
    setBusy(true); const result = await supabase.auth.updateUser({ password }); setBusy(false);
    if (result.error) setError(result.error.message);
    else { sessionStorage.removeItem('switchlab.password-recovery'); setSaved(true); }
  }
  return <main className="account-page"><div className="account-page-content"><SwitchLogo size={52} /><h1>Reset password</h1>{!ready ? <p role="status">Checking your reset link…</p> : saved ? <><p role="status">Your password has been updated.</p><Button onClick={() => { void navigate({ to: '/', replace: true }); }}>Return to Home Menu</Button></> : !recovery ? <><p>This reset link is missing or has expired. Request a new link from the sign-in page.</p><Button onClick={() => { void navigate({ to: '/auth' }); }}>Go to sign in</Button></> : <form className="account-fields" onSubmit={(event) => { void submit(event); }}><label>New password<Input type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label><label>Confirm password<Input type="password" autoComplete="new-password" value={confirm} onChange={(event) => setConfirm(event.target.value)} required /></label>{error && <p role="alert" className="text-destructive">{error}</p>}<Button type="submit" disabled={busy}><KeyRound />{busy ? 'Updating…' : 'Set new password'}</Button></form>}</div></main>;
}