"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { gsap } from "gsap";
import { useGSAP } from "@gsap/react";

export function CaptainLogbook({entries,children}:{entries:readonly string[];children:ReactNode[]}) {
  const root=useRef<HTMLElement>(null);
  const direction=useRef(1);
  const firstRender=useRef(true);
  const [current,setCurrent]=useState(0);
  const [enhanced,setEnhanced]=useState(false);
  useEffect(()=>{
    const frame=requestAnimationFrame(()=>setEnhanced(true));
    return ()=>cancelAnimationFrame(frame);
  },[]);

  useGSAP(()=>{
    if (!enhanced) return;
    if (firstRender.current) { firstRender.current=false; return; }
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const page=root.current?.querySelector('[data-current="true"]');
    const leaf=root.current?.querySelector(".logbook-turn");
    if (!page || !leaf) return;
    gsap.timeline({defaults:{ease:"power2.out"}})
      .fromTo(leaf,{opacity:.84,rotateY:direction.current*76},{opacity:0,rotateY:0,duration:.42},0)
      .fromTo(page,{opacity:.58,x:direction.current*4},{opacity:1,x:0,duration:.3,clearProps:"opacity,transform"},.06);
  },{scope:root,dependencies:[current,enhanced],revertOnUpdate:true});

  useEffect(()=>{
    const stage=root.current?.closest<HTMLElement>(".cabin-stage");
    if (!stage) return;
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    function reset() {
      stage?.style.removeProperty("--cabin-light-x");
      stage?.style.removeProperty("--cabin-light-y");
    }
    function move(event:PointerEvent) {
      if (event.pointerType!=="mouse" || motion.matches || !stage) return;
      const bounds=stage.getBoundingClientRect();
      stage.style.setProperty("--cabin-light-x",`${((event.clientX-bounds.left)/bounds.width-.5)*14}px`);
      stage.style.setProperty("--cabin-light-y",`${((event.clientY-bounds.top)/bounds.height-.5)*8}px`);
    }
    stage.addEventListener("pointermove",move,{passive:true});
    stage.addEventListener("pointerleave",reset);
    motion.addEventListener("change",reset);
    return ()=>{
      stage.removeEventListener("pointermove",move);
      stage.removeEventListener("pointerleave",reset);
      motion.removeEventListener("change",reset);
      reset();
    };
  },[]);

  function turn(next:number) {
    direction.current = next > current ? 1 : -1;
    setCurrent(next);
  }

  return <article ref={root} className="captain-logbook" data-enhanced={enhanced} aria-label="Captain’s Log">
    <div className="logbook-spread">
      {children.map((entry,index)=><section key={entries[index]} className="logbook-entry"
        data-current={index===current} hidden={enhanced && index!==current}>{entry}</section>)}
      <span className="logbook-turn" aria-hidden="true"/>
    </div>
    <div className="logbook-controls" hidden={!enhanced}>
      <button type="button" disabled={current===0} onClick={()=>turn(current-1)} aria-label="Previous entry"><ArrowLeft size={17} aria-hidden="true"/></button>
      <label>
        <span className="sr-only">Logbook entry</span>
        <select value={current} onChange={e=>turn(Number(e.target.value))}>
          {entries.map((entry,index)=><option value={index} key={entry}>{String(index+1).padStart(2,"0")} · {entry}</option>)}
        </select>
      </label>
      <button type="button" disabled={current===entries.length-1} onClick={()=>turn(current+1)} aria-label="Next entry"><ArrowRight size={17} aria-hidden="true"/></button>
      <output aria-live="polite" className="sr-only">Entry {current+1} of {entries.length}. {entries[current]}</output>
    </div>
  </article>;
}
