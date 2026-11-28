import { closeSync, fstatSync, openSync, readSync } from "node:fs";
import { join } from "node:path";

export const resumeDownloadName = "Chandrabhanu-Prusty-Resume.pdf";
export const resumePath = "/documents/resume.pdf";

export function resumeHref(root = process.cwd()) {
  try {
    const file = openSync(join(root,"public",resumePath), "r");
    try {
      const { size } = fstatSync(file);
      if (size < 16) return null;
      const header = Buffer.alloc(8);
      const tail = Buffer.alloc(Math.min(1024,size));
      readSync(file,header,0,header.length,0);
      readSync(file,tail,0,tail.length,size-tail.length);
      return /^%PDF-\d\.\d$/.test(header.toString()) && /%%EOF\s*$/.test(tail.toString()) ? resumePath : null;
    } finally { closeSync(file); }
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

// The document is a local build asset shared by the cabin and recruiter view.
export const availableResume = resumeHref();
