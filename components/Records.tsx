import {education} from "@/data/education";
import {experience} from "@/data/experience";
import {achievements} from "@/data/achievements";
import {arsenal} from "@/data/catalog";
import {profile} from "@/data/profile";
import {Cherry} from "lucide-react";
export function Education(){return <ul className="ledger">{education.filter(e=>e.public).map(e=><li key={e.id}><strong>{e.institution}</strong><span>{e.title} {e.score && " · "+e.score} {e.milestone?.value}</span></li>)}</ul>}
export function Roles(){return <ul className="ledger">{experience.filter(e=>e.public).map(e=><li key={e.id}><strong>{e.title}</strong><span>{e.organization} · {e.milestone?.value}</span></li>)}</ul>}
export function Bounties(){return <ul className="ledger">{achievements.filter(e=>e.public).map(e=><li key={e.id}><strong>{e.title}</strong><span>{e.result ?? "Participation"} · {e.milestone?.value}</span></li>)}</ul>}
export function Arsenal(){return <ul className="ledger">{arsenal.map(s=><li key={s.title}><strong><Cherry size={18} aria-hidden="true"/> {s.title}</strong><span>{s.technology} · <a href={s.url}>{s.evidence}</a></span></li>)}</ul>}
export function Profiles(){return <p className="actions"><a href={profile.github}>Explore GitHub</a><a href={profile.linkedin}>Connect on LinkedIn</a></p>}
