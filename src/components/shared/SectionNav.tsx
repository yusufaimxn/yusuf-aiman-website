"use client";

import { useEffect, useState, type ReactNode } from "react";

// A sticky bar under the header with one pill per section on the page, like the Work tabs (About, Resume).
// The pill for the section in view is active; actions (e.g. a download button) sit on the right.
export function SectionNav({ sections, actions, className = "" }: { sections: { slug: string; label: string }[]; actions?: ReactNode; className?: string }) {
  const [active, setActive] = useState(sections[0]?.slug ?? "");

  useEffect(() => {
    // The active section is the last one whose top has passed a line a third of the way down the screen.
    const targets = sections.map((section) => document.getElementById(section.slug)).filter((el): el is HTMLElement => Boolean(el));
    let frame = 0;
    const update = () => {
      frame = 0;
      const line = window.innerHeight * 0.35;
      const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      const current = atEnd ? targets[targets.length - 1] : targets.filter((el) => el.getBoundingClientRect().top <= line).pop();
      setActive((current ?? targets[0])?.id ?? "");
    };
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [sections]);

  // Keep the active pill in view when the bar scrolls sideways.
  useEffect(() => {
    const bar = document.querySelector<HTMLElement>(".section-nav .sf-tabs");
    const pill = bar?.querySelector<HTMLElement>("button.active");
    if (bar && pill) bar.scrollTo({ left: pill.offsetLeft - (bar.clientWidth - pill.offsetWidth) / 2, behavior: "smooth" });
  }, [active]);

  const go = (slug: string) => {
    setActive(slug);
    document.getElementById(slug)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return <nav className={`sf-bar section-nav ${className}`} aria-label="On this page"><div className="container sf-bar-inner">
    <div className="sf-tabs">{sections.map((section) => <button key={section.slug} type="button" className={active === section.slug ? "active" : ""} aria-current={active === section.slug ? "true" : undefined} onClick={() => go(section.slug)}>{section.label}</button>)}</div>
    {actions && <div className="section-nav-actions">{actions}</div>}
  </div></nav>;
}
