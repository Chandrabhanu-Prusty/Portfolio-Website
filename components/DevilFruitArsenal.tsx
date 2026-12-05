"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion, useReducedMotion } from "motion/react";
import Image from "next/image";
import { ArrowDown, ArrowLeft, ArrowUpRight, Pause, Play, X } from "lucide-react";
import { devilFruits, hakiAbilities, type ArsenalState, type DevilFruit } from "@/data/devil-fruits";
import { ElementalInk } from "./ElementalInk";
import "@/app/arsenal.css";

gsap.registerPlugin(useGSAP);

function SkillEntry({ fruit }: { fruit: DevilFruit }) {
  const { skill } = fruit;
  return <><h4>{skill.title}</h4><p>{skill.description}</p><ul className="arsenal-technologies" aria-label="Repository technologies">{skill.technologies.map(tech=><li key={tech}>{tech}</li>)}</ul><p className="arsenal-project"><a href={skill.repositoryUrl} target="_blank" rel="noreferrer">{skill.projectTitle} <ArrowUpRight size={16} aria-hidden="true"/></a></p><div className="arsenal-sources"><a href={skill.evidence.source} target="_blank" rel="noreferrer">View implementation evidence <ArrowUpRight size={14} aria-hidden="true"/></a><a href={skill.corroboration} target="_blank" rel="noreferrer">Read project context <ArrowUpRight size={14} aria-hidden="true"/></a></div></>;
}

