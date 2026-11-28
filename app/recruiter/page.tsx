import { ResumeActions } from "@/components/ResumeActions";
import { availableResume } from "@/data/resume";
import Link from "next/link";
import {Arsenal,Bounties,Education,Profiles,Roles} from "@/components/Records";
import {profile} from "@/data/profile";
import {catalog} from "@/data/catalog";
export const metadata={title:"Recruiter Mode · Chandrabhanu Prusty"};
export default function Recruiter(){const href=availableResume;return <main className="reading wrap"><Link href="/">Return to the voyage</Link><h1>{profile.name}</h1><p>Recruiter Mode · {profile.city}</p><ResumeActions href={href}/><h2>Education</h2><Education/><h2>Experience</h2><Roles/><h2>Technical skills</h2><Arsenal/><h2>Projects</h2><ul>{catalog.map(p=><li key={p.id}><Link href={"/projects/"+p.id}>{p.title}</Link> · {p.language}</li>)}</ul><h2>Achievements</h2><Bounties/><h2>Contact</h2><Profiles/></main>}
