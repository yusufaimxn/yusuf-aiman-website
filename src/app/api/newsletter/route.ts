import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

// Newsletter: the form (components/blog/NewsletterForm) and the confirm / unsubscribe pages post here. This route
// limits requests per visitor, then passes them to the Supabase Edge Function `newsletter`, which stores the address
// and sends the confirmation email (double opt-in). Nothing is stored here.
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SUPABASE_URL = process.env.SUPABASE_URL?.replace(/\/$/, "");
const SUPABASE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY;
const ACTIONS = new Set(["subscribe", "confirm", "unsubscribe"]);

let limiter: Ratelimit | null | undefined;
function getLimiter() {
  if (limiter !== undefined) return limiter;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  limiter = url && token ? new Ratelimit({ redis: new Redis({ url, token }), limiter: Ratelimit.slidingWindow(6, "10 m"), prefix: "yusuf-portfolio:newsletter" }) : null;
  return limiter;
}

const answer = (body: Record<string, unknown>, status = 200) => Response.json(body, { status });

export async function POST(request: Request) {
  if (Number(request.headers.get("content-length") || 0) > 4000) return answer({ ok: false, error: "invalid" }, 413);
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return answer({ ok: false, error: "invalid" }, 400);
  }
  const action = typeof body.action === "string" ? body.action : "";
  if (!ACTIONS.has(action)) return answer({ ok: false, error: "invalid" }, 400);
  // Honeypot: bots fill the hidden field. Pretend it worked.
  if (action === "subscribe" && body.website) return answer({ ok: true });

  if (action === "subscribe") {
    const rate = getLimiter();
    if (rate) {
      try {
        const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || request.headers.get("x-real-ip") || "unknown";
        if (!(await rate.limit(ip)).success) return answer({ ok: false, error: "busy" }, 429);
      } catch (error) {
        console.error("Newsletter rate limiter failed.", error);
      }
    }
  }

  if (!SUPABASE_URL || !SUPABASE_KEY) return answer({ ok: false, error: "unavailable" }, 503);
  const payload = action === "subscribe"
    ? { action, email: String(body.email ?? "").slice(0, 254), lang: body.lang === "ms" ? "ms" : "en", source: typeof body.source === "string" ? body.source.slice(0, 300) : null }
    : { action, token: String(body.token ?? "").slice(0, 64) };

  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/newsletter`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    const result = await response.json().catch(() => ({ ok: false, error: "server" }));
    return answer(result, response.status);
  } catch (error) {
    console.error("Newsletter function failed.", error);
    return answer({ ok: false, error: "server" }, 502);
  }
}
