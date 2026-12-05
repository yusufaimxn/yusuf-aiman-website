// Receives visitor events from the portfolio (see components/analytics/Tracker.tsx) and stores them in
// Supabase site_events with the publishable key, so the key never has to be in the browser.
// Nothing personal is stored: no IP and no user agent (the user agent is only read here to drop bots).
export const runtime = "nodejs";

const SUPABASE_URL = process.env.SUPABASE_URL?.replace(/\/$/, "");
const SUPABASE_KEY = process.env.SUPABASE_PUBLISHABLE_KEY;

const EVENTS = new Set(["page_view", "resume_download", "contact_submit", "outbound_click", "buy_click", "article_read", "newsletter_signup"]);
// buy_click: a product card in a blog article (resource, course, app or service on the hub).
// article_read: a reader reached the end of a blog article (components/blog/ReadTracker.tsx).
const TYPES = new Set(["project", "resume", "page", "link", "resource", "course", "app", "service"]);
const DEVICES = new Set(["mobile", "tablet", "desktop"]);
const BOT = /bot|crawl|spider|slurp|preview|lighthouse|headless|facebookexternalhit|whatsapp|vercel/i;

const text = (value: unknown, max: number) => (typeof value === "string" && value.trim() ? value.trim().slice(0, max) : null);

export async function POST(request: Request) {
  if (!SUPABASE_URL || !SUPABASE_KEY) return new Response(null, { status: 204 });
  if (BOT.test(request.headers.get("user-agent") ?? "")) return new Response(null, { status: 204 });

  let body: Record<string, unknown>;
  try {
    // sendBeacon posts text/plain, so parse the raw text.
    body = JSON.parse(await request.text());
  } catch {
    return new Response(null, { status: 400 });
  }
  const event = text(body.event, 40);
  if (!event || !EVENTS.has(event)) return new Response(null, { status: 400 });
  const itemType = text(body.itemType, 20);
  const device = text(body.device, 10);

  const row = {
    site: "portfolio",
    event,
    item_type: itemType && TYPES.has(itemType) ? itemType : null,
    item_slug: text(body.slug, 200),
    item_title: text(body.title, 200),
    path: text(body.path, 300),
    session_id: text(body.session, 64),
    referrer: text(body.referrer, 200),
    device: device && DEVICES.has(device) ? device : null,
  };
  // "<utm_medium>:<utm_campaign>" of the visit. Only sent when there is one.
  const campaign = text(body.campaign, 150);
  if (campaign) Object.assign(row, { campaign });

  try {
    await fetch(`${SUPABASE_URL}/rest/v1/site_events`, {
      method: "POST",
      headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, "Content-Type": "application/json", Prefer: "return=minimal" },
      body: JSON.stringify(row),
      cache: "no-store",
    });
  } catch {
    // Analytics must never fail a visit.
  }
  return new Response(null, { status: 204 });
}
