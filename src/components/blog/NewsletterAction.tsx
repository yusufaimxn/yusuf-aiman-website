"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check, MailX } from "lucide-react";
import { N, type NewsletterLang } from "@/lib/newsletter";

type Phase = "ready" | "working" | "done" | "failed";

// The pages behind the links in newsletter emails. Confirming runs in the browser after the page opens (not on a
// plain GET), so link scanners in mail apps cannot confirm by themselves; unsubscribing needs a click.
export function NewsletterAction({ mode, token, lang }: { mode: "confirm" | "unsubscribe"; token: string; lang: NewsletterLang }) {
  const t = N[lang];
  const [phase, setPhase] = useState<Phase>(mode === "confirm" ? "working" : "ready");
  const started = useRef(false);

  async function run() {
    setPhase("working");
    try {
      const response = await fetch("/api/newsletter", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: mode, token }) });
      const result = await response.json().catch(() => ({ ok: false }));
      setPhase(result.ok ? "done" : "failed");
    } catch {
      setPhase("failed");
    }
  }

  useEffect(() => {
    if (mode !== "confirm" || started.current) return;
    started.current = true;
    if (!token) { setPhase("failed"); return; }
    void run();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const title = mode === "confirm"
    ? { ready: t.confirmingTitle, working: t.confirmingTitle, done: t.confirmedTitle, failed: t.confirmFailedTitle }[phase]
    : { ready: t.unsubTitle, working: t.unsubTitle, done: t.unsubDoneTitle, failed: t.confirmFailedTitle }[phase];
  const text = mode === "confirm"
    ? { ready: "", working: "", done: t.confirmedText, failed: t.confirmFailedText }[phase]
    : { ready: t.unsubText, working: t.unsubText, done: t.unsubDoneText, failed: t.confirmFailedText }[phase];

  return (
    <div className="newsletter-page-card" aria-live="polite">
      <span className={`newsletter-page-icon is-${phase}`} aria-hidden="true">{mode === "unsubscribe" && phase !== "done" ? <MailX size={22} /> : <Check size={22} />}</span>
      <h1>{title}</h1>
      {text && <p>{text}</p>}
      <div className="newsletter-page-actions">
        {mode === "unsubscribe" && phase !== "done" && phase !== "failed" && (
          <button type="button" className="button button-primary" disabled={phase === "working" || !token} onClick={run}>{t.unsubButton}</button>
        )}
        <Link className="button button-secondary" href={lang === "ms" ? "/ms/blog" : "/blog"}>{t.backToBlog}</Link>
      </div>
    </div>
  );
}
