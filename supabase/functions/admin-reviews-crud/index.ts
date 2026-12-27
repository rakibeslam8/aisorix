import { corsHeaders, requireAdmin, canWrite, audit, jsonResponse } from "../_shared/adminAuth.ts";

// Moderation for user-submitted site reviews (public.reviews).
// New reviews arrive as status = 'pending' and only appear on the public Reviews page
// (through the reviews_public view, which shows status = 'approved') once approved here.

const STATUSES = new Set(["pending", "approved", "rejected"]);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const ctx = await requireAdmin(req);
  if (ctx instanceof Response) return ctx;
  const body = await req.json().catch(() => ({}));
  const action = body.action as string;

  if (action === "list") {
    const { data, error } = await ctx.service
      .from("reviews")
      .select("id, name, role, location, review, rating, verified, status, created_at")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) return jsonResponse({ error: error.message }, 500);
    return jsonResponse({ reviews: data ?? [] });
  }

  if (!canWrite(ctx)) return jsonResponse({ error: "Forbidden: read-only role" }, 403);

  if (action === "set_status") {
    const { id, status } = body;
    if (!id || !STATUSES.has(status)) return jsonResponse({ error: "id and a valid status are required" }, 400);
    const { data: prev } = await ctx.service.from("reviews").select("id, status, verified").eq("id", id).maybeSingle();
    if (!prev) return jsonResponse({ error: "Review not found" }, 404);
    // Approving is the moderator's confirmation, so only approved reviews carry the "verified" mark.
    const update = { status, verified: status === "approved" };
    const { data, error } = await ctx.service.from("reviews").update(update).eq("id", id).select("id, status, verified").single();
    if (error) return jsonResponse({ error: error.message }, 500);
    await audit(ctx, `review.${status}`, "reviews", id, prev, data);
    return jsonResponse({ review: data });
  }

  if (action === "delete") {
    if (!body.id) return jsonResponse({ error: "id required" }, 400);
    const { data: prev } = await ctx.service.from("reviews").select("*").eq("id", body.id).maybeSingle();
    const { error } = await ctx.service.from("reviews").delete().eq("id", body.id);
    if (error) return jsonResponse({ error: error.message }, 500);
    await audit(ctx, "review.delete", "reviews", body.id, prev, null);
    return jsonResponse({ ok: true });
  }

  return jsonResponse({ error: "Unknown action" }, 400);
});
