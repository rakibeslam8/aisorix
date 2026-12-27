import { describe, it, expect } from "vitest";
import { formatResetsIn, percentUsed, sessionResetAt } from "@/lib/sessionUsage";
import { mergeSessionLimits } from "../../supabase/functions/_shared/planLimits";

describe("session usage helpers", () => {
  const now = new Date("2026-12-27T12:00:00Z").getTime();

  it("formats the countdown", () => {
    expect(formatResetsIn("2026-12-27T15:11:30Z", now)).toBe("3 hr 11 min");
    expect(formatResetsIn("2026-12-27T12:38:00Z", now)).toBe("38 min");
    expect(formatResetsIn("2026-12-27T12:00:20Z", now)).toBe("less than a minute");
    expect(formatResetsIn("2026-12-29T14:00:00Z", now)).toBe("2 d 2 hr");
    expect(formatResetsIn(null, now)).toMatch(/next message/);
  });

  it("computes the window end and the percentage", () => {
    expect(sessionResetAt("2026-12-27T10:00:00Z", 5)).toBe("2026-12-27T15:00:00.000Z");
    expect(sessionResetAt(null, 5)).toBeNull();
    expect(percentUsed(86_000, 300_000)).toBe(29);
    expect(percentUsed(999, 0)).toBe(0);
    expect(percentUsed(500, 100)).toBe(100);
  });

  it("server session limits: defaults, overrides and bad values", () => {
    const d = mergeSessionLimits(null);
    expect(d.windowHours).toBe(5);
    expect(d.plans.pro).toBe(300_000);
    const m = mergeSessionLimits({ window_hours: 2, pro_tokens: "400000", free_tokens: -1, guest_tokens: 1000 });
    expect(m.windowHours).toBe(2);
    expect(m.plans.pro).toBe(400_000);
    expect(m.plans.free).toBe(5_000);
    expect(m.guest).toBe(1000);
    expect(mergeSessionLimits({ window_hours: 100000 }).windowHours).toBe(168);
  });
});