export function DevilFruitArsenal() {
  const root = useRef<HTMLElement>(null);
  const dossierTitle = useRef<HTMLHeadingElement>(null);
  const selectedRef = useRef<string|null>(null);
  const [selected, setSelected] = useState<string|null>(null);
  const [haki, setHaki] = useState<string|null>(null);
  const [paused, setPaused] = useState(false);
  const reduced = useReducedMotion();
  const [available, setAvailable] = useState(false);
  const states = useRef(new Map<string,ArsenalState>());
  const clocks = useRef(new Map<string,gsap.core.Timeline>());
  const canAnimate = useRef(false);
  const lastButton = useRef<HTMLButtonElement|null>(null);

  const { contextSafe } = useGSAP(() => {
    gsap.registerPlugin(ScrollTrigger);
    const host = root.current!;
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const nodes = Array.from(host.querySelectorAll<HTMLElement>("[data-artifact]"));
    const idle = nodes.map((node,index) => gsap.to(node.querySelector(".artifact-idle"), { y: index%2 ? -2 : -3, scale:1.006, duration:3.2+index*.19, repeat:-1, yoyo:true, ease:"sine.inOut", paused:true }));
    let entered = false;
    let visible = false;
    let localPause = host.dataset.paused === "true";
    const entrance = gsap.timeline({paused:true}).fromTo(host.querySelectorAll(".fruit-enter"),{opacity:.5,y:12},{opacity:1,y:0,duration:.7,stagger:.07,ease:"power2.out",immediateRender:false});
    const sync = () => {
      const active = visible && !document.hidden && !media.matches && !localPause;
      canAnimate.current = active;
      host.dataset.motion = active ? "running" : "suspended";
      idle.forEach(t=>active?t.resume():t.pause());
      clocks.current.forEach(t=>active?t.resume():t.pause());
      if (!active) entrance.pause();
      else if (entered) entrance.resume();
    };
    const observer = new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;sync();},{threshold:0});
    // Observe the collection rather than the whole chapter: Haki doesn't keep fruit idles alive.
    observer.observe(host.querySelector(".vault-scene")!);
    const trigger = ScrollTrigger.create({trigger:host,start:"top 85%",once:true,onEnter:()=>{entered=true;if(canAnimate.current)entrance.play();}});
    const pauseObserver = new MutationObserver(()=>{localPause=host.dataset.paused === "true";sync();});
    pauseObserver.observe(host,{attributes:true,attributeFilter:["data-paused"]});
    const hakiObserver = new IntersectionObserver(([entry])=>{
      host.dataset.hakiMotion = entry.isIntersecting && !document.hidden && !media.matches && !localPause ? "running" : "suspended";
    });
    hakiObserver.observe(host.querySelector(".haki-chapter")!);
    const syncHaki = ()=>{if(document.hidden || media.matches || localPause)host.dataset.hakiMotion="suspended";else {hakiObserver.unobserve(host.querySelector(".haki-chapter")!);hakiObserver.observe(host.querySelector(".haki-chapter")!);}};
    const onVisibility = ()=>{sync();syncHaki();};
    const pauseSync = new MutationObserver(syncHaki);pauseSync.observe(host,{attributes:true,attributeFilter:["data-paused"]});
    media.addEventListener("change",onVisibility);
    document.addEventListener("visibilitychange",onVisibility);
    return ()=>{observer.disconnect();hakiObserver.disconnect();pauseObserver.disconnect();pauseSync.disconnect();trigger.kill();media.removeEventListener("change",onVisibility);document.removeEventListener("visibilitychange",onVisibility);clocks.current.forEach(t=>t.kill());clocks.current.clear();};
  }, {scope:root});

  useEffect(()=>{const id=requestAnimationFrame(()=>setAvailable(true));return()=>cancelAnimationFrame(id);},[]);

  function awaken(id:string,state:ArsenalState) { contextSafe(() => {
    const node = root.current?.querySelector<HTMLElement>(`[data-artifact="${id}"]`);
    if(!node)return;
    clocks.current.get(id)?.kill();
    states.current.set(id,state);node.dataset.state=state;
    const art=node.querySelector(".artifact-power");
    const ink=node.querySelector(".elemental-ink");
    const active=state==="ACTIVATING"||state==="ACTIVE";
    const returning=state==="RETURNING";
    if(!canAnimate.current){gsap.set(art,{scale:active?1.07:1,y:0,scaleX:active?1.07:1,scaleY:active?1.07:1});gsap.set(ink,{opacity:returning?0:active?.9:.38,scale:1});node.dataset.state=returning?"IDLE":active?"ACTIVE":state;return;}
    const elastic=node.dataset.effect==="elastic";
    const timeline=gsap.timeline({onComplete:()=>{node.dataset.state=returning?"IDLE":active?"ACTIVE":state;states.current.set(id,node.dataset.state as ArsenalState);}});
    timeline.to(art,{scaleX:returning?1:active?(elastic?1.12:1.07):1.025,scaleY:returning?1:active?(elastic?1.025:1.07):1.025,y:returning?0:active?-4:-2,duration:returning?.3:.5,ease:elastic?"elastic.out(1,.5)":"power2.out"},0);
    timeline.fromTo(ink,{opacity:returning?undefined:.15,scale:returning?undefined:.87},{opacity:returning?0:active?.95:.42,scale:1,duration:returning?.25:.55,ease:"power2.out"},0);
    if(active)timeline.fromTo(node.querySelectorAll(".ink-particle"),{y:node.dataset.effect==="gravity"?-12:8,opacity:.25},{y:0,opacity:1,duration:.65,stagger:.035},.04);
    clocks.current.set(id,timeline);
  })(); }
  function preview(id:string,on:boolean){if(selectedRef.current===id)return;awaken(id,on?"HOVER":"RETURNING");}
  function activate(id:string,button:HTMLButtonElement){
    const previous=selectedRef.current;
    if(previous&&previous!==id)awaken(previous,"RETURNING");
    selectedRef.current=id;lastButton.current=button;setSelected(id);awaken(id,"ACTIVATING");
    requestAnimationFrame(()=>dossierTitle.current?.focus());
  }
  function close(){if(selectedRef.current)awaken(selectedRef.current,"RETURNING");selectedRef.current=null;setSelected(null);lastButton.current?.focus({preventScroll:true});}
  const fruit=devilFruits.find(f=>f.id===selected);
  return <section id="skills" className="arsenal-chapter" aria-labelledby="skills-title" ref={root} data-paused={paused} onKeyDown={event=>{if(event.key==="Escape"&&selected){event.preventDefault();close();}}}>
    <div className="vault-scene" data-selected={selected??undefined}>
      {/* Supplied cavern artwork stays uncropped on wide screens; content has its own width. */}
      <picture className="vault-environment"><source srcSet="/haki/treasure-vault.webp" type="image/webp"/><img src="/haki/treasure-vault.png" alt="" width="2752" height="1536" loading="lazy"/></picture>
      <header className="arsenal-heading"><small>CHAPTER 04 / SKILLS</small><h2 id="skills-title">The Devil Fruit Arsenal</h2><p>Every power has a purpose.</p><a href="#arsenal-index">Explore the technical index <ArrowDown size={15} aria-hidden="true"/></a></header>
      <div className="fruit-collection" aria-label="Seven Devil Fruits">
        {devilFruits.map((f,index)=><div key={f.id} className="fruit-mount" data-artifact={f.id} data-effect={f.effect} data-state="IDLE" data-mount={f.placement.mount} style={{"--fruit-x":`${f.placement.x}%`,"--fruit-y":`${f.placement.y}%`,"--accent":f.accent} as CSSProperties}>
          <div className="fruit-enter"><button type="button" className="fruit-button" disabled={!available} aria-label={f.label} aria-expanded={selected===f.id} aria-controls="fruit-dossier" onPointerEnter={e=>{if(e.pointerType!=="touch")preview(f.id,true);}} onPointerLeave={()=>preview(f.id,false)} onFocus={()=>preview(f.id,true)} onBlur={()=>preview(f.id,false)} onClick={e=>activate(f.id,e.currentTarget)}>
            <span className="artifact-idle"><span className="artifact-power"><ElementalInk effect={f.effect}/><Image unoptimized src={f.artwork} alt="" width="640" height="640" loading="lazy" draggable="false"/></span></span>
            <span className="fruit-label"><span>{String(index+1).padStart(2,"0")} / {f.name.replace(" no Mi","")}</span><strong>{f.skill.title}</strong></span>
          </button></div>
        </div>)}
      </div>
      <div className="vault-caption"><span>Select an artifact. Discover the craft.</span><button type="button" onClick={()=>setPaused(v=>!v)} aria-pressed={paused}>{paused?<Play size={14} aria-hidden="true"/>:<Pause size={14} aria-hidden="true"/>}{paused?"Resume effects":"Pause effects"}</button></div>
    </div>
    <div id="fruit-dossier" className="dossier-slot">
      {fruit?<article className="fruit-dossier" aria-labelledby="dossier-title" style={{"--accent":fruit.accent} as CSSProperties}>
        <div className="dossier-specimen"><span>DEVIL FRUIT ENCYCLOPEDIA</span><Image unoptimized src={fruit.artwork} width="640" height="640" alt={`${fruit.name}, an illustrated elemental fruit`} loading="lazy"/><span>ARTIFACT {String(devilFruits.indexOf(fruit)+1).padStart(2,"0")} / 07</span></div>
        <motion.div key={fruit.id} className="dossier-copy" initial={false} animate={{opacity:1}} transition={{duration:reduced?0:.18}}><div className="dossier-topline"><span>FIELD NOTES / SOFTWARE ENGINEERING</span><button type="button" onClick={close} aria-label="Close skill dossier"><X size={20}/></button></div><h3 id="dossier-title" ref={dossierTitle} tabIndex={-1}>{fruit.name}</h3><SkillEntry fruit={fruit}/><p className="evidence-note">Technologies verified in public repository files. Individual contribution and proficiency are not implied.</p><button className="return-collection" type="button" onClick={close}><ArrowLeft size={16} aria-hidden="true"/>Return to the collection</button></motion.div>
      </article>:<div className="dossier-invitation"><span>Seven artifacts. Seven disciplines.</span><p>Open a fruit to read its technical field notes and inspect the work behind it.</p></div>}
    </div>
    <section className="haki-chapter" aria-labelledby="haki-title"><div className="arsenal-inner"><div className="haki-heading"><h3 id="haki-title">Mastery of Haki</h3><p>The judgment behind the implementation.</p></div><noscript><div className="haki-fallback">{hakiAbilities.map(h=><article key={h.id}><h4>{h.name}</h4><p>{h.description}</p><p>{h.evidence}</p><a href={h.href}>{h.evidenceLabel}</a></article>)}</div></noscript><div className="haki-abilities">{hakiAbilities.map((h,index)=><div className="haki-ability" key={h.id} data-haki={h.id} data-active={haki===h.id} style={{"--accent":h.accent} as CSSProperties}><button type="button" aria-expanded={haki===h.id} aria-controls={`haki-${h.id}-notes`} onClick={()=>setHaki(haki===h.id?null:h.id)}><span className="haki-sigil"><Image unoptimized src={h.artwork} alt="" width="640" height="640" loading="lazy"/><ElementalInk effect={h.effect}/><span aria-hidden="true">{["知","武","王"][index]}</span></span><strong>{h.name}</strong><span>{h.meaning}</span></button><div id={`haki-${h.id}-notes`} className="haki-notes" hidden={haki!==h.id}><p>{h.description}</p><p>{h.evidence}</p><a href={h.href} target="_blank" rel="noreferrer">{h.evidenceLabel} <ArrowUpRight size={14} aria-hidden="true"/></a><small>{h.status}</small></div></div>)}</div></div></section>
    <div id="arsenal-index" className="arsenal-index arsenal-inner"><details><summary>Browse the technical index <span>07 disciplines / repository evidence</span></summary><p className="evidence-note">The fruit and Haki associations are creative metaphors for this portfolio, not canonical software associations. Repository evidence describes technology use, not an individual proficiency rating.</p><div className="index-entries">{devilFruits.map(f=><article key={f.id}><h3>{f.name}</h3><SkillEntry fruit={f}/></article>)}</div></details></div>
  </section>;
}




