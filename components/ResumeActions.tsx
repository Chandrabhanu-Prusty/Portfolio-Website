import { ArrowUpRight, Download } from "lucide-react";
import { resumeDownloadName } from "@/data/resume";

export function ResumeActions({href}:{href:string|null}) {
  return href ? <div className="actions resume-actions">
    <a href={href} target="_blank" rel="noopener">View Résumé <ArrowUpRight size={16} aria-hidden="true"/></a>
    <a href={href} download={resumeDownloadName}>Download Résumé <Download size={16} aria-hidden="true"/></a>
  </div> : <p>Résumé forthcoming</p>;
}

