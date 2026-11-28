import type { CSSProperties } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { crew, type CrewMember } from "@/data/crew";
import { profile, professionalIdentity } from "@/data/profile";
import silhouette from "@/data/crew-silhouettes.json";
import { AwakeningLayers } from "./AwakeningLayers";
import { CrewController } from "./CrewController";
import { SceneEntrance } from "./SceneEntrance";
import "@/app/romance-dawn.css";

const environment = "/environments/romance-dawn";

function CrewLayer({ member }: { member: CrewMember }) {
  const { normal, wide, portrait } = member;
  const style = {
    "--x": wide[0], "--y": wide[1], "--height": wide[2],
    "--px": portrait[0], "--py": portrait[1], "--ph": portrait[2],
    "--foot-x": `${-normal.footX}%`, "--foot-y": `${-normal.footY}%`,
    "--ratio": normal.width / normal.height, zIndex: member.depth,
    "--art": `url("${normal.src}")`,
    "--energy": member.color,
  } as CSSProperties;
  return <li className="crew-member" style={style} data-crew={member.id} data-state="normal">
    <span className="crew-shadow" /><span className="crew-reflection" aria-hidden="true" /><span className="crew-figure"><AwakeningLayers member={member}/>
      <button type="button" className="crew-control" aria-label={`${member.name}, ${member.role}, ${member.ability}`} aria-pressed="false" disabled>
        <svg viewBox={`0 0 ${silhouette[member.id].width} 100`} preserveAspectRatio="none" aria-hidden="true"><path d={silhouette[member.id].path}/></svg>
      </button></span>
    <span className="sr-only">{member.name}, {member.role}</span>
  </li>;
}

export function RomanceDawn() {
  return <section id="home" className="romance-dawn" aria-labelledby="voyage-title" data-scene="ship-deck">
    <SceneEntrance />
    <div className="dawn-sea" aria-hidden="true"><canvas className="sea-paint" /><span className="dawn-haze" /></div>
    <div className="ship-space">
      <div className="deck-world" aria-hidden="true"><div className="mast-plane"><span className="deck-flag"><canvas className="flag-cloth" /></span></div></div>
      <ul className="crew-stage" aria-label="The Straw Hat crew aboard the Thousand Sunny">
        {crew.map(member => <CrewLayer key={member.id} member={member} />)}
      </ul>
    </div>
    <div className="dawn-heading">
      <small>Chapter 01 <span aria-hidden="true">/</span> Romance Dawn</small>
      <h1 id="voyage-title">The Grand Line</h1>
      <blockquote>Every great journey begins with a dream.</blockquote>
      <CrewController />
    </div>
    <div className="dawn-footer">
      <div><strong>{profile.name}</strong><p>{professionalIdentity}</p></div>
      <div className="dawn-actions"><a className="voyage-link" href="#about">Begin the Voyage <ArrowDown size={17} aria-hidden="true" /></a>
      <div className="dawn-links"><a href={profile.github}>GitHub <ArrowUpRight /></a><a href={profile.linkedin}>LinkedIn <ArrowUpRight /></a></div></div>
    </div>
  </section>;
}

export const deckPreload = `${environment}/sunny-deck-layer.webp`;
