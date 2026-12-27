/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, beforeEach, vi } from "vitest";
import {
  EXPIRY_GRACE_DAYS, expireLapsedSubscriptions, expiryCutoffIso, isSubscriptionCurrent, resetSweepThrottle, sweepExpiredThrottled,
} from "../../supabase/functions/_shared/subscriptionStatus";
import { escapeLike, redeemCoupon } from "../../supabase/functions/_shared/coupons";
import { getEffectivePlan } from "../../supabase/functions/_shared/usage";

const DAY = 86_400_000;
const NOW = Date.parse("2026-12-27T12:00:00Z");
const iso = (offsetDays: number) => new Date(NOW + offsetDays * DAY).toISOString();

describe("isSubscriptionCurrent", () => {
  it("is current while the paid period runs and during the grace period", () => {
    expect(isSubscriptionCurrent({ status: "active", current_period_end: iso(10) }, NOW)).toBe(true);
    expect(isSubscriptionCurrent({ status: "active", current_period_end: iso(-EXPIRY_GRACE_DAYS + 0.5) }, NOW)).toBe(true);
  });
  it("is not current once the grace period is over", () => {
    expect(isSubscriptionCurrent({ status: "active", current_period_end: iso(-EXPIRY_GRACE_DAYS - 0.5) }, NOW)).toBe(false);
    expect(isSubscriptionCurrent({ status: "active", current_period_end: iso(-60) }, NOW)).toBe(false);
  });
  it("only active subscriptions count", () => {
    for (const status of ["expired", "cancelled", "paused", null, undefined]) {
      expect(isSubscriptionCurrent({ status, current_period_end: iso(10) }, NOW)).toBe(false);
    }
    expect(isSubscriptionCurrent(null, NOW)).toBe(false);
  });
  it("never downgrades because of a missing or unreadable end date", () => {
    expect(isSubscriptionCurrent({ status: "active", current_period_end: null }, NOW)).toBe(true);
    expect(isSubscriptionCurrent({ status: "active" }, NOW)).toBe(true);
    expect(isSubscriptionCurrent({ status: "active", current_period_end: "not a date" }, NOW)).toBe(true);
  });
});

