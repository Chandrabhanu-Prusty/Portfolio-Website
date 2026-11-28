"use client";

import { useEffect, useRef } from "react";
import { crew } from "@/data/crew";
import { CrewReveal } from "@/animations/CrewReveal";

const hint = "Discover the crew's hidden powers.";

export function CrewController() {
  const caption = useRef<HTMLOutputElement>(null);
  useEffect(() => {
    const label = caption.current!;
    const scene = label.closest("section")!;
    const stage = scene.querySelector<HTMLElement>(".crew-stage")!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const cache = new Map<string, Promise<void>>();
    const listeners = new AbortController();
    const options = { signal: listeners.signal };
    function announce(message = hint) { label.textContent = message; }
    const actors = crew.map(member => new CrewReveal(member,stage.querySelector(`[data-crew="${member.id}"]`)!,motion,announce));
    let active: CrewReveal | undefined;
    let mode: "hover" | "explicit" = "hover";
    function art(src: string) {
      let pending = cache.get(src);
      if (!pending) {
        const image = new Image(); image.src = src;
        pending = image.decode().catch(reason => {cache.delete(src);throw reason;});
        cache.set(src,pending);
      }
      return pending;
    }
    function clear(immediate = false) {
      active?.leave(immediate); active=undefined;announce();
      if(immediate) actors.forEach(actor=>actor.leave(true));
    }
    function select(actor: CrewReveal, direct: boolean, point = actor.center()) {
      if(active!==actor) clear();
      active=actor;mode=direct?"explicit":"hover";
      void actor.start(point,direct,art(actor.member.powered.src));
    }
    for(const actor of actors) {
      const button=actor.button; button.disabled=false;
      button.addEventListener("pointerenter",event=>{
        if(event.pointerType==="touch" || active===actor) return;
        select(actor,false,{ x:event.clientX, y:event.clientY });
      },options);
      button.addEventListener("pointermove",event=>{
        if(event.pointerType==="touch") return;
        if(active!==actor) select(actor,false,{ x:event.clientX, y:event.clientY });
        else if(mode==="hover" && button.getAttribute("aria-pressed")!=="true")
          actor.track({ x:event.clientX, y:event.clientY });
      },options);
      button.addEventListener("pointerleave",event=>{
        if(event.pointerType!=="touch" && active===actor && mode==="hover") clear();
      },options);
      button.addEventListener("click",event=>{
        if(active===actor && mode==="explicit") {clear();return;}
        if(event.detail>0 && active===actor && mode==="hover") {actor.awaken();return;}
        select(actor,true);
      },options);
      button.addEventListener("blur",()=>{if(active===actor && mode==="explicit") clear();},options);
    }
    scene.addEventListener("dawn:camera",()=>active?.cameraMoved(),options);
    document.addEventListener("keydown",e=>{if(e.key==="Escape" && active)clear();},options);
    const suspend = ()=>clear(true);
    document.addEventListener("visibilitychange",()=>{if(document.hidden)suspend();},options);
    document.addEventListener("focusin",e=>{if(e.target instanceof Element && e.target.closest("dialog"))suspend();},options);
    window.addEventListener("hashchange",suspend,options);
    window.addEventListener("pagehide",suspend,options);
    motion.addEventListener("change",suspend,options);
    const observer=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)suspend();});
    observer.observe(scene);announce();
    return ()=>{listeners.abort();observer.disconnect();suspend();actors.forEach(a=>{a.button.disabled=true;});label.textContent="";cache.clear();};
  },[]);
  return <output className="crew-caption" ref={caption} aria-live="polite" />;
}
