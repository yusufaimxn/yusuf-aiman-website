import type { ReactNode } from "react";

// The one card used across the site. Monochrome and typographic: a mono index and label on top,
// the title and text (plus anything extra, such as chips or a list), then an optional ruled footer. No icons.
export function MonoCard({ index, indexLabel, label, title, text, children, footer, compact = false, className = "" }: {
  index?: number;
  /** Replaces the 01, 02… index, e.g. a period such as "2024 — 2026". */
  indexLabel?: ReactNode;
  label?: ReactNode;
  title: ReactNode;
  text?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  compact?: boolean;
  className?: string;
}) {
  return (
    <article className={`mono-card${compact ? " mono-card-compact" : ""}${className ? ` ${className}` : ""}`}>
      <div className="mono-card-head">
        <span className="mono-card-index">{indexLabel ?? String((index ?? 0) + 1).padStart(2, "0")}</span>
        {label && <span className="mono-card-label">{label}</span>}
      </div>
      <div className="mono-card-body">
        <h3>{title}</h3>
        {text && <p>{text}</p>}
        {children}
      </div>
      {footer && <div className="mono-card-foot">{footer}</div>}
    </article>
  );
}
