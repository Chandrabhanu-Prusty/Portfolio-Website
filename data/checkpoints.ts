import { education } from "./education";
import { experience } from "./experience";
import { profile } from "./profile";
import { projects } from "./projects";
import { voyagePorts, type PortId } from "./voyage-ports";
import type { MilestoneDate } from "@/types/content";

const school = (id: string) => education.find(record => record.id === id)!;
const role = (id: string) => experience.find(record => record.id === id)!;
const resume = { label: "Owner’s résumé", href: "/documents/resume.pdf", status: "owner-provided" } as const;
const bench = projects.find(project => project.id === "ben");
const secondary = school("radcliffe");
const isa = role("isa");
const organizer = role("gdg-organizer");

type Citation = { label: string; href?: string; status: "owner-provided" | "verified-public" };
type Milestone = {
  short: string; title: string; date?: MilestoneDate; intro: string; achievements: readonly string[];
  details?: string; evidence: readonly Citation[];
};

const records: Record<PortId, Milestone> = {
  birth: { short: "Birth", title: "The Beginning", date: { precision: "day", value: profile.birth.date },
    intro: `Born in ${profile.birth.place}.`, achievements: ["The beginning of my personal voyage."],
    evidence: [{ label: "Owner-provided profile", status: "owner-provided" }] },
  school: { short: "Schooling", title: "Schooling", intro: "My school years began in Hyderabad and continued in Kharghar.",
    achievements: [
      `First three junior school years at ${school("hindu-public").institution}.`,
      `Classes 1–10 at ${school("green-fingers").institution}.`,
      `CBSE Class 10 · ${school("green-fingers").score}.`,
    ], evidence: [resume] },
  secondary: { short: "Higher Secondary", title: "Higher Secondary Education", intro: "I studied integrated science in Kharghar.",
    achievements: [`Integrated Science at ${school("pace").institution}.`, `Completed Class 12 at ${secondary.institution}.`,
      `CBSE Class 12 · ${secondary.score}.`], evidence: [resume] },
  college: { short: "College", title: "College", date: school("vesit").milestone,
    intro: "Vivekanand Education Society’s Institute of Technology (VESIT).",
    achievements: ["Computer Engineering.", "9.32 cumulative CGPA across semesters 1–4, as recorded in my résumé."],
    details: "Project BEN explores mobile notification prioritization and conversational summaries.",
    evidence: [resume, ...(bench?.repositoryUrl ? [{ label: "Project BEN repository", href: bench.repositoryUrl, status: "verified-public" } as const] : [])] },
  isa: { short: "ISA", title: "ISA", date: isa.milestone, intro: `${isa.title} at ${isa.organization}.`,
    achievements: ["Contributed to the ISA website in React and a community project using Flutter and Supabase.",
      "Co-led the two-day Project JARVIS workshop."],
    details: "I also helped students build working AI-assisted prototypes in the Prompt to Product bootcamp.",
    evidence: [resume] },
  gdg: { short: "GDG", title: "GDG", date: organizer.milestone, intro: "Google Developer Groups on Campus at VESIT.",
    achievements: ["Joined the operations team in August 2025.", "Promoted to Organizer in August 2026."],
    details: "I help coordinate technical initiatives, student engagement, events, and opportunities for peer learning and project building.",
    evidence: [resume] },
};

export const checkpoints = voyagePorts.map(({ id, region, name }, index) => ({
  id, region, name, order: index + 1, dwell: 5, ...records[id],
  dateLabel: records[id].date ? checkpointDate(records[id].date!) : undefined,
}));
export type Checkpoint = (typeof checkpoints)[number];

export function checkpointDate(date: MilestoneDate) {
  return new Intl.DateTimeFormat("en-GB", {
    year: "numeric", timeZone: "UTC",
    ...(date.precision !== "year" && { month: "long" }),
    ...(date.precision === "day" && { day: "numeric" }),
  }).format(new Date(date.value));
}
