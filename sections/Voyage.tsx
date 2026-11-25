import Link from "next/link";
import { ArrowDown, Radio, Compass } from "lucide-react";
import { Navigation } from "@/components/Navigation";
import { SeaPlate } from "@/components/SeaPlate";
import { Archive } from "@/components/Archive";
import { Featured } from "@/components/Featured";
import { Arsenal,Bounties,Education,Profiles,Roles } from "@/components/Records";
import { chapters } from "@/data/chapters";
import { profile } from "@/data/profile";
import { journey } from "@/data/journey";
import { archive,catalog } from "@/data/catalog";
function Chapter({n,children}:{n:number;children:React.ReactNode}){
 const [id,title,label]=chapters[n];
 return <section id={id} aria-labelledby={id+"-title"} className="chapter"><div className="wrap"><small>CHAPTER {String(n).padStart(2,"0")} / {label.toUpperCase()}</small><h2 id={id+"-title"}>{title}</h2>{children}</div></section>;
}
export function Voyage(){return <><a className="skip" href="#main">Skip to content</a><Navigation/><main id="main">
 <section id="signal" aria-label="00 Moshi Moshi" className="signal"><Radio size={17} aria-hidden="true"/> 00 / Moshi Moshi <span>Transmission from {profile.city}</span></section>
 <section id="home" className="hero wrap"><div><small>CHAPTER 01 / ROMANCE DAWN</small><h1>The Grand <em>Line.</em></h1><blockquote>“Every great journey begins with a dream.”</blockquote><p className="intro">I’m {profile.name}, a Computer Engineering student at VESIT and GDG on Campus Organizer.</p><div className="actions"><a className="button" href="#about">Begin the Voyage <ArrowDown size={16} aria-hidden="true"/></a><Link href="/recruiter">Recruiter Mode</Link></div><small className="status">Résumé forthcoming</small></div><figure data-scene="ship-deck"><SeaPlate/><figcaption>Fig. 01 <i>Departure at sunrise</i></figcaption></figure></section>
 <Chapter n={2}><div className="spread"><aside className="poster"><small>WANTED</small><Compass size={82} aria-hidden="true"/><em>Portrait forthcoming</em><strong>{profile.name}</strong></aside><article><h3>Captain’s Log</h3><p>My voyage began in {profile.birth.place}. Today I study Computer Engineering at VESIT and help lead GDG on Campus.</p><Roles/><Profiles/></article></div></Chapter>
 <Chapter n={3}><div className="spread" data-scene="journey-ocean"><div><h3>Ports of call</h3><p>{profile.birth.date} · Born in {profile.birth.place}</p><Education/></div><ol className="route">{journey.map(stop=><li key={stop.id}><time>{stop.date.value}</time><strong>{stop.title}</strong></li>)}<li><em>Next port · To be charted</em></li></ol></div></Chapter>
 <Chapter n={4}><Arsenal/><div className="haki">{["Observation · Problem-solving and analysis","Armament · Engineering fundamentals","Conqueror’s · Leadership and collaboration"].map(h=><p key={h}>{h}</p>)}</div></Chapter>
 <Chapter n={5}><Featured items={catalog}/></Chapter><Chapter n={6}><Bounties/></Chapter>
 <Chapter n={7}><Archive items={archive.map(({name,html_url,language})=>({name,html_url,language}))}/></Chapter>
 <Chapter n={8}><div className="station" data-scene="communication"><Radio aria-hidden="true"/><p>Reach me in {profile.city}, or send a message through my professional profiles.</p></div><a href={profile.linkedin}>LinkedIn</a> · <a href={profile.github}>GitHub</a></Chapter>
 <Chapter n={9}><div data-scene="night-ocean"><p className="verse">The world is vast.<br/>The possibilities are endless.<br/>And my voyage has only just begun.</p><strong>TO BE CONTINUED...</strong></div></Chapter></main></>}
