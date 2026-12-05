import { useEffect, useState, type FormEvent } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Clock3, LogOut, Save, UserRound } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { AccountForm } from './account-form';
import { useAccount } from './account-provider';
import { GUEST_DELAY_KEY, guestDelayUntil, hasGuestDelay, isUsernameAccount, shouldPromptAccount, validUsername } from '@/lib/account-access';

export function AccountWorkspace({ busy, onOpenChange }: { busy: boolean; onOpenChange: (open: boolean) => void }) {
  const { user, ready, signOut } = useAccount();
  const [open, setOpen] = useState(false);
  const [checkedDelay, setCheckedDelay] = useState(false);
  const [delayed, setDelayed] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    function check() { try { setDelayed(hasGuestDelay(localStorage.getItem(GUEST_DELAY_KEY), Date.now())); } catch { setDelayed(false); } setCheckedDelay(true); }
    check(); const timer = window.setInterval(check, 1000); window.addEventListener('storage', check);
    return () => { clearInterval(timer); window.removeEventListener('storage', check); };
  }, []);
  const prompt = shouldPromptAccount(ready && checkedDelay, !!user, delayed, busy);
  const visible = open || prompt;
  useEffect(() => { onOpenChange(visible); }, [visible, onOpenChange]);
  useEffect(() => { setOpen(false); }, [user?.id]);
  function skip() {
    try { localStorage.setItem(GUEST_DELAY_KEY, String(guestDelayUntil(Date.now()))); setDelayed(true); setOpen(false); setError(''); }
    catch { setError('Your browser is blocking saved preferences. Allow site storage to remember the 24-hour delay.'); }
  }
  return <><Button variant="ghost" size="icon" className="account-access-button" aria-label={user ? 'Open your account' : 'Sign in to SwitchLab'} title={user ? 'Your account' : 'Sign in'} onClick={() => setOpen(true)}><UserRound /></Button>
    <Dialog open={visible} onOpenChange={(value) => { if (!value && !prompt) setOpen(false); }}><DialogContent className={`modal-tool account-dialog ${prompt ? 'account-required' : ''}`} onEscapeKeyDown={(event) => { if (prompt) event.preventDefault(); }} onInteractOutside={(event) => { if (prompt) event.preventDefault(); }}>
      <div className="account-heading"><span className="account-avatar"><UserRound /></span><div><DialogTitle>{user ? 'Your account' : 'Welcome to SwitchLab'}</DialogTitle><DialogDescription>{user ? 'Your own corner of the Home Menu.' : 'Sign in, join the community, or come back tomorrow.'}</DialogDescription></div></div>
      {user ? <ProfileEditor key={user.id} userId={user.id} email={isUsernameAccount(user.email) ? '' : user.email ?? ''} /> : <><AccountForm /><Button variant="ghost" onClick={skip} className="account-delay"><Clock3 />Delay for a day</Button><p className="text-xs text-center text-muted-foreground">Guest access lasts 24 hours on this browser.</p></>}
      {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
      {user && <Button variant="outline" onClick={() => { void signOut().catch((failure: unknown) => setError(failure instanceof Error ? failure.message : 'Unable to sign out.')); }}><LogOut />Sign out</Button>}
    </DialogContent></Dialog></>;
}

function ProfileEditor({ userId, email }: { userId: string; email: string }) {
  const queryClient = useQueryClient();
  const { data, error: loadError, isPending } = useQuery({ queryKey: ['account-profile', userId], queryFn: async () => {
    const profile = await supabase.from('profiles').select('username, display_name, avatar_url').eq('id', userId).single();
    if (profile.error) throw profile.error;
    const role = await supabase.from('user_roles').select('role').eq('user_id', userId).maybeSingle();
    if (role.error) throw role.error;
    return { ...profile.data, role: role.data?.role ?? 'user' };
  } });
  const [username, setUsername] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [avatarUrl, setAvatarUrl] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  useEffect(() => { if (data) { setUsername(data.username); setDisplayName(data.display_name); setAvatarUrl(data.avatar_url); } }, [data]);
  async function save(event: FormEvent) {
    event.preventDefault(); setError(''); setMessage('');
    const handle = username.trim().toLowerCase();
    if (!validUsername(handle)) { setError('Use 3–30 lowercase letters, numbers or underscores.'); return; }
    if (avatarUrl && !avatarUrl.startsWith('https://')) { setError('Avatar links must start with https://.'); return; }
    setSaving(true);
    const result = await supabase.from('profiles').update({ username: handle, display_name: displayName.trim(), avatar_url: avatarUrl.trim() }).eq('id', userId).select('id').single();
    setSaving(false);
    if (result.error) setError(result.error.message);
    else { await queryClient.invalidateQueries({ queryKey: ['account-profile', userId] }); setMessage('Profile saved.'); }
  }
  if (isPending) return <p role="status">Loading your profile…</p>;
  if (loadError) return <p role="alert" className="text-destructive">Unable to load your profile.</p>;
  return <form className="account-fields" onSubmit={(event) => { void save(event); }}><div className="account-role">{data?.role === 'developer' ? 'Developer account' : 'Member'}{email && <span>{email}</span>}</div>{!email && <p className="text-xs text-muted-foreground">Username-only account. Email password recovery is unavailable.</p>}<label>Username<Input value={username} onChange={(event) => setUsername(event.target.value)} required maxLength={30} /></label><label>Display name<Input value={displayName} onChange={(event) => setDisplayName(event.target.value)} maxLength={80} /></label><label>Avatar URL<Input type="url" value={avatarUrl} onChange={(event) => setAvatarUrl(event.target.value)} maxLength={2048} placeholder="https://…" /></label>{error && <p role="alert" className="text-sm text-destructive">{error}</p>}{message && <p role="status" className="text-sm text-success">{message}</p>}<Button disabled={saving} type="submit"><Save />{saving ? 'Saving…' : 'Save profile'}</Button><PasswordChange /></form>;
}

function PasswordChange() {
  const [current, setCurrent] = useState(''); const [password, setPassword] = useState(''); const [message, setMessage] = useState(''); const [saving, setSaving] = useState(false);
  async function changePassword() {
    setSaving(true); setMessage('');
    const { error } = await supabase.auth.updateUser({ password, current_password: current });
    setSaving(false); setMessage(error ? error.message : 'Password changed.');
    if (!error) { setCurrent(''); setPassword(''); }
  }
  return <details className="account-security"><summary>Change password</summary><div className="account-fields"><label>Current password<Input type="password" autoComplete="current-password" value={current} onChange={(event) => setCurrent(event.target.value)} /></label><label>New password<Input type="password" autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} /></label><Button type="button" variant="outline" disabled={saving || !current || !password} onClick={() => { void changePassword(); }}>Update password</Button>{message && <p role="status" className="text-sm">{message}</p>}</div></details>;
}