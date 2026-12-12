import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import * as SecureStore from 'expo-secure-store';
import type { Membership, Viewer } from '@/data/types';
import { buildClaims, isExpired, signToken, type Claims } from './token';

const STORAGE_KEY = 'mmc.session.v1';

type Status = 'loading' | 'signedOut' | 'awaitingLink' | 'signedIn';

type Session = { token: string; claims: Claims };

type AuthContextValue = {
  status: Status;
  claims: Claims | null;
  viewer: Viewer | null;
  pendingEmail: string | null;
  /** Simulated network delay so button loading states are real. */
  busy: boolean;
  signIn: (email: string) => Promise<void>;
  /** Stand-in for tapping the emailed link. Offline by design. */
  confirmLink: () => Promise<void>;
  resendLink: () => Promise<void>;
  signOut: () => Promise<void>;
  requestCentreJoin: (centreId: string) => Promise<void>;
  /** Demo-only: stands in for a centre approving the request. */
  devVouch: () => Promise<void>;
  /** Demo-only: reverts to the limited state so the flow can be replayed. */
  devRevoke: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function displayNameFromEmail(email: string): string {
  const local = email.split('@')[0] ?? 'Member';
  const first = local.split(/[._-]/)[0] ?? local;
  return first.charAt(0).toUpperCase() + first.slice(1);
}

/**
 * Demo persona. Phase 1 replaces this with the profile's chosen display name;
 * the greeting should never depend on the shape of an email address.
 */
const DEMO_FIRST_NAME = 'Adam';

function membershipsFromClaims(claims: Claims): Membership[] {
  return claims.centers.map((centre) => ({
    centreId: centre.id,
    role: centre.role,
    status: centre.status,
    requestedAt: new Date(claims.iat * 1000).toISOString(),
    vouchedAt:
      centre.status === 'vouched' ? new Date(claims.iat * 1000).toISOString() : undefined,
  }));
}

function buildSession(claims: Claims): Session {
  return { token: signToken(claims), claims };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<Status>('loading');
  const [session, setSession] = useState<Session | null>(null);
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const persist = useCallback(async (next: Session | null) => {
    try {
      if (next) {
        await SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(next));
      } else {
        await SecureStore.deleteItemAsync(STORAGE_KEY);
      }
    } catch {
      // SecureStore can be unavailable on web previews. The demo still works
      // in memory; failing to persist must never break the flow.
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const raw = await SecureStore.getItemAsync(STORAGE_KEY);
        if (!raw) {
          if (!cancelled) setStatus('signedOut');
          return;
        }
        const parsed = JSON.parse(raw) as Session;
        if (!parsed.claims || isExpired(parsed.claims)) {
          await SecureStore.deleteItemAsync(STORAGE_KEY);
          if (!cancelled) setStatus('signedOut');
          return;
        }
        if (!cancelled) {
          setSession(parsed);
          setStatus('signedIn');
        }
      } catch {
        if (!cancelled) setStatus('signedOut');
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const signIn = useCallback(async (email: string) => {
    setBusy(true);
    await new Promise((resolve) => setTimeout(resolve, 500));
    setPendingEmail(email.trim().toLowerCase());
    setStatus('awaitingLink');
    setBusy(false);
  }, []);

  const confirmLink = useCallback(async () => {
    if (!pendingEmail) return;
    setBusy(true);
    await new Promise((resolve) => setTimeout(resolve, 600));

    const claims = buildClaims({
      sub: `user-${displayNameFromEmail(pendingEmail).toLowerCase()}`,
      email: pendingEmail,
      tier: 'limited',
      centerId: null,
      centers: [],
    });

    const next = buildSession(claims);
    await persist(next);
    setSession(next);
    setStatus('signedIn');
    setBusy(false);
  }, [pendingEmail, persist]);

  const resendLink = useCallback(async () => {
    await new Promise((resolve) => setTimeout(resolve, 400));
  }, []);

  const signOut = useCallback(async () => {
    await persist(null);
    setSession(null);
    setPendingEmail(null);
    setStatus('signedOut');
  }, [persist]);

  const mutateClaims = useCallback(
    async (mutate: (claims: Claims) => Claims) => {
      if (!session) return;
      const next = buildSession(mutate(session.claims));
      setSession(next);
      await persist(next);
    },
    [persist, session],
  );

  const requestCentreJoin = useCallback(
    async (centreId: string) => {
      setBusy(true);
      await new Promise((resolve) => setTimeout(resolve, 450));
      await mutateClaims((claims) => ({
        ...claims,
        center_id: centreId,
        centers: [{ id: centreId, role: 'home', status: 'pending' }],
      }));
      setBusy(false);
    },
    [mutateClaims],
  );

  const devVouch = useCallback(async () => {
    await mutateClaims((claims) => ({
      ...claims,
      tier: 'primary',
      centers: claims.centers.map((centre) => ({ ...centre, status: 'vouched' })),
    }));
  }, [mutateClaims]);

  const devRevoke = useCallback(async () => {
    await mutateClaims((claims) => ({
      ...claims,
      tier: 'limited',
      centers: claims.centers.map((centre) => ({ ...centre, status: 'pending' })),
    }));
  }, [mutateClaims]);

  const viewer: Viewer | null = useMemo(() => {
    if (!session) return null;
    const { claims } = session;
    return {
      id: claims.sub,
      firstName: DEMO_FIRST_NAME,
      email: claims.email,
      tier: claims.tier,
      centreId: claims.center_id,
      memberships: membershipsFromClaims(claims),
    };
  }, [session]);

  const value = useMemo(
    () => ({
      status,
      claims: session?.claims ?? null,
      viewer,
      pendingEmail,
      busy,
      signIn,
      confirmLink,
      resendLink,
      signOut,
      requestCentreJoin,
      devVouch,
      devRevoke,
    }),
    [
      status,
      session,
      viewer,
      pendingEmail,
      busy,
      signIn,
      confirmLink,
      resendLink,
      signOut,
      requestCentreJoin,
      devVouch,
      devRevoke,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>');
  return context;
}
