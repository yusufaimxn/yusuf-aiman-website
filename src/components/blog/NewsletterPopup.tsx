"use client";

import { useEffect, useState } from "react";
import { X } from "lucide-react";
import { NewsletterForm } from "@/components/blog/NewsletterForm";
import { N, SUBSCRIBED_KEY, type NewsletterLang } from "@/lib/newsletter";

const DISMISSED_KEY = "ya-newsletter-dismissed";
const SHOWN_KEY = "ya-newsletter-shown";
const QUIET_DAYS = 14;
const INDEX_DELAY_MS = 20_000;

/** True when the popup should stay away: already subscribed, closed within 14 days, or shown earlier in this visit. */
function quiet() {
  try {
    if (localStorage.getItem(SUBSCRIBED_KEY) === "subscribed" || sessionStorage.getItem(SHOWN_KEY)) return true;
    const dismissed = Number(localStorage.getItem(DISMISSED_KEY) || 0);
    return Date.now() - dismissed < QUIET_DAYS * 864e5;
  } catch {
    return true; // storage blocked: never nag
  }
}

/** The sign-up box at the end of the page is already on screen: no need for the popup too. */
function inlineFormVisible() {
  const box = document.querySelector(".blog-newsletter:not(.is-popup)");
  if (!box) return false;
  const r = box.getBoundingClientRect();
  return r.top < window.innerHeight && r.bottom > 0;
}

/**
 * A small sign-up card that slides in once: on an article when the reader is halfway through it,
 * on the blog index after 20 seconds. Closing it keeps it away for 14 days; signing up, for good.
 */
export function NewsletterPopup({ lang, trigger }: { lang: NewsletterLang; trigger: "article" | "index" }) {
  const t = N[lang];
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (quiet() || navigator.webdriver) return;
    const show = () => {
      if (inlineFormVisible() || quiet()) return false;
      try { sessionStorage.setItem(SHOWN_KEY, "1"); } catch { /* ignore */ }
      setOpen(true);
      return true;
    };
    if (trigger === "index") {
      const timer = window.setTimeout(show, INDEX_DELAY_MS);
      return () => window.clearTimeout(timer);
    }
    const body = document.querySelector(".blog-prose");
    if (!body) return;
    let frame = 0;
    const check = () => {
      frame = 0;
      const r = body.getBoundingClientRect();
      const read = (window.innerHeight - r.top) / Math.max(r.height, 1);
      if (read >= 0.5 && show()) window.removeEventListener("scroll", onScroll);
    };
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(check); };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { window.removeEventListener("scroll", onScroll); if (frame) window.cancelAnimationFrame(frame); };
  }, [trigger]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") close(); };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  });

  function close() {
    if (!done) try { localStorage.setItem(DISMISSED_KEY, String(Date.now())); } catch { /* ignore */ }
    setOpen(false);
  }

  if (!open) return null;
  return (
    <div className="newsletter-popup" role="dialog" aria-modal="false" aria-label={t.eyebrow}>
      <button className="newsletter-popup-close" type="button" onClick={close} aria-label={t.close}><X size={18} aria-hidden="true" /></button>
      <NewsletterForm lang={lang} variant="popup" title={trigger === "article" ? t.popupTitle : t.popupIndexTitle} text={t.popupText} onDone={() => setDone(true)} />
      {!done && <button className="newsletter-popup-later" type="button" onClick={close}>{t.notNow}</button>}
    </div>
  );
}
