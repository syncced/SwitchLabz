import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { useEffect, useState } from 'react';
import { Clock3 } from 'lucide-react';
import { SwitchLogo } from '@/components/switch-logo';
import { Button } from '@/components/ui/button';
import { AccountForm } from '@/components/account-form';
import { useAccount } from '@/components/account-provider';
import { GUEST_DELAY_KEY, guestDelayUntil } from '@/lib/account-access';

export const Route = createFileRoute('/auth')({ head: () => ({ meta: [
  { title: 'Sign in — SwitchLab' }, { name: 'description', content: 'Sign in or create your SwitchLab account and manage your private profile.' },
  { property: 'og:title', content: 'Sign in — SwitchLab' }, { property: 'og:description', content: 'Join the SwitchLab homebrew community.' }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' },
] }), component: AuthPage });

function AuthPage() {
  const { user } = useAccount(); const navigate = useNavigate(); const [error, setError] = useState('');
  useEffect(() => { if (user) void navigate({ to: '/', replace: true }); }, [user, navigate]);
  function skip() {
    try { localStorage.setItem(GUEST_DELAY_KEY, String(guestDelayUntil(Date.now()))); void navigate({ to: '/', replace: true }); }
    catch { setError('Allow site storage to remember the 24-hour delay.'); }
  }
  return <main className="account-page"><div className="account-page-content"><SwitchLogo size={52} /><h1>SwitchLab</h1><p className="text-muted-foreground">Your place on the Home Menu.</p><AccountForm /><Button variant="ghost" onClick={skip}><Clock3 />Delay for a day</Button>{error && <p role="alert" className="text-destructive">{error}</p>}<p className="text-xs text-muted-foreground">Independent community. No Nintendo account required.</p></div></main>;
}