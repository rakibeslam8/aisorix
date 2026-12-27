/* eslint-disable @typescript-eslint/no-explicit-any */
import { describe, it, expect, beforeEach, vi } from "vitest";
import { meterUser, ttsTokens, sttTokens, FLAT_CHARGE } from "../../supabase/functions/_shared/meter";
import { createRateLimiter, clientIp } from "../../supabase/functions/_shared/rateLimit";
import { resetPlanLimitsCache } from "../../supabase/functions/_shared/planLimits";
import { resetSweepThrottle } from "../../supabase/functions/_shared/subscriptionStatus";

const CORS = { "Access-Control-Allow-Origin": "*" };

/** Fake admin client: a subscription row, a limits setting and the usage ledger rpc functions. */
function fakeAdmin(opts: { plan?: string; used?: number; limits?: Record<string, number>; rpcFails?: boolean; session?: { used: number; startedAt: string | null }; sessionLimits?: Record<string, number> }) {
  const ledger = { used: opts.used ?? 0, sessionUsed: opts.session?.used ?? 0 };
  const rpc = vi.fn(async (fn: string, args: { p_tokens?: number }) => {
    if (opts.rpcFails) return { data: null, error: { message: "down" } };
    if (fn === "usage_get") return { data: ledger.used, error: null };
    if (fn === "usage_get_h") return { data: { used: ledger.sessionUsed, started_at: opts.session?.startedAt ?? null }, error: null };
    if (fn === "usage_add_h") { ledger.sessionUsed += args.p_tokens ?? 0; return { data: { used: ledger.sessionUsed, started_at: null }, error: null }; }
    ledger.used += args.p_tokens ?? 0;
    return { data: ledger.used, error: null };
  });
  const from = (table: string) => {
    let settingKey = "";
    // deno-lint-ignore no-explicit-any
    const b: any = {
      select: () => b, eq: (c: string, v: string) => { if (c === "key") settingKey = v; return b; }, order: () => b, update: () => b, not: () => b, lt: () => b,
      limit: async () => ({ data: opts.plan ? [{ plan_id: opts.plan, status: "active", current_period_end: null }] : [] }),
      maybeSingle: async () => {
        if (table !== "system_settings") return { data: null };
        const value = settingKey === "session_limits" ? opts.sessionLimits : opts.limits;
        return { data: value ? { value } : null };
      },
      then: (res: (v: unknown) => unknown) => res({ data: [], error: null }),
    };
    return b;
  };
  return { rpc, from, ledger };
}

beforeEach(() => { resetPlanLimitsCache(); resetSweepThrottle(); vi.spyOn(console, "error").mockImplementation(() => {}); });

describe("meterUser", () => {
  it("lets a user under the limit through and charges the ledger", async () => {
    const admin = fakeAdmin({ plan: "pro", used: 100 });
    const m = await meterUser(admin, "u1", CORS);
    expect(m.blocked).toBeNull();
    expect(m.plan).toBe("pro");
    await m.charge(250);
    expect(admin.ledger.used).toBe(350);
    expect(admin.rpc).toHaveBeenCalledWith("usage_add", { p_key: "u:u1", p_tokens: 250, p_window_days: 30 });
  });

  it("blocks with the same 429 body as chat when the plan limit is used up", async () => {
    const admin = fakeAdmin({ used: 15_000 }); // no subscription => free => 15k
    const m = await meterUser(admin, "u1", CORS);
    expect(m.blocked).not.toBeNull();
    expect(m.blocked!.status).toBe(429);
    expect(m.blocked!.headers.get("Access-Control-Allow-Origin")).toBe("*");
    const body = await m.blocked!.json();
    expect(body).toMatchObject({ error: "TOKEN_LIMIT_REACHED", plan: "free", limit: 15000 });
  });

  it("uses the limit the admin set in Settings", async () => {
    const admin = fakeAdmin({ plan: "basic", used: 900_000, limits: { basic_tokens: 1_000_000 } });
    expect((await meterUser(admin, "u1", CORS)).blocked).toBeNull();
    resetPlanLimitsCache();
    const over = fakeAdmin({ plan: "basic", used: 1_000_000, limits: { basic_tokens: 1_000_000 } });
    expect((await meterUser(over, "u1", CORS)).blocked).not.toBeNull();
  });

  it("fails open when the ledger cannot be read", async () => {
    const m = await meterUser(fakeAdmin({ rpcFails: true, used: 999_999_999 }), "u1", CORS);
    expect(m.blocked).toBeNull();
    await expect(m.charge(10)).resolves.toBeUndefined(); // never throws
  });

  it("charges the provider's usage when reported, else a length estimate", async () => {
    const admin = fakeAdmin({ plan: "pro" });
    const m = await meterUser(admin, "u1", CORS);
    await m.chargeCompletion({ total_tokens: 1234 }, 100, "ignored");
    expect(admin.ledger.used).toBe(1234);
    await m.chargeCompletion(undefined, 100, "x".repeat(400)); // 100 in + 100 out
    expect(admin.ledger.used).toBe(1234 + 200);
  });

  it("charges a streamed response once it ends, without altering the bytes", async () => {
    const admin = fakeAdmin({ plan: "pro" });
    const m = await meterUser(admin, "u1", CORS);
    const sse = `data: ${JSON.stringify({ choices: [{ delta: { content: "x".repeat(40) } }] })}\n\ndata: [DONE]\n\n`;
    const src = new ReadableStream<Uint8Array>({ start(c) { c.enqueue(new TextEncoder().encode(sse)); c.close(); } });
    const out = await new Response(src.pipeThrough(m.sse(50))).text();
    expect(out).toBe(sse);
    expect(admin.ledger.used).toBe(50 + 10); // 50 input + 40 chars / 4
  });

  it("prices voice and browser work", () => {
    expect(ttsTokens("x".repeat(400))).toBe(200);
    expect(sttTokens(0)).toBe(100);
    expect(sttTokens(500_000)).toBe(2000);
    expect(FLAT_CHARGE.browserRun).toBeGreaterThan(0);
  });
});

