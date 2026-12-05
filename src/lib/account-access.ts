export const GUEST_DELAY_MS = 24 * 60 * 60 * 1000;
export const GUEST_DELAY_KEY = 'switchlab.sign-in-later';
const USERNAME_DOMAIN = 'accounts.switchlab.invalid';

export function loginEmail(identity: string) {
  const normalized = identity.trim().toLowerCase();
  return normalized.includes('@') ? normalized : `${normalized}@${USERNAME_DOMAIN}`;
}
export function isUsernameAccount(email: string | undefined) {
  return email?.endsWith(`@${USERNAME_DOMAIN}`) ?? false;
}
export function validUsername(value: string) { return /^[a-z0-9_]{3,30}$/.test(value); }
export function guestDelayUntil(now: number) { return now + GUEST_DELAY_MS; }
export function hasGuestDelay(raw: string | null, now: number) {
  if (!raw) return false;
  const until = Number(raw);
  return Number.isFinite(until) && until > now && until <= now + GUEST_DELAY_MS;
}
export function shouldPromptAccount(ready: boolean, signedIn: boolean, delayed: boolean, busy: boolean) {
  return ready && !signedIn && !delayed && !busy;
}