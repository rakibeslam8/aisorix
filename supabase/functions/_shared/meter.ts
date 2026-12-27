// One-call usage limit for AI endpoints that bill per call but were never metered
// (agro, health, cowork, agent router, text-to-speech, speech-to-text, browser run).
//
//   const meter = await meterUser(admin, user.id, corsHeaders);
//   if (meter.blocked) return meter.blocked;            // 429 TOKEN_LIMIT_REACHED, same shape as `chat`
//   ... call the provider ...
//   await meter.charge(tokens);                          // or meter.sse(inputTokens) for a stream
//
// Uses the same ledger, plan limits and 30 day window as the `chat` function, so a user's
// allowance is one number shared by every tool. A ledger error never blocks the user (fail open, logged).

import { getPlanLimits, getSessionLimits } from "./planLimits.ts";
import {
  USER_WINDOW_DAYS, addSessionUsage, addUsage, estimateTokens, getEffectivePlan, getSessionUsage, getUsage, meterSse,
  remainingCharge, sessionLimitBody,
  type StreamSummary,
} from "./usage.ts";

// deno-lint-ignore no-explicit-any
type Admin = any;

export interface Meter {
  /** A ready-made 429 response when the user is out of tokens, otherwise null. */
  blocked: Response | null;
  plan: string;
  /** Add tokens to the user's usage (never throws). */
  charge(tokens: number): Promise<void>;
  /** Charge what a finished completion cost: the provider's usage block when present, else a text-length estimate. */
  chargeCompletion(usage: { total_tokens?: number } | null | undefined, inputTokens: number, outputText: string): Promise<void>;
  /** Pass-through transform for an SSE stream: charges when the stream ends. */
  sse(inputTokens: number): TransformStream<Uint8Array, Uint8Array>;
}

export async function meterUser(admin: Admin, userId: string, cors: Record<string, string>): Promise<Meter> {
  const key = `u:${userId}`;
  const limits = await getPlanLimits(admin);
  const plan = await getEffectivePlan(admin, userId);
  const limit = limits.plans[plan];
  const used = await getUsage(admin, key, USER_WINDOW_DAYS);
  const session = await getSessionLimits(admin);
  const sessionLimit = session.plans[plan];
  const sessionUsed = await getSessionUsage(admin, key, session.windowHours);

  const sessionBlocked = sessionUsed !== null && sessionUsed.used >= sessionLimit
    ? new Response(
        JSON.stringify(sessionLimitBody(plan, sessionLimit, sessionUsed.used, sessionUsed.startedAt, session.windowHours)),
        { status: 429, headers: { ...cors, "Content-Type": "application/json" } },
      )
    : null;

  const blocked = sessionBlocked ?? (used !== null && used >= limit
    ? new Response(
        JSON.stringify({
          error: "TOKEN_LIMIT_REACHED",
          message: "You've reached your token limit for this period. Please upgrade your plan.",
          plan,
          limit,
        }),
        { status: 429, headers: { ...cors, "Content-Type": "application/json" } },
      )
    : null);

  const charge = async (tokens: number) => {
    await addUsage(admin, key, tokens, USER_WINDOW_DAYS);
    await addSessionUsage(admin, key, tokens, session.windowHours);
  };

  return {
    blocked,
    plan,
    charge,
    chargeCompletion: async (usage, inputTokens, outputText) => {
      const summary: StreamSummary = { text: outputText, usage: usage ?? undefined };
      await charge(remainingCharge(inputTokens, summary, 1, 0));
    },
    sse: (inputTokens) =>
      meterSse(async (summary) => {
        await charge(remainingCharge(inputTokens, summary, 1, 0));
      }),
  };
}

/** Flat price (in tokens) for non-text work, so those tools also draw from the same allowance. */
export const FLAT_CHARGE = {
  browserRun: 500,
} as const;

/** Text-to-speech: priced per character (generated audio costs more than the same amount of text). */
export const ttsTokens = (text: string): number => estimateTokens(text) * 2;

/** Speech-to-text: priced by upload size (about 1900 tokens per minute of 64 kbps audio). */
export const sttTokens = (bytes: number): number => Math.max(100, Math.ceil(bytes / 250));
