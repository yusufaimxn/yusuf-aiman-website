"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Moon, Search, Sun, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { HUB_URL, navItems } from "@/data/portfolio";
import { HeaderSearch, type SearchIndex } from "@/components/layout/HeaderSearch";

// Same layout as the hub's header: brand on the left, search in the true centre, actions on the right.
// The pages sit underneath in the hub's tab bar (pills, active one inverted), which scrolls sideways on phones.
export function SiteHeader({ searchIndex }: { searchIndex: SearchIndex }) {
  const pathname = usePathname();
  // null until mounted: the inline script in layout.tsx sets the real theme before paint.
  const [theme, setTheme] = useState<"light" | "dark" | null>(null);
  const [searchOpen, setSearchOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const tabsRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");
  }, []);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    setTheme(next);
    document.documentElement.dataset.theme = next;
    try { localStorage.setItem("yusuf-theme", next); } catch {}
  };

  // Phones: the search field hides behind a button; it opens as a row under the bar.
  useEffect(() => {
    if (!searchOpen) return;
    inputRef.current?.focus();
    const onDown = (event: PointerEvent) => { if (!headerRef.current?.contains(event.target as Node)) setSearchOpen(false); };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [searchOpen]);

  // Sticky bars under the header (the Work catalogue's tab bar) sit at --site-header-h.
  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;
    const update = () => document.documentElement.style.setProperty("--site-header-h", `${Math.round(header.getBoundingClientRect().height)}px`);
    update();
    const observer = new ResizeObserver(update);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  // Small screens, as on the hub: the header hides while scrolling down and returns on the way up.
  // It stays while the search is open or being typed in.
  useEffect(() => {
    const root = document.documentElement;
    const narrow = window.matchMedia("(max-width: 900px)");
    let lastY = window.scrollY;
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const delta = y - lastY;
      // Only typing in the search keeps it: a tab link keeps focus after a tap, and that must not pin the header.
      const typing = document.activeElement instanceof HTMLInputElement && Boolean(headerRef.current?.contains(document.activeElement));
      const busy = searchOpen || typing;
      if (!narrow.matches || y < 60 || busy || delta < -6) delete root.dataset.header;
      else if (delta > 6 && y > 140) root.dataset.header = "hidden";
      if (Math.abs(delta) > 6 || y < 60) lastY = y;
    };
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    narrow.addEventListener("change", update);
    return () => {
      window.removeEventListener("scroll", onScroll);
      narrow.removeEventListener("change", update);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, [searchOpen]);
  useEffect(() => () => { delete document.documentElement.dataset.header; }, []);

  useEffect(() => { setSearchOpen(false); }, [pathname]);

  // Keep the active tab in view when the tab bar scrolls sideways.
  useEffect(() => {
    const bar = tabsRef.current?.querySelector<HTMLElement>(".hub-tabs");
    const active = bar?.querySelector<HTMLElement>("a.active");
    if (bar && active) bar.scrollLeft = active.offsetLeft - (bar.clientWidth - active.offsetWidth) / 2;
  }, [pathname]);

  return (
    <header className={`site-header hub-header ${searchOpen ? "search-open" : ""}`} ref={headerRef}>
      <div className="hub-header-inner">
        <Link className="brand" href="/" aria-label="Yusuf Aiman home">
          <Image src="/logo.png" alt="" width={36} height={36} priority />
          <span className="brand-name"><strong>yusufaimxn</strong><small>Full-Stack Developer</small></span>
        </Link>

        <HeaderSearch searchIndex={searchIndex} inputRef={inputRef} />

        <div className="header-actions">
          <button className="header-search-toggle" type="button" onClick={() => setSearchOpen((open) => !open)} aria-label={searchOpen ? "Close search" : "Search"} aria-expanded={searchOpen}>
            {searchOpen ? <X size={17} strokeWidth={1.8} /> : <Search size={17} strokeWidth={1.8} />}
          </button>
          <a className="header-hub" href={HUB_URL} target="_blank" rel="noreferrer" title="Yusuf Aiman Hub: resources, courses, apps and services">
            <span>Hub</span>
            <ArrowUpRight size={13} strokeWidth={2} aria-hidden="true" />
            <span className="sr-only">(opens the Yusuf Aiman Hub in a new tab)</span>
          </a>
          <button className="theme-toggle" type="button" onClick={toggleTheme} aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"} title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}>
            {theme === "dark" ? <Moon size={17} strokeWidth={1.8} /> : <Sun size={17} strokeWidth={1.8} />}
          </button>
        </div>
      </div>

      <nav className="hub-tabs-bar" aria-label="Primary navigation" ref={tabsRef}>
        <div className="hub-tabs">
          {navItems.map((item) => {
            const active = item.href === "/" ? pathname === "/" : (item.match ?? [item.href]).some((path) => pathname === path || pathname.startsWith(`${path}/`));
            return (
              <Link className={active ? "active" : ""} href={item.href} key={item.href} aria-current={active ? "page" : undefined}>
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
    </header>
  );
}
