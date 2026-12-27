// Subscription expiry.
//
// Payments are one-off (SSLCommerz / bKash / Stripe checkout): the webhook sets
// current_period_end one month / one year ahead and nothing ever moved a subscription out of
// "active" afterwards, so a user who paid once kept their paid plan forever.
//
// Rules (dependency-free so they can be unit tested and shared with the browser):
//   * a subscription is "current" when status is active and its period end is empty (legacy rows or
//     plans granted by an admin without a date) or no more than EXPIRY_GRACE_DAYS in the past
//   * expireLapsedSubscriptions() flips everything else from active to expired. The other edge
//     functions look the plan up with `status = 'active'`, so flipping the status fixes all of them at once.

export const EXPIRY_GRACE_DAYS = 3;
const DAY_MS = 86_400_000;

export interface SubscriptionLike {
  status?: string | null;
  current_period_end?: string | null;
}

export function expiryCutoffIso(now: number = Date.now(), graceDays: number = EXPIRY_GRACE_DAYS): string {
  return new Date(now - graceDays * DAY_MS).toISOString();
}

export function isSubscriptionCurrent(
  sub: SubscriptionLike | null | undefined,
  now: number = Date.now(),
  graceDays: number = EXPIRY_GRACE_DAYS,
): boolean {
  if (!sub || sub.status !== "active") return false;
  if (!sub.current_period_end) return true;
  const end = Date.parse(sub.current_period_end);
  if (Number.isNaN(end)) return true; // never downgrade because of an unreadable date
  return end + graceDays * DAY_MS >= now;
}

// deno-lint-ignore no-explicit-any
type Admin = any;

/** Mark every lapsed active subscription as expired. Returns how many rows changed (null on error). */
export async function expireLapsedSubscriptions(admin: Admin, now: number = Date.now()): Promise<number | null> {
  try {
    const { data, error } = await admin
      .from("subscriptions")
      .update({ status: "expired" })
      .eq("status", "active")
      .not("current_period_end", "is", null)
      .lt("current_period_end", expiryCutoffIso(now))
      .select("id");
    if (error) throw error;
    const n = Array.isArray(data) ? data.length : 0;
    if (n > 0) console.log(`expireLapsedSubscriptions: ${n} subscription(s) expired`);
    return n;
  } catch (err) {
    console.error("expireLapsedSubscriptions failed", err);
    return null;
  }
}

let lastSweep = 0;
const SWEEP_EVERY_MS = 10 * 60_000;

/** Same as expireLapsedSubscriptions but at most once every 10 minutes per running instance. Never throws. */
export async function sweepExpiredThrottled(admin: Admin, now: number = Date.now()): Promise<void> {
  if (now - lastSweep < SWEEP_EVERY_MS) return;
  lastSweep = now;
  await expireLapsedSubscriptions(admin, now);
}

export function resetSweepThrottle() {
  lastSweep = 0;
}