describe("rate limiter", () => {
  it("allows up to max per window per key, then recovers", () => {
    const rl = createRateLimiter(3, 1000);
    expect([1, 2, 3, 4].map(() => rl.allow("a", 0))).toEqual([true, true, true, false]);
    expect(rl.allow("b", 0)).toBe(true);          // other visitors are independent
    expect(rl.allow("a", 999)).toBe(false);
    expect(rl.allow("a", 1001)).toBe(true);       // window slid
  });
  it("keeps memory bounded", () => {
    const rl = createRateLimiter(1, 60_000, 10);
    for (let i = 0; i < 100; i++) expect(rl.allow(`ip${i}`, 0)).toBe(true);
  });
  it("reads the client address", () => {
    expect(clientIp(new Headers({ "x-forwarded-for": "1.2.3.4, 5.6.7.8" }))).toBe("1.2.3.4");
    expect(clientIp(new Headers({ "cf-connecting-ip": "9.9.9.9", "x-forwarded-for": "1.1.1.1" }))).toBe("9.9.9.9");
    expect(clientIp(new Headers())).toBe("unknown");
  });
});


describe("session window", () => {
  const start = new Date(Date.now() - 3600_000).toISOString();

  it("charges the session window alongside the monthly ledger", async () => {
    const admin = fakeAdmin({ plan: "pro", used: 100, session: { used: 10, startedAt: start } });
    const m = await meterUser(admin, "u1", CORS);
    await m.charge(250);
    expect(admin.ledger.sessionUsed).toBe(260);
    expect(admin.rpc).toHaveBeenCalledWith("usage_add_h", { p_key: "s|u:u1", p_tokens: 250, p_window_hours: 5 });
  });

  it("blocks with SESSION_LIMIT_REACHED and a reset time when the window is used up", async () => {
    const admin = fakeAdmin({ plan: "free", used: 100, session: { used: 5_000, startedAt: start } });
    const m = await meterUser(admin, "u1", CORS);
    expect(m.blocked!.status).toBe(429);
    const body = await m.blocked!.json();
    expect(body).toMatchObject({ error: "SESSION_LIMIT_REACHED", plan: "free", limit: 5000, window_hours: 5 });
    expect(new Date(body.resets_at).getTime()).toBe(new Date(start).getTime() + 5 * 3600_000);
  });

  it("uses the admin's session limits and window length", async () => {
    const admin = fakeAdmin({ plan: "basic", session: { used: 150_000, startedAt: start }, sessionLimits: { basic_tokens: 400_000, window_hours: 2 } });
    expect((await meterUser(admin, "u1", CORS)).blocked).toBeNull();
    resetPlanLimitsCache();
    const over = fakeAdmin({ plan: "basic", session: { used: 400_000, startedAt: start }, sessionLimits: { basic_tokens: 400_000, window_hours: 2 } });
    const blocked = await (await meterUser(over, "u1", CORS)).blocked!.json();
    expect(blocked).toMatchObject({ error: "SESSION_LIMIT_REACHED", window_hours: 2, limit: 400_000 });
  });

  it("monthly limit still wins when the month is used up but the session is fine", async () => {
    const admin = fakeAdmin({ used: 15_000, session: { used: 0, startedAt: null } });
    const body = await (await meterUser(admin, "u1", CORS)).blocked!.json();
    expect(body.error).toBe("TOKEN_LIMIT_REACHED");
  });

  it("ignores bad admin values and falls back to the defaults", async () => {
    const admin = fakeAdmin({ plan: "pro", session: { used: 299_999, startedAt: start }, sessionLimits: { pro_tokens: -5, window_hours: 0 } });
    expect((await meterUser(admin, "u1", CORS)).blocked).toBeNull();
  });
});
