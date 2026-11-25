"use client";
import Link from "next/link";
import {useState} from "react";
import {motion,useReducedMotion} from "motion/react";
import type {catalog} from "@/data/catalog";
export function Featured({items}:{items:typeof catalog}){
 const [index,setIndex]=useState(0), reduced=useReducedMotion(), item=items[index];
 return <><div className="spread" aria-live="polite"><aside className="plate"><small>CHARACTER STUDY</small><strong>{item.character}</strong><em>{item.environment}</em></aside><article><small>PROJECT {index+1} / {items.length}</small><h3>{item.title}</h3><p>{item.description}</p><p>Primary language · {item.language}</p><Link href={"/projects/"+item.id}>Read project notes</Link> · <a href={item.url}>Repository</a><div className="proof">Project screenshot pending</div></article></div><div className="controls">{[-1,1].map(step=><motion.button type="button" key={step} whileTap={reduced?undefined:{scale:.96}} onClick={()=>setIndex((index+step+items.length)%items.length)}>{step<0?"Previous":"Next"} project</motion.button>)}</div><noscript>{items.map(i=><p key={i.id}><a href={"/projects/"+i.id}>{i.title}</a></p>)}</noscript></>;
}
