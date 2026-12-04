"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, ArrowUpRight, Search, Wrench, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { FormEvent, ReactNode } from "react";
import { searchPages } from "@/data/portfolio";

export type SearchIndex = {
  projects: { slug: string; name: string; category: string; coverImage?: string }[];
  skills: { name: string; primaryCategory: string }[];
};

const matches = (text: string, query: string) => text.toLowerCase().includes(query);

function SuggestGroup({ label, count, children }: { label: string; count: number; children: ReactNode }) {
  if (!count) return null;
  return (
    <div className="suggest-group">
      <div className="suggest-label"><span>{label}</span><small>{count}</small></div>
      {children}
    </div>
  );
}

// The hub's header search: an inline field in the middle of the bar, with grouped suggestions as you type.
export function HeaderSearch({ searchIndex, inputRef }: { searchIndex: SearchIndex; inputRef: React.RefObject<HTMLInputElement | null> }) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);
  const formRef = useRef<HTMLFormElement | null>(null);

  // "/" focuses the field, as on the hub. ⌘K / Ctrl K still works for people used to it.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const tag = document.activeElement?.tagName ?? "";
      const typing = /INPUT|TEXTAREA|SELECT/.test(tag);
      if ((event.key === "/" && !typing && !event.metaKey && !event.ctrlKey) || ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k")) {
        event.preventDefault();
        inputRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [inputRef]);

  const q = query.trim().toLowerCase();
  const results = useMemo(() => {
    if (!q) return { pages: [], projects: [], skills: [], total: 0 };
    const pages = searchPages.filter((item) => matches(item.label, q));
    const projects = searchIndex.projects.filter((project) => matches(`${project.name} ${project.category}`, q));
    const skills = searchIndex.skills.filter((skill) => matches(`${skill.name} ${skill.primaryCategory}`, q));
    return { pages, projects, skills, total: pages.length + projects.length + skills.length };
  }, [q, searchIndex]);

  const close = () => {
    setFocused(false);
    inputRef.current?.blur();
  };
  const go = () => {
    setQuery("");
    close();
  };

  // Enter opens the best match: a page, then a project, then the skills page.
  const submit = (event: FormEvent) => {
    event.preventDefault();
    const first = results.pages[0]?.href ?? (results.projects[0] ? `/projects/${results.projects[0].slug}` : results.skills.length ? "/skills" : null);
    if (!first) return;
    go();
    router.push(first);
  };

  return (
    <form ref={formRef} className={`header-search ${focused ? "is-focused" : ""}`} role="search" onSubmit={submit}>
      <Search className="header-search-icon" size={17} strokeWidth={1.8} aria-hidden="true" />
      <input
        ref={inputRef}
        type="search"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={(event) => { if (!formRef.current?.contains(event.relatedTarget as Node)) setFocused(false); }}
        onKeyDown={(event) => { if (event.key === "Escape") close(); }}
        placeholder="Search projects, skills, pages…"
        aria-label="Search the portfolio"
        autoComplete="off"
      />
      {query ? (
        <button className="search-clear" type="button" onMouseDown={(event) => event.preventDefault()} onClick={() => { setQuery(""); inputRef.current?.focus(); }} aria-label="Clear search">
          <X size={13} strokeWidth={2} />
        </button>
      ) : <kbd aria-hidden="true">/</kbd>}

      {focused && q && (
        <div className="search-suggest" role="listbox" aria-label="Search suggestions" onMouseDown={(event) => event.preventDefault()}>
          {results.total ? (
            <>
              <SuggestGroup label="Pages" count={results.pages.length}>
                {results.pages.map((item) => (
                  <Link className="suggest-item" role="option" aria-selected="false" href={item.href} key={item.href} onClick={go}>
                    <span className="suggest-thumb suggest-glyph"><ArrowUpRight size={16} /></span>
                    <span className="suggest-text"><strong>{item.label}</strong><small>Page</small></span>
                  </Link>
                ))}
              </SuggestGroup>
              <SuggestGroup label="Projects" count={results.projects.length}>
                {results.projects.slice(0, 4).map((project) => (
                  <Link className="suggest-item" role="option" aria-selected="false" href={`/projects/${project.slug}`} key={project.slug} onClick={go}>
                    <span className="suggest-thumb suggest-cover">
                      {project.coverImage ? <Image src={project.coverImage} alt="" width={76} height={56} /> : <b>{project.name.slice(0, 2).toUpperCase()}</b>}
                    </span>
                    <span className="suggest-text"><strong>{project.name}</strong><small>{project.category}</small></span>
                  </Link>
                ))}
              </SuggestGroup>
              <SuggestGroup label="Skills" count={results.skills.length}>
                {results.skills.slice(0, 4).map((skill) => (
                  <Link className="suggest-item" role="option" aria-selected="false" href="/skills" key={skill.name} onClick={go}>
                    <span className="suggest-thumb suggest-glyph"><Wrench size={16} /></span>
                    <span className="suggest-text"><strong>{skill.name}</strong><small>{skill.primaryCategory}</small></span>
                  </Link>
                ))}
              </SuggestGroup>
              {results.projects.length > 4 && (
                <Link className="suggest-all" href="/projects" onClick={go}>
                  See all projects <ArrowRight size={14} />
                </Link>
              )}
            </>
          ) : <p className="suggest-empty">Nothing matches “{query.trim()}”.</p>}
        </div>
      )}
    </form>
  );
}
