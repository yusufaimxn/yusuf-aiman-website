"use client";

import { useEffect } from "react";

/** Reads the height an embed reports through postMessage (Instagram does; the others keep their set height). */
function reportedHeight(origin: string, data: unknown): number | null {
  let value = data;
  if (typeof value === "string") { try { value = JSON.parse(value); } catch { return null; } }
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
  if (origin.endsWith("instagram.com") && v.type === "MEASURE") return Number(v.details?.height) || null;
  return null;
}

/**
 * Makes the article's embeds (lib/blog.ts embedHtml) work: a YouTube thumbnail turns into the player when pressed,
 * and Instagram posts grow to their real height. Rendered once per article page.
 */
export function EmbedEnhancer() {
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const button = (event.target as HTMLElement).closest<HTMLButtonElement>(".blog-embed-play");
      if (!button) return;
      const frame = document.createElement("iframe");
      frame.src = button.dataset.src || "";
      frame.title = button.dataset.title || "YouTube video";
      frame.allow = "autoplay; encrypted-media; picture-in-picture; web-share; clipboard-write";
      frame.allowFullscreen = true;
      frame.referrerPolicy = "strict-origin-when-cross-origin";
      button.replaceWith(frame);
      frame.focus();
    };
    const onMessage = (event: MessageEvent) => {
      const height = reportedHeight(event.origin, event.data);
      if (!height) return;
      document.querySelectorAll<HTMLIFrameElement>(".blog-embed iframe").forEach((frame) => {
        if (frame.contentWindow === event.source) frame.style.height = `${Math.min(Math.max(height, 200), 2000)}px`;
      });
    };
    document.addEventListener("click", onClick);
    window.addEventListener("message", onMessage);
    return () => { document.removeEventListener("click", onClick); window.removeEventListener("message", onMessage); };
  }, []);
  return null;
}
