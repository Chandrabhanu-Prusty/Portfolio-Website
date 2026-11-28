import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, MapPin } from "lucide-react";
import { experience } from "@/data/experience";
import { profile } from "@/data/profile";
import { availableResume } from "@/data/resume";
import artwork from "@/data/captain-art.json";
import { CaptainPoster } from "@/components/CaptainPoster";
import { CaptainLogbook } from "@/components/CaptainLogbook";
import { ResumeActions } from "@/components/ResumeActions";
import "@/app/captain.css";

const entries = ["The Captain","The Craft","The Alliances","Beyond the Horizon"];
const month = new Intl.DateTimeFormat("en",{month:"long",year:"numeric",timeZone:"UTC"});
const allianceIds=["gdg-organizer","gdg-operations","isa"];
const alliances=allianceIds.flatMap(id=>experience.filter(role=>role.id===id && role.public));

export function AboutCaptain() {
  const href = availableResume;
  return <section id="about" className="chapter captain" aria-labelledby="about-title">
    <div className="cabin-stage">
      <Image {...artwork["captain-cabin"]} alt="" sizes="100vw" className="cabin-backdrop" />
      <span className="cabin-sun" aria-hidden="true" />
      <div className="captain-heading">
        <small>CHAPTER 02 / ABOUT</small>
        <h2 id="about-title">The Captain</h2>
      </div>
      <div className="captain-layout">
        <CaptainPoster />
        <div className="captain-desk">
          <CaptainLogbook entries={entries}>
            <><div><h3>Captain’s Log</h3><p>I’m {profile.name}, a Computer Engineering student at VESIT.</p></div>
              <div><h4>From {profile.city}</h4><p>I build software and explore how AI and engineering can solve practical problems.</p></div></>
            <><div><h3>The Craft</h3><p>I learn by turning ideas into working software and testing them in practice.</p></div>
              <div><h4>From idea to project</h4><p>I explore software, AI and engineering through projects I can build and share.</p><a href="#projects">Explore my projects <ArrowUpRight size={14} aria-hidden="true"/></a></div></>
            <><div><h3>The Alliances</h3><p>I joined GDG on Campus in operations and now serve as Organizer.</p></div>
              <div><dl className="logbook-roles">{alliances.map(role=><div key={role.id}>
                <dt>{role.organization}</dt>
                <dd>{role.current ? "Organizer" : role.title}{role.milestone && <> · {month.format(new Date(role.milestone.value+"-01"))}{(role.current || role.id==="isa") && " to present"}</>}</dd>
              </div>)}</dl></div></>
            <><div><h3>Beyond the Horizon</h3><p>I want to build tools that are useful outside a demo.</p></div>
              <div><h4>What I’m exploring</h4><p>I’m learning how to take software and AI ideas from an experiment to something people can use.</p></div></>
          </CaptainLogbook>
          <details className="captain-dossier">
            <summary><Image {...artwork["captain-dossier"]} alt="" sizes="160px" /><span>Captain’s Dossier <small>{href ? "Résumé" : "Résumé forthcoming"}</small></span></summary>
            <ResumeActions href={href}/>
          </details>
        </div>
      </div>
      <footer className="captain-links">
        <span><MapPin size={16} aria-hidden="true"/> {profile.city}</span>
        <a href={profile.github} aria-label="Explore GitHub">GitHub <ArrowUpRight size={15} aria-hidden="true"/></a>
        <a href={profile.linkedin} aria-label="Connect on LinkedIn">LinkedIn <ArrowUpRight size={15} aria-hidden="true"/></a>
        <Link href="/recruiter">Recruiter Mode <ArrowUpRight size={15} aria-hidden="true"/></Link>
      </footer>
    </div>
  </section>;
}
