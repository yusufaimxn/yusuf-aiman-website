"use client";

import { useId, useState, type FormEvent } from "react";
import { ArrowRight, Check, Mail } from "lucide-react";
import { trackEvent } from "@/components/analytics/Tracker";
import { N, SUBSCRIBED_KEY, type NewsletterLang } from "@/lib/newsletter";

type State = "idle" | "sending" | "done" | "error";
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

/** Sign-up box for new guides (double opt-in: the reader confirms by email). Used at the end of articles, on /blog and in NewsletterPopup. */
export function NewsletterForm({ lang, variant = "article", title, text, onDone }: {
  lang: NewsletterLang;
  variant?: "article" | "index" | "popup";
  title?: string;
  text?: string;
  onDone?: () => void;
}) {
  const t = N[lang];
  const id = useId();
  const [email, setEmail] = useState("");
  const [state, setState] = useState<State>("idle");
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const value = email.trim();
    if (!EMAIL.test(value)) { setState("error"); setError(t.errorEmail); return; }
    const website = (new FormData(event.currentTarget).get("website") as string) || "";
    setState("sending");
    setError("");
    try {
      const response = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "subscribe", email: value, lang, source: window.location.pathname, website }),
      });
      const result = await response.json().catch(() => ({ ok: false }));
      if (result.ok) {
        setState("done");
        try { localStorage.setItem(SUBSCRIBED_KEY, "subscribed"); } catch { /* private mode */ }
        onDone?.();
        trackEvent({ event: "newsletter_signup", itemType: "page", title: lang === "ms" ? "Malay blog" : "English blog" });
        return;
      }
      setState("error");
      setError(result.error === "email" ? t.errorEmail : result.error === "busy" ? t.errorBusy : t.errorFailed);
    } catch {
      setState("error");
      setError(t.errorFailed);
    }
  }

  return (
    <section className={`blog-newsletter is-${variant}`} aria-labelledby={`${id}-title`}>
      <div className="blog-newsletter-copy">
        <span className="eyebrow">{t.eyebrow}</span>
        <h2 id={`${id}-title`}>{state === "done" ? t.doneTitle : title ?? t.title}</h2>
        <p>{state === "done" ? t.doneText : text ?? t.text}</p>
      </div>
      {state === "done" ? (
        <p className="blog-newsletter-done" role="status"><Check size={18} aria-hidden="true" /> {email.trim()}</p>
      ) : (
        <form className="blog-newsletter-form" onSubmit={submit} noValidate>
          <label className="sr-only" htmlFor={`${id}-email`}>{t.label}</label>
          <div className={`blog-newsletter-field${state === "error" ? " has-error" : ""}`}>
            <Mail size={17} aria-hidden="true" />
            <input id={`${id}-email`} type="email" name="email" autoComplete="email" inputMode="email" placeholder={t.placeholder} value={email}
              onChange={(e) => { setEmail(e.target.value); if (state === "error") setState("idle"); }}
              aria-invalid={state === "error"} aria-describedby={`${id}-note`} required maxLength={254} />
            <button className="button button-primary" type="submit" disabled={state === "sending"}>
              {state === "sending" ? t.sending : t.button} {state !== "sending" && <ArrowRight size={15} aria-hidden="true" />}
            </button>
          </div>
          {/* Honeypot: hidden from people, filled in by bots. */}
          <input className="blog-newsletter-trap" type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
          <p id={`${id}-note`} className={state === "error" ? "blog-newsletter-error" : "blog-newsletter-fine"} role={state === "error" ? "alert" : undefined}>
            {state === "error" ? error : <>{t.fine} <a href="/privacy-policy">{t.privacy}</a></>}
          </p>
        </form>
      )}
    </section>
  );
}
