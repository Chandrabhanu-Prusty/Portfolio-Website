"use client";
import Link from "next/link";
import { Compass } from "lucide-react";
import { useEffect,useState } from "react";
import { chapters } from "@/data/chapters";
export function Navigation(){
 const [active,setActive]=useState("home");
 useEffect(()=>{
  const sections=chapters.map(([id])=>document.getElementById(id));
  function update(){setActive(sections.filter(el=>el && el.getBoundingClientRect().top<innerHeight*.42).at(-1)?.id ?? "signal")}
  update();window.addEventListener("scroll",update,{passive:true});
  return ()=>window.removeEventListener("scroll",update);
 },[]);
 function links(all:boolean){return chapters.filter(([id])=>all || !["signal","archive","epilogue"].includes(id)).map(([id,,label])=><a key={id} href={"#"+id} aria-current={active===id?"location":undefined} onClick={e=>e.currentTarget.closest("details")?.removeAttribute("open")}>{label}</a>)}
 return <><header className="mast"><a className="brand" href="#home"><Compass aria-hidden="true"/> CP <small>/ PORTFOLIO</small></a><nav aria-label="Chapters">{links(false)}</nav><Link className="recruit" href="/recruiter">Recruiter Mode</Link><details className="pose"><summary aria-label="Log Pose chapter navigation"><Compass aria-hidden="true"/> {String(chapters.findIndex(c=>c[0]===active)).padStart(2,"0")} / 09</summary><nav aria-label="Log Pose">{links(true)}</nav></details></header></>;
}
