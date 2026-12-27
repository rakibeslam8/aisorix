// Coupon helpers shared by the checkout, validate-coupon and payment-webhook functions.

/**
 * Escape % _ and \ so a user-supplied coupon code is matched literally by ILIKE.
 * Without this, a code such as "%%" matched any coupon, so visitors could apply a coupon
 * without knowing its code (and "A%" matched every code starting with A).
 */
export function escapeLike(value: string): string {
  return value.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

// deno-lint-ignore no-explicit-any
type Admin = any;

/**
 * Count one redemption for a coupon after a payment succeeded. redeemed_count was never
 * incremented, so max_redemptions was never reached and "limited" coupons were unlimited.
 *
 * Optimistic compare-and-swap (no database function needed): update only if the count is still
 * what we read, retry a few times when two payments land together. Never throws; a failed
 * increment must not fail an already-completed payment.
 */
export async function redeemCoupon(admin: Admin, code: unknown): Promise<boolean> {
  const clean = typeof code === "string" ? code.trim() : "";
  if (clean.length < 2) return false;
  try {
    for (let attempt = 0; attempt < 4; attempt++) {
      const { data: row, error } = await admin
        .from("coupons")
        .select("id, redeemed_count")
        .ilike("code", escapeLike(clean))
        .maybeSingle();
      if (error || !row) return false;
      const current = Number(row.redeemed_count ?? 0);
      const { data: updated, error: updErr } = await admin
        .from("coupons")
        .update({ redeemed_count: current + 1 })
        .eq("id", row.id)
        .eq("redeemed_count", current)
        .select("id");
      if (updErr) return false;
      if (Array.isArray(updated) && updated.length > 0) return true;
    }
  } catch (err) {
    console.error("redeemCoupon failed", err);
  }
  return false;
}
