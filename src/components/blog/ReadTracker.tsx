"use client";

import { useEffect, useRef } from "react";
import { trackEvent } from "@/components/analytics/Tracker";

// Records article_read once per page view: the reader reached the end of the text and has been on the page for
// at least 10 seconds (so a quick scroll to the bottom does not count). The admin shows it as the read rate.
const MIN_SECONDS = 10;

export function ReadTracker({ slug, title }: { slug: string; title: string }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const end = ref.current;
    if (!end || typeof IntersectionObserver === "undefined") return;
    const opened = Date.now();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let sent = false;
    const send = () => {
      if (sent) return;
      sent = true;
      trackEvent({ event: "article_read", itemType: "page", slug, title });
    };
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return;
      observer.disconnect();
      timer = setTimeout(send, Math.max(0, MIN_SECONDS * 1000 - (Date.now() - opened)));
    });
    observer.observe(end);
    return () => { observer.disconnect(); clearTimeout(timer); };
  }, [slug, title]);

  return <span ref={ref} className="blog-read-end" aria-hidden="true" />;
}
