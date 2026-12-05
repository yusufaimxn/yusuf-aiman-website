"use client";

import { useEffect } from "react";

/** The root layout is English. Malay pages set <html lang="ms"> while they are open, for screen readers and translators. */
export function HtmlLang({ lang }: { lang: string }) {
  useEffect(() => {
    const root = document.documentElement;
    const previous = root.lang;
    root.lang = lang;
    return () => { root.lang = previous || "en"; };
  }, [lang]);
  return null;
}
