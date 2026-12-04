"use client";

import { Download } from "lucide-react";

// Downloads the uploaded PDF when the resume has one; otherwise opens the print dialog,
// where the page prints as a clean A4 resume (see the print styles in globals.css) and can be saved as PDF.
export function ResumePdfButton({ pdfUrl, fileName, label = "Download PDF", className = "button button-primary" }: { pdfUrl?: string; fileName: string; label?: string; className?: string }) {
  if (pdfUrl) return <a className={className} href={pdfUrl} download={fileName} target="_blank" rel="noreferrer"><Download size={15} aria-hidden="true" /> {label}</a>;
  return <button className={className} type="button" onClick={() => window.print()}><Download size={15} aria-hidden="true" /> {label}</button>;
}
