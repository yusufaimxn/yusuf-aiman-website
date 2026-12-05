"use client";

import { useEffect, useState } from "react";
import type { Heading } from "@/lib/blog";

/** "On this page": the article's H2/H3s, with the one being read highlighted. */
export function ArticleToc({ headings }: { headings: Heading[] }) {
  const [active, setActive] = useState(headings[0]?.id);
  useEffect(() => {
    const els = headings.map((h) => document.getElementById(h.id)).filter(Boolean) as HTMLElement[];
    if (!els.length) return;
    const onScroll = () => {
      const line = window.innerHeight * 0.3;
      let current = els[0].id;
      for (const el of els) { if (el.getBoundingClientRect().top <= line) current = el.id; else break; }
      setActive(current);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [headings]);

  return (
    <nav className="blog-toc" aria-label="On this page">
      <p className="blog-toc-title">On this page</p>
      <ol>
        {headings.map((h) => (
          <li key={h.id} className={`is-h${h.level}${active === h.id ? " is-active" : ""}`}>
            <a href={`#${h.id}`} aria-current={active === h.id ? "location" : undefined}>{h.text}</a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
