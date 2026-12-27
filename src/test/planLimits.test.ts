import { describe, it, expect } from "vitest";
import { applyPlanLimits, getPlanTokenLimit } from "@/stores/chatStore";

describe("applyPlanLimits (admin-edited limits reach the site)", () => {
  it("keeps the built-in numbers when nothing usable is supplied", () => {
    expect(applyPlanLimits(null)).toBe(false);
    expect(applyPlanLimits("nope")).toBe(false);
    expect(applyPlanLimits({ pro_tokens: 0, basic_tokens: -5, max_tokens: "abc", free_tokens: NaN })).toBe(false);
    expect(getPlanTokenLimit("free")).toBe(15000);
    expect(getPlanTokenLimit("basic")).toBe(800000);
    expect(getPlanTokenLimit("pro")).toBe(1500000);
  });

  it("applies valid numbers, including numeric strings, and ignores bad ones", () => {
    expect(applyPlanLimits({ pro_tokens: "2000000", premium_tokens: 3500000.9, basic_tokens: -1 })).toBe(true);
    expect(getPlanTokenLimit("pro")).toBe(2000000);
    expect(getPlanTokenLimit("premium")).toBe(3500000);
    expect(getPlanTokenLimit("basic")).toBe(800000);
  });

  it("reports no change when the values already match", () => {
    expect(applyPlanLimits({ pro_tokens: 2000000 })).toBe(false);
  });
});
