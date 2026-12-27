import { supabase } from '@/integrations/supabase/client';

/** Mirrors supabase/functions/_shared/planLimits.ts (the server is the source of truth). */
export const DEFAULT_SESSION_WINDOW_HOURS = 5;
export const DEFAULT_SESSION_LIMITS: Record<string, number> = {
  free: 5_000,
  basic: 150_000,
  pro: 300_000,
  premium: 600_000,
  premium_plus: 1_400_000,
  max: 3_400_000,
  enterprise: 10_000_000,
};
export const DEFAULT_MONTH_LIMITS: Record<string, number> = {
  free: 15_000,
  basic: 800_000,
  pro: 1_500_000,
  premium: 3_000_000,
  premium_plus: 7_000_000,
  max: 17_000_000,
  enterprise: 50_000_000,
};

export interface MyUsage {
  monthUsed: number;
  monthResetsAt: string | null;
  sessionUsed: number;
  sessionStartedAt: string | null;
  sessionWindowHours: number;
  /** Session allowance for the given plan (admin value when set, otherwise the default). */
  sessionLimit: number;
}

const positive = (v: unknown): number | null => {
  const n = typeof v === 'string' ? Number(v) : v;
  return typeof n === 'number' && Number.isFinite(n) && n > 0 ? Math.floor(n) : null;
};

/** Reads the caller's own usage. Returns null when the backend function is not available yet. */
export async function fetchMyUsage(plan: string): Promise<MyUsage | null> {
  const { data, error } = await supabase.rpc('get_my_usage' as never);
  if (error || !data || typeof data !== 'object') return null;
  const d = data as Record<string, unknown>;
  const cfg = (d.session_limits && typeof d.session_limits === 'object' ? d.session_limits : {}) as Record<string, unknown>;
  return {
    monthUsed: Number(d.month_used ?? 0),
    monthResetsAt: (d.month_resets_at as string | null) ?? null,
    sessionUsed: Number(d.session_used ?? 0),
    sessionStartedAt: (d.session_started_at as string | null) ?? null,
    sessionWindowHours: positive(d.session_window_hours) ?? DEFAULT_SESSION_WINDOW_HOURS,
    sessionLimit: positive(cfg[`${plan}_tokens`]) ?? DEFAULT_SESSION_LIMITS[plan] ?? DEFAULT_SESSION_LIMITS.free,
  };
}

/** "2 hr 14 min", "38 min", "less than a minute". */
export function formatResetsIn(iso: string | null, now: number = Date.now(), bn = false): string {
  if (!iso) return bn ? 'এখনও শুরু হয়নি' : 'Starts with your next message';
  const ms = new Date(iso).getTime() - now;
  if (!Number.isFinite(ms) || ms <= 60_000) return bn ? '১ মিনিটের কম' : 'less than a minute';
  const totalMin = Math.floor(ms / 60_000);
  const days = Math.floor(totalMin / 1440);
  const hrs = Math.floor((totalMin % 1440) / 60);
  const min = totalMin % 60;
  if (days >= 1) return bn ? `${days} দিন ${hrs} ঘণ্টা` : `${days} d ${hrs} hr`;
  if (hrs >= 1) return bn ? `${hrs} ঘণ্টা ${min} মিনিট` : `${hrs} hr ${min} min`;
  return bn ? `${min} মিনিট` : `${min} min`;
}

export const sessionResetAt = (startedAt: string | null, windowHours: number): string | null =>
  startedAt ? new Date(new Date(startedAt).getTime() + windowHours * 3_600_000).toISOString() : null;

export const percentUsed = (used: number, limit: number): number =>
  limit > 0 ? Math.min(100, Math.round((used / limit) * 100)) : 0;
