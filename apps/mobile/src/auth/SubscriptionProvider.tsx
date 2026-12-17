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
import type { SubscriptionPlan } from '@/data/types';

const STORAGE_KEY = 'mmc.subscription.v1';
const DAY_MS = 24 * 60 * 60 * 1000;

export type Subscription = {
  planId: string;
  days: number;
  priceLabel: string;
  startedAt: string;
  expiresAt: string;
};

type Value = {
  subscription: Subscription | null;
  /** Whole days remaining, floored at 0. 0 when never subscribed or expired. */
  daysLeft: number;
  active: boolean;
  ready: boolean;
  subscribe: (plan: SubscriptionPlan) => Promise<Subscription>;
  /** Demo helper: expire immediately so the zero-days state can be checked. */
  expireNow: () => Promise<void>;
};

const SubscriptionContext = createContext<Value | null>(null);

function computeDaysLeft(expiresAt: string): number {
  const remaining = new Date(expiresAt).getTime() - Date.now();
  if (remaining <= 0) return 0;
  return Math.ceil(remaining / DAY_MS);
}

export function SubscriptionProvider({ children }: { children: ReactNode }) {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [ready, setReady] = useState(false);

  const persist = useCallback(async (next: Subscription | null) => {
    try {
      if (next) {
        await SecureStore.setItemAsync(STORAGE_KEY, JSON.stringify(next));
      } else {
        await SecureStore.deleteItemAsync(STORAGE_KEY);
      }
    } catch {
      // Persistence is a nicety; the demo must still run if the store is unavailable.
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const raw = await SecureStore.getItemAsync(STORAGE_KEY);
        if (!raw) {
          if (!cancelled) setReady(true);
          return;
        }
        const parsed = JSON.parse(raw) as Subscription;
        if (!parsed.expiresAt || computeDaysLeft(parsed.expiresAt) <= 0) {
          await SecureStore.deleteItemAsync(STORAGE_KEY);
          if (!cancelled) setReady(true);
          return;
        }
        if (!cancelled) setSubscription(parsed);
      } catch {
        // Ignore malformed storage — treat as never subscribed.
      } finally {
        if (!cancelled) setReady(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const subscribe = useCallback(
    async (plan: SubscriptionPlan) => {
      const started = new Date();
      const expires = new Date(started.getTime() + plan.days * DAY_MS);
      const next: Subscription = {
        planId: plan.id,
        days: plan.days,
        priceLabel: plan.priceLabel,
        startedAt: started.toISOString(),
        expiresAt: expires.toISOString(),
      };
      setSubscription(next);
      await persist(next);
      return next;
    },
    [persist],
  );

  const expireNow = useCallback(async () => {
    setSubscription((current) => {
      if (!current) return current;
      const expired: Subscription = {
        ...current,
        expiresAt: new Date(Date.now() - 1000).toISOString(),
      };
      void persist(expired);
      return expired;
    });
  }, [persist]);

  const daysLeft = subscription ? computeDaysLeft(subscription.expiresAt) : 0;
  const active = subscription !== null && daysLeft > 0;

  const value = useMemo(
    () => ({ subscription, daysLeft, active, ready, subscribe, expireNow }),
    [subscription, daysLeft, active, ready, subscribe, expireNow],
  );

  return <SubscriptionContext.Provider value={value}>{children}</SubscriptionContext.Provider>;
}

export function useSubscription(): Value {
  const context = useContext(SubscriptionContext);
  if (!context) throw new Error('useSubscription must be used inside <SubscriptionProvider>');
  return context;
}
