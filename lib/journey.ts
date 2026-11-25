import type { MilestoneDate } from "@/types/content";
export type JourneySource = { id:string; title:string; public:boolean; milestone?:MilestoneDate; evidence:{status:string} };
export type JourneyOverride = { hidden?:boolean; title?:string; milestone?:MilestoneDate; order?:number };
export function deriveJourney(records:readonly JourneySource[], overrides:Record<string,JourneyOverride> = {}) {
 return records.flatMap(record => { const override=overrides[record.id]; const date=override?.milestone ?? record.milestone;
 if (!record.public || override?.hidden || !date || !["owner-provided","verified-public"].includes(record.evidence.status)) return [];
 return [{id:record.id,title:override?.title ?? record.title,date,order:override?.order ?? 0}];
 }).sort((a,b)=>a.order-b.order || a.date.value.localeCompare(b.date.value) || a.id.localeCompare(b.id));
}
