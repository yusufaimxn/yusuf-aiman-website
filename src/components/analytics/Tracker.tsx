"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Visitor analytics for the admin dashboard. Sends page views, and clicks on links marked with data-track
// (resume downloads) or that leave the site, to /api/track. Nothing personal is sent:
//   - a random id for this tab's visit (sessionStorage);
//   - the referring domain on the first page of a visit;
//   - the utm campaign the visit arrived by, if any;
//   - mobile / tablet / desktop.
// Only the live site records anything (not localhost or previews).
// Visiting any page with ?notrack=1 turns it off in that browser (use it on your own devices); ?notrack=0 turns it back on.

type Payload = { event: string; itemType?: string; slug?: string; title?: string };

function enabled() {
  try {
    const flag = new URLSearchParams(window.location.search).get("notrack");
    if (flag === "1") localStorage.setItem("ya-notrack", "1");
    if (flag === "0") localStorage.removeItem("ya-notrack");
    if (localStorage.getItem("ya-notrack") === "1") return false;
  } catch { /* storage blocked: still track */ }
  if (!/(^|\.)yusufaiman\.me$/.test(window.location.hostname)) return false;
  return !navigator.webdriver;
}

function session() {
  try {
    let id = sessionStorage.getItem("ya-session");
    if (!id) { id = crypto.randomUUID(); sessionStorage.setItem("ya-session", id); }
    return id;
  } catch { return undefined; }
}

function referrer() {
  try {
    if (sessionStorage.getItem("ya-ref-sent")) return undefined;
    sessionStorage.setItem("ya-ref-sent", "1");
    const host = document.referrer ? new URL(document.referrer).hostname.replace(/^www\./, "") : "";
    return host && host !== window.location.hostname.replace(/^www\./, "") ? host : undefined;
  } catch { return undefined; }
}

// "<utm_medium>:<utm_campaign>" from the link this visit arrived by (e.g. a social post), kept for the tab's visit.
function campaign() {
  try {
    const params = new URLSearchParams(window.location.search);
    const name = params.get("utm_campaign");
    if (name) sessionStorage.setItem("ya-campaign", `${params.get("utm_medium") || "link"}:${name}`.slice(0, 150));
    return sessionStorage.getItem("ya-campaign") || undefined;
  } catch { return undefined; }
}

const device = () => (window.innerWidth < 640 ? "mobile" : window.innerWidth < 1024 ? "tablet" : "desktop");

export function trackEvent(payload: Payload) {
  if (typeof window === "undefined" || !enabled()) return;
  const body = JSON.stringify({
    ...payload,
    path: window.location.pathname,
    session: session(),
    referrer: payload.event === "page_view" ? referrer() : undefined,
    campaign: campaign(),
    device: device(),
  });
  // sendBeacon survives the page being left (downloads, outbound links); fetch keepalive is the fallback.
  if (!navigator.sendBeacon?.("/api/track", body)) {
    fetch("/api/track", { method: "POST", body, keepalive: true }).catch(() => {});
  }
}

export function Tracker() {
  const pathname = usePathname();

  useEffect(() => {
    trackEvent({ event: "page_view", itemType: "page" });
  }, [pathname]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!link) return;
      const marked = link.dataset.track;
      if (marked) {
        trackEvent({ event: marked, itemType: link.dataset.trackType, slug: link.dataset.trackSlug, title: link.dataset.trackTitle });
        return;
      }
      try {
        const url = new URL(link.href, window.location.href);
        if (!/^https?:$/.test(url.protocol) || url.hostname === window.location.hostname) return;
        const project = window.location.pathname.match(/^\/projects\/([^/]+)/)?.[1];
        trackEvent({ event: "outbound_click", itemType: project ? "project" : "link", slug: project ?? url.hostname, title: url.hostname.replace(/^www\./, "") + url.pathname.replace(/\/$/, "") });
      } catch { /* ignore malformed links */ }
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  return null;
}
