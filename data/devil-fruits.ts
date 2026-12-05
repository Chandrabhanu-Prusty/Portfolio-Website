import { skillEvidence } from "./skills";
import { experience } from "./experience";

export type ArsenalState = "IDLE" | "HOVER" | "ACTIVATING" | "ACTIVE" | "RETURNING";
export type ElementalEffect = "elastic" | "fire" | "room" | "gravity" | "lightning" | "light" | "frost";
type FruitDefinition = { id:string; name:string; accent:string; effect:ElementalEffect; placement:{x:number;y:number;mount:"counter"|"plinth"} };
const definitions: FruitDefinition[] = [
  {id:"gomu-gomu",name:"Gomu Gomu no Mi",accent:"#d397f4",effect:"elastic",placement:{x:11,y:66,mount:"counter"}},
  {id:"mera-mera",name:"Mera Mera no Mi",accent:"#ff9a53",effect:"fire",placement:{x:26,y:65,mount:"counter"}},
  {id:"ope-ope",name:"Ope Ope no Mi",accent:"#8cddff",effect:"room",placement:{x:35,y:87,mount:"plinth"}},
  {id:"yami-yami",name:"Yami Yami no Mi",accent:"#b99ae8",effect:"gravity",placement:{x:50,y:91,mount:"plinth"}},
  {id:"goro-goro",name:"Goro Goro no Mi",accent:"#75d8ff",effect:"lightning",placement:{x:74,y:65,mount:"counter"}},
  {id:"pika-pika",name:"Pika Pika no Mi",accent:"#ffe295",effect:"light",placement:{x:89,y:66,mount:"counter"}},
  {id:"hie-hie",name:"Hie Hie no Mi",accent:"#bcf4ff",effect:"frost",placement:{x:65,y:87,mount:"plinth"}},
];
export const devilFruits = definitions.map((fruit,index) => ({...fruit, categoryId:skillEvidence[index].id, skill:skillEvidence[index], source:`/devil-fruits/${fruit.id}.png`, artwork:`/devil-fruits/${fruit.id}.webp`, label:`${fruit.name} — ${skillEvidence[index].title}`, initialState:"IDLE" as ArsenalState}));
export type DevilFruit = typeof devilFruits[number];
export const hakiAbilities = [
  {id:"observation",name:"Observation Haki",meaning:"See the system",description:"Problem-solving, analytical thinking and adaptability: understanding how the pieces fit before choosing an approach.",accent:"#b8eaff",effect:"room" as ElementalEffect,evidence:"SportsPulse documents schema validation, data quality checks and a staged processing pipeline.",href:skillEvidence[6].corroboration,evidenceLabel:"SportsPulse architecture",status:"Repository evidence"},
  {id:"armament",name:"Armament Haki",meaning:"Build with resolve",description:"Engineering fundamentals, debugging and implementation: making a solution hold up when the details get difficult.",accent:"#c397ef",effect:"gravity" as ElementalEffect,evidence:"The Python CI workflow installs dependencies, runs pytest and checks the application.",href:skillEvidence[4].evidence.source,evidenceLabel:"CI implementation",status:"Repository evidence"},
  {id:"conquerors",name:"Conqueror’s Haki",meaning:"Bring people together",description:"Leadership, collaboration, community building and initiative: giving a shared direction to the work ahead.",accent:"#ff7f81",effect:"lightning" as ElementalEffect,evidence:`${experience.find(e=>e.id==="gdg-organizer")!.title}. The owner-supplied résumé corroborates the community leadership record.`,href:"/documents/resume.pdf",evidenceLabel:"Owner’s résumé",status:"Owner-provided evidence"},
].map(h=>({...h,artwork:`/haki/${h.id}-haki.webp`}));