/** Tiny in-memory stand-in for the parts of the supabase client used here. */
function fakeAdmin(tables: { subscriptions?: any[]; coupons?: any[] }) {
  const calls: string[] = [];
  const from = (table: "subscriptions" | "coupons") => {
    const rows = (tables[table] ??= []);
    const filters: Array<(r: any) => boolean> = [];
    let patch: any = null;
    let limit = Infinity;
    const run = () => {
      const hit = rows.filter((r) => filters.every((f) => f(r)));
      if (patch) { hit.forEach((r) => Object.assign(r, patch)); calls.push(`update:${table}`); }
      return hit.slice(0, limit);
    };
    const b: any = {
      select: () => b,
      update: (p: any) => { patch = p; return b; },
      eq: (c: string, v: any) => { filters.push((r) => r[c] === v); return b; },
      not: (c: string, _op: string, v: any) => { filters.push((r) => r[c] !== v); return b; },
      lt: (c: string, v: any) => { filters.push((r) => r[c] != null && r[c] < v); return b; },
      ilike: (c: string, v: string) => {
        // honour LIKE semantics (with backslash escapes) so the wildcard fix is really exercised
        const re = new RegExp("^" + v.replace(/\\(.)|([%_])/g, (_m, esc, w) => esc ? esc.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") : w === "%" ? ".*" : ".") + "$", "i");
        filters.push((r) => re.test(r[c])); return b;
      },
      order: () => b,
      limit: (n: number) => { limit = n; return b; },
      maybeSingle: async () => ({ data: run()[0] ?? null, error: null }),
      then: (res: any, rej: any) => Promise.resolve({ data: run(), error: null }).then(res, rej),
    };
    return b;
  };
  return { from, calls };
}

describe("expiry sweep", () => {
  beforeEach(() => resetSweepThrottle());

  it("expires only active subscriptions that ended before the grace cutoff", async () => {
    const subs = [
      { id: "a", status: "active", current_period_end: iso(-10) },   // lapsed -> expired
      { id: "b", status: "active", current_period_end: iso(-1) },    // inside grace -> stays
      { id: "c", status: "active", current_period_end: iso(20) },    // running -> stays
      { id: "d", status: "active", current_period_end: null },       // no date -> stays
      { id: "e", status: "cancelled", current_period_end: iso(-30) },// not active -> untouched
    ];
    const n = await expireLapsedSubscriptions(fakeAdmin({ subscriptions: subs }), NOW);
    expect(n).toBe(1);
    expect(subs.map((s) => s.status)).toEqual(["expired", "active", "active", "active", "cancelled"]);
    expect(expiryCutoffIso(NOW) < iso(-2)).toBe(true);
  });

  it("is throttled and never throws", async () => {
    const admin = fakeAdmin({ subscriptions: [{ id: "a", status: "active", current_period_end: iso(-10) }] });
    await sweepExpiredThrottled(admin, NOW);
    await sweepExpiredThrottled(admin, NOW + 1000);
    expect(admin.calls.filter((c) => c === "update:subscriptions").length).toBe(1);
    const broken = { from: () => { throw new Error("boom"); } };
    resetSweepThrottle();
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(expireLapsedSubscriptions(broken, NOW)).resolves.toBeNull();
    spy.mockRestore();
  });
});

describe("getEffectivePlan", () => {
  beforeEach(() => resetSweepThrottle());
  it("returns the paid plan while current and free once lapsed", async () => {
    const live = fakeAdmin({ subscriptions: [{ id: "1", user_id: "u", plan_id: "pro", status: "active", current_period_end: iso(5) }] });
    expect(await getEffectivePlan(live, "u")).toBe("pro");
    resetSweepThrottle();
    const lapsed = fakeAdmin({ subscriptions: [{ id: "1", user_id: "u", plan_id: "pro", status: "active", current_period_end: iso(-40) }] });
    // the real clock is used here, so a date 40 days before NOW (2026-12-27) is lapsed for any later "today"
    expect(await getEffectivePlan(lapsed, "u")).toBe("free");
  });
  it("is free when there is no subscription", async () => {
    expect(await getEffectivePlan(fakeAdmin({ subscriptions: [] }), "nobody")).toBe("free");
  });
});

describe("coupons", () => {
  it("escapeLike makes wildcards literal", () => {
    expect(escapeLike("SAVE_10%")).toBe("SAVE\\_10\\%");
    expect(escapeLike("a\\b")).toBe("a\\\\b");
    expect(escapeLike("PLAIN")).toBe("PLAIN");
  });

  it("a wildcard code does not match a real coupon, but the real code (any case) does", async () => {
    const coupons = [{ id: "1", code: "WELCOME10", redeemed_count: 0 }];
    expect(await redeemCoupon(fakeAdmin({ coupons }), "%%")).toBe(false);
    expect(await redeemCoupon(fakeAdmin({ coupons }), "WELCOME__")).toBe(false);
    expect(coupons[0].redeemed_count).toBe(0);
    expect(await redeemCoupon(fakeAdmin({ coupons }), " welcome10 ")).toBe(true);
    expect(coupons[0].redeemed_count).toBe(1);
  });

  it("counts one redemption per call and ignores empty codes", async () => {
    const coupons = [{ id: "1", code: "HALF", redeemed_count: 4 }];
    const admin = fakeAdmin({ coupons });
    expect(await redeemCoupon(admin, "HALF")).toBe(true);
    expect(await redeemCoupon(admin, "HALF")).toBe(true);
    expect(coupons[0].redeemed_count).toBe(6);
    expect(await redeemCoupon(admin, "")).toBe(false);
    expect(await redeemCoupon(admin, null)).toBe(false);
  });
});
