"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { preparePaint } from "@/animations/dawnPaint";

export function SceneEntrance() {
  const control = useRef<HTMLButtonElement>(null);
  const [available, setAvailable] = useState(false);
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const button = control.current!;
    const scene = button.closest<HTMLElement>("#home")!;
    const ship = scene.querySelector<HTMLElement>(".ship-space")!;
    const sea = scene.querySelector<HTMLElement>(".dawn-sea")!;
    const haze = scene.querySelector<HTMLElement>(".dawn-haze")!;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = matchMedia("(hover: hover) and (pointer: fine) and (min-width: 900px)");
    const listeners = new AbortController();
    const options = {signal:listeners.signal};
    const aim = {x:0,y:0};
    const camera = {x:0,y:0};
    const moved = new Event("dawn:camera");
    let visible = false;
    let running = false;
    let fallback = false;
    let stopped = false;
    let covered = document.documentElement.hasAttribute("data-transmission");
    let elapsed = 0;
    let lastPaint = -1;
    let meanFrame = 16.7;
    let constrained = false;
    let paintRequested = false;
    const size = {width:0,height:0};
    let paint: Awaited<ReturnType<typeof preparePaint>>;
    let entrance: gsap.Context | undefined;
    const lowPower = (navigator.hardwareConcurrency || 8) <= 4
      || (navigator as Navigator & {deviceMemory?: number}).deviceMemory === 2;

    function tick(_time: number, deltaMs: number) {
      const step = Math.min(deltaMs,50);
      meanFrame += (step-meanFrame)*.04;
      elapsed += step/1000;
      const settle = 1-Math.exp(-step/150);
      camera.x += (aim.x-camera.x)*settle;
      camera.y += (aim.y-camera.y)*settle;
      const angle = Math.sin(elapsed*.57)*(desktop.matches ? .22 : .075);
      const x = desktop.matches ? camera.x : 0, y = desktop.matches ? camera.y : 0;
      ship.style.transform = `translate3d(${x*5}px,${y*3+Math.sin(elapsed*.76)*1.25}px,0) rotate(${angle}deg) scale(1.008)`;
      sea.style.transform = `translate3d(${x*1.8}px,${y*.8}px,0) scale(1.009)`;
      haze.style.transform = `translate3d(${x*.65+Math.sin(elapsed*.17)*8}px,${y*.35}px,0)`;
      scene.dispatchEvent(moved);
      if (meanFrame>25) constrained=true;
      const small = lowPower || !desktop.matches || constrained;
      if (paint && elapsed-lastPaint >= (small ? .055 : .033)) {
        paint(elapsed,small,x,y,size.width,size.height);
        if (size.width && size.height && !scene.hasAttribute("data-paint")) scene.dataset.paint = "";
        const quality = small ? "light" : "full";
        if (scene.dataset.paintQuality!==quality) scene.dataset.paintQuality=quality;
        lastPaint=elapsed;
      }
    }

    function sync() {
      const enabled = !motion.matches && !fallback;
      setAvailable(enabled);
      const next = enabled && visible && !document.hidden && !covered && !stopped;
      if (next===running) return;
      running=next;
      scene.dataset.environment=next ? "running" : "resting";
      if (next) {
        if (!paintRequested) {
          paintRequested=true;
          void preparePaint(scene).then(draw=>{if(!listeners.signal.aborted)paint=draw;}).catch(()=>{});
        }
        gsap.ticker.add(tick);
      }
      else {
        gsap.ticker.remove(tick);
        ship.style.removeProperty("transform");
        sea.style.removeProperty("transform");
        haze.style.removeProperty("transform");
        delete scene.dataset.paint;
        delete scene.dataset.paintQuality;
        scene.dispatchEvent(moved);
      }
    }

    function enter() {
      covered=false;
      sync();
      if (motion.matches || stopped || !visible) return;
      entrance?.revert();
      entrance=gsap.context(()=>{
        gsap.timeline().from(".dawn-heading", {y:9,duration:.68,ease:"power2.out",clearProps:"transform"})
          .from(".dawn-footer > div",{y:6,duration:.54,ease:"power2.out",clearProps:"transform"},.1);
      },scene);
    }
    function shade(event: FocusEvent) {
      if (event.target instanceof Element && event.target.closest(".transmission")) {
        covered=true;
        entrance?.revert();
        sync();
      }
    }
    scene.addEventListener("pointermove",event=>{
      if (event.pointerType==="touch" || !desktop.matches) return;
      const box=scene.getBoundingClientRect();
      aim.x=gsap.utils.clamp(-1,1,(event.clientX-box.left)/box.width*2-1);
      aim.y=gsap.utils.clamp(-1,1,(event.clientY-box.top)/box.height*2-1);
    },options);
    scene.addEventListener("pointerleave",()=>{aim.x=aim.y=0;},options);
    button.addEventListener("click",()=>{stopped=!stopped;setPaused(stopped);if(stopped)entrance?.revert();sync();},options);
    window.addEventListener("voyage:arrived",enter,options);
    document.addEventListener("focusin",shade,options);
    document.addEventListener("visibilitychange",sync,options);
    motion.addEventListener("change",()=>{if(motion.matches)entrance?.revert();sync();},options);
    const observer = new IntersectionObserver(([entry])=>{visible=entry.intersectionRatio>=.15;sync();},{threshold:.15});
    observer.observe(scene);

    const planes = ["sunrise-ocean","sunny-deck-layer"].map(name => {
      const image = new Image();
      image.onerror = () => {
        fallback=true;
        scene.setAttribute("data-deck-fallback","");
        sync();
      };
      image.src=`/environments/romance-dawn/${name}.webp`;
      return image;
    });
    const resize = new ResizeObserver(([entry])=>{
      size.width=entry.contentRect.width;
      size.height=entry.contentRect.height;
    });
    resize.observe(sea);
    return ()=>{
      listeners.abort();
      observer.disconnect();
      resize.disconnect();
      gsap.ticker.remove(tick);
      entrance?.revert();
      planes.forEach(image=>{image.onerror=null;});
      ship.style.removeProperty("transform");
      sea.style.removeProperty("transform");
      haze.style.removeProperty("transform");
      delete scene.dataset.environment;
      delete scene.dataset.paintQuality;
      delete scene.dataset.paint;
    };
  },[]);
  return <button type="button" className="dawn-motion" ref={control} hidden={!available}>
    {paused ? "Resume scene motion" : "Pause scene motion"}
  </button>;
}
