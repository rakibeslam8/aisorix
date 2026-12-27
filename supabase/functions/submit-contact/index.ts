// Public contact form -> feedback_entries (feature = 'contact'), so messages show up in
// Admin > Feedback instead of vanishing into the visitor's mail app.
// Guests can use it (verify_jwt = false), so it validates input and rate-limits per IP.
import { createClient } from "npm:@supabase/supabase-js@2";
import { validateContact, RateLimiter } from "./logic.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const limiter = new RateLimiter(5, 10 * 60_000); // 5 messages / 10 min / IP (per instance)

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (!limiter.allow(ip)) return json({ error: "Too many messages. Please try again later." }, 429);

  let body: unknown;
  try { body = await req.json(); } catch { return json({ error: "Invalid JSON" }, 400); }

  const parsed = validateContact(body);
  if (!parsed.ok) return json({ error: parsed.error }, 400);
  if (parsed.honeypot) return json({ ok: true }); // bots get a fake success

  // Attach the user id only when a valid session token was sent.
  const url = Deno.env.get("SUPABASE_URL")!;
  const service = createClient(url, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  let userId: string | null = null;
  const token = (req.headers.get("authorization") ?? "").replace(/^Bearer\s+/i, "");
  if (token) {
    const { data } = await service.auth.getUser(token);
    userId = data?.user?.id ?? null;
  }

  const { name, email, subject, message } = parsed.value;
  const { error } = await service.from("feedback_entries").insert({
    user_id: userId,
    feature: "contact",
    comment: message,
    metadata: { name, email, subject, source: "contact_form" },
  });
  if (error) {
    console.error("submit-contact insert failed", error.message);
    return json({ error: "Could not send your message. Please email support@aisorix.com." }, 500);
  }
  return json({ ok: true });
});
