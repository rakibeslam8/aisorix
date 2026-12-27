// Pure helpers for submit-contact (kept separate so they can be unit-tested without Deno).

export interface ContactInput { name: string; email: string; subject: string; message: string }
export type ContactResult =
  | { ok: true; honeypot: boolean; value: ContactInput }
  | { ok: false; error: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function clean(v: unknown, max: number): string {
  // deno-lint-ignore no-control-regex
  return typeof v === "string" ? v.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max) : "";
}

export function validateContact(raw: unknown): ContactResult {
  const o = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const value: ContactInput = {
    name: clean(o.name, 100),
    email: clean(o.email, 254),
    subject: clean(o.subject, 200),
    message: clean(o.message, 4000),
  };
  if (!value.name) return { ok: false, error: "Name is required." };
  if (!EMAIL_RE.test(value.email)) return { ok: false, error: "A valid email is required." };
  if (value.message.length < 5) return { ok: false, error: "Message is too short." };
  // Hidden "website" field: humans leave it empty.
  const honeypot = typeof o.website === "string" && o.website.trim() !== "";
  return { ok: true, honeypot, value };
}

/** Small in-memory sliding-window limiter (per function instance; best effort). */
export class RateLimiter {
  private hits = new Map<string, number[]>();
  constructor(private max: number, private windowMs: number) {}
  allow(key: string, now = Date.now()): boolean {
    const recent = (this.hits.get(key) ?? []).filter((t) => now - t < this.windowMs);
    if (recent.length >= this.max) { this.hits.set(key, recent); return false; }
    recent.push(now);
    this.hits.set(key, recent);
    if (this.hits.size > 5000) for (const [k, v] of this.hits) if (!v.some((t) => now - t < this.windowMs)) this.hits.delete(k);
    return true;
  }
}
