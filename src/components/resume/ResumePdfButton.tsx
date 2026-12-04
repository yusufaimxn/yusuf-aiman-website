import { Download } from "lucide-react";

// One tap downloads the resume as a PDF: the PDF uploaded in the Resume builder when there is one,
// otherwise the A4 PDF generated from the resume at /resume/pdf.
export function ResumePdfButton({ pdfUrl, fileName, label = "Download PDF", className = "button button-primary" }: { pdfUrl?: string; fileName: string; label?: string; className?: string }) {
  return <a className={className} href={pdfUrl || "/resume/pdf"} download={fileName} aria-label={label} data-track="resume_download" data-track-type="resume" data-track-title={fileName}>
    <Download size={15} aria-hidden="true" /> <span>{label}</span>
  </a>;
}
