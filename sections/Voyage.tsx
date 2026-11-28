import { AboutCaptain } from "./AboutCaptain";
import { Transmission } from "@/components/Transmission";
import "@/app/transmission.css";
import { preload } from "react-dom";
import { Radio } from "lucide-react";
import { Navigation } from "@/components/Navigation";
import { RomanceDawn, deckPreload } from "@/components/RomanceDawn";
import { Archive } from "@/components/Archive";
import { Featured } from "@/components/Featured";
import { Arsenal,Bounties,Education } from "@/components/Records";
import { chapters } from "@/data/chapters";
import { profile } from "@/data/profile";
import { journey } from "@/data/journey";
import { archive,catalog } from "@/data/catalog";
function Chapter({n,children}:{n:number;children:React.ReactNode}){
 const [id,title,label]=chapters[n];
 return <section id={id} aria-labelledby={id+"-title"} className="chapter"><div className="wrap"><small>CHAPTER {String(n).padStart(2,"0")} / {label.toUpperCase()}</small><h2 id={id+"-title"}>{title}</h2>{children}</div></section>;
}
export function Voyage(){preload(deckPreload,{as:"image",fetchPriority:"high"});return <><script dangerouslySetInnerHTML={{__html:`try { if (!location.hash && !matchMedia('(prefers-reduced-motion: reduce)').matches && performance.getEntriesByType('navigation')[0]?.type !== 'back_forward' && !sessionStorage.getItem('grand-line.transmission.v1')) document.documentElement.setAttribute('data-transmission',''); } catch {}`}}/><a className="skip" href="#main">Skip to content</a><Navigation/><main id="main">
 <section id="signal" aria-label="00 Moshi Moshi" className="signal"><Radio size={17} aria-hidden="true"/> 00 / Moshi Moshi <span>Transmission from {profile.city}</span><Transmission/></section>
 <RomanceDawn/>
 <AboutCaptain/>
 <Chapter n={3}><div className="spread" data-scene="journey-ocean"><div><h3>Ports of call</h3><p>{profile.birth.date} · Born in {profile.birth.place}</p><Education/></div><ol className="route">{journey.map(stop=><li key={stop.id}><time>{stop.date.value}</time><strong>{stop.title}</strong></li>)}<li><em>Next port · To be charted</em></li></ol></div></Chapter>
 <Chapter n={4}><Arsenal/><div className="haki">{["Observation · Problem-solving and analysis","Armament · Engineering fundamentals","Conqueror’s · Leadership and collaboration"].map(h=><p key={h}>{h}</p>)}</div></Chapter>
 <Chapter n={5}><Featured items={catalog}/></Chapter><Chapter n={6}><Bounties/></Chapter>
 <Chapter n={7}><Archive items={archive.map(({name,html_url,language})=>({name,html_url,language}))}/></Chapter>
 <Chapter n={8}><div className="station" data-scene="communication"><Radio aria-hidden="true"/><p>Reach me in {profile.city}, or send a message through my professional profiles.</p></div><a href={profile.linkedin}>LinkedIn</a> · <a href={profile.github}>GitHub</a></Chapter>
 <Chapter n={9}><div data-scene="night-ocean"><p className="verse">The world is vast.<br/>The possibilities are endless.<br/>And my voyage has only just begun.</p><strong>TO BE CONTINUED...</strong></div></Chapter></main></>}
