"use client";
import { flushSync } from "react-dom";
import { useEffect, useRef, useState } from "react";
import { dialogue, transmission } from "@/data/transmission";

const seenKey = "grand-line.transmission.v1";
const reduce = "(prefers-reduced-motion: reduce)";
function storage(kind: "localStorage" | "sessionStorage", key: string, value?: string) {
  try {
    if (value !== undefined) window[kind].setItem(key, value);
    return window[kind].getItem(key);
  } catch { return null; }
}

export function Transmission() {
  const [active, setActive] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const replay = useRef<HTMLButtonElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const visual = failed ? {mode:"procedural" as const} : transmission.visual;

  useEffect(() => {
    const play = document.documentElement.hasAttribute("data-transmission");
    const frame = requestAnimationFrame(() => {
    setReady(!matchMedia(reduce).matches);
    if (play) {
      storage("sessionStorage", seenKey, "1");
      setActive(true);
    }
    });
    const preference = matchMedia(reduce);
    function change() {
      setReady(!preference.matches);
      if (preference.matches) setActive(false);
    }
    function leave() { setActive(false); document.documentElement.removeAttribute("data-transmission"); }
    preference.addEventListener("change", change);
    window.addEventListener("pagehide", leave);
    window.addEventListener("hashchange", leave);
    return () => {
      cancelAnimationFrame(frame);
      preference.removeEventListener("change", change);
      window.removeEventListener("pagehide", leave);
      window.removeEventListener("hashchange", leave);
    };
  }, []);

  useEffect(() => {
    if (!active || !dialog.current) return;
    const root = dialog.current;
    const film = video.current;
    const replayButton = replay.current;
    const settings = transmission.visual.mode === "video" ? transmission.visual : undefined;
    let disposed = false;
    let fallingBack = false;
    let stopMediaSync = () => {};
    let stopGestureWait = () => {};
    let fallbackTimer = 0;
    let context: { revert():void } | undefined;
    let timeline: gsap.core.Timeline | undefined;
    root.showModal();
    skip.current?.focus({ preventScroll: true });
    document.documentElement.removeAttribute("data-transmission");
    const overflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const finish = () => setActive(false);
    const failSafe = window.setTimeout(()=>{if (!timeline) finish()}, 3500);
    function playAudibly() {
      if (!film || disposed || fallingBack || document.hidden) return;
      film.muted = false;
      void film.play().then(() => {
        stopGestureWait();
        if (root.dataset.stage === "await-gesture") delete root.dataset.stage;
        if (timeline) armMediaTimeout();
      }).catch((err: unknown) => {
        if (disposed || document.hidden) return;
        if (err instanceof DOMException && err.name === "NotAllowedError") {
          clearTimeout(fallbackTimer);
          root.dataset.stage = "await-gesture";
          stopGestureWait();
          const unlock = (event: Event) => {
            if (event.target instanceof Node && skip.current?.contains(event.target)) return;
            playAudibly();
          };
          root.addEventListener("pointerdown", unlock);
          root.addEventListener("keydown", unlock);
          stopGestureWait = () => {
            root.removeEventListener("pointerdown", unlock);
            root.removeEventListener("keydown", unlock);
          };
          return;
        }
        mediaFailed();
      });
    }
    function visibility() {
      if (timeline?.time() || fallingBack || !film) timeline?.paused(document.hidden);
      if (document.hidden) clearTimeout(fallbackTimer);
      if (document.hidden) {
        film?.pause();
      } else {
        if (!fallingBack && film?.isConnected && !film.ended && root.dataset.stage !== "wipe") {
          playAudibly();
        }
      }
    }
    let mediaFailed = () => setFailed(true);
    function armMediaTimeout() {
      clearTimeout(fallbackTimer);
      fallbackTimer = window.setTimeout(() => mediaFailed(), 4500);
    }
    function onMediaError() { mediaFailed(); }
    film?.addEventListener("error", onMediaError);
    document.addEventListener("visibilitychange", visibility);
    void import("gsap").then(({gsap})=>{
      if (disposed) return;
      context = gsap.context(()=>{
        const text = root.querySelector(".typed")!;
        const type = (tl: gsap.core.Timeline, start: number, end: number) => {
          const interval = (end - start) / (dialogue.length - 1);
          tl.call(()=>{root.dataset.stage="dialogue"},[],start);
          Array.from(dialogue).forEach((_,i)=>tl.call(()=>{
            text.textContent=dialogue.slice(0,i+1);
          },[],start+i*interval));
          tl.call(()=>{root.dataset.stage="established"},[],end);
        };

        const exit = gsap.timeline({paused:true,onComplete:finish})
            .call(()=>{root.dataset.stage="wipe";film?.pause()})
            .fromTo(".flag",{xPercent:-105},{xPercent:0,duration:.55,ease:"power2.inOut"})
            .to(root,{clipPath:"polygon(0 0,0 0,0 100%,0 100%)",duration:.65,ease:"power2.inOut"});

        const fallback = gsap.timeline({paused:true,onComplete:()=>exit.play()})
          .fromTo(".cabin",{opacity:.3},{opacity:1,duration:.8,immediateRender:false},0)
          .to(".cabin",{scale:1.035,duration:3.7},.6)
          .call(()=>{root.dataset.stage="ring"},[],1);
        type(fallback,2,3.3);
        fallback.to({}, {duration:.75},3.3);

        mediaFailed = () => {
          if (disposed || fallingBack || root.dataset.stage === "wipe") return;
          fallingBack = true;
          stopMediaSync();
          clearTimeout(fallbackTimer);
          film?.pause();
          text.textContent="";
          delete root.dataset.stage;
          setFailed(true);
          timeline=fallback;
          fallback.paused(document.hidden);
        };

        if (!film || !settings) {
          timeline=fallback;
          fallback.paused(document.hidden);
          return;
        }

        const timed = gsap.timeline({paused:true});
        type(timed,settings.dialogueAt,settings.dialogueEnd);
        function progress() {
          if (!document.hidden && !film!.ended) armMediaTimeout();
          timed.time(Math.min(film!.currentTime,timed.duration()));
        }
        function ended() {
          clearTimeout(fallbackTimer);
          progress();
          stopMediaSync();
          exit.play();
        }
        function waiting() { if (!document.hidden) armMediaTimeout(); }
        gsap.ticker.add(sync);
        function sync() {
          if (!film!.paused && film!.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
            timed.time(Math.min(film!.currentTime,timed.duration()));
          }
        }
        film.addEventListener("timeupdate",progress);
        film.addEventListener("waiting",waiting);
        film.addEventListener("ended",ended);
        stopMediaSync = () => {
          gsap.ticker.remove(sync);
          film.removeEventListener("timeupdate",progress);
          film.removeEventListener("waiting",waiting);
          film.removeEventListener("ended",ended);
        };
        timeline=exit;
        if (film.error) { mediaFailed(); return; }
        armMediaTimeout();
      },root);
      if (!fallingBack && film && settings) {
        film.muted = false;
      }
      if (document.hidden) visibility();
      else if (film && !fallingBack) playAudibly();
    }).catch(finish);
    return ()=>{
      disposed=true; clearTimeout(failSafe); clearTimeout(fallbackTimer); stopMediaSync(); stopGestureWait(); context?.revert();
      film?.removeEventListener("error",onMediaError);
      document.removeEventListener("visibilitychange",visibility);
      film?.pause();
      document.documentElement.style.overflow=overflow;
      root.close();window.dispatchEvent(new Event("voyage:arrived"));replayButton?.focus({preventScroll:true});
    };
  },[active]);

  function replayIntro() {
    // Mount the video before the replay gesture returns so it starts audibly.
    flushSync(() => {
      setFailed(false);
      setActive(true);
    });
    if (video.current) {
      video.current.muted = false;
      void video.current.play().catch(() => {});
    }
  }

  return <>{ready && <button className="replay" ref={replay} onClick={replayIntro}>Replay Intro</button>}
    {active && <dialog className="transmission" data-visual={visual.mode} ref={dialog} aria-label="Moshi Moshi — Incoming Transmission" onCancel={e=>{e.preventDefault();setActive(false)}}>
      <div className="cabin" aria-hidden="true">
        {visual.mode==="video" && <video ref={video} playsInline preload="auto" poster={visual.poster}>{visual.webm && <source src={visual.webm} type="video/webm"/>}<source src={visual.mp4} type="video/mp4" onError={event=>event.currentTarget.parentElement?.dispatchEvent(new Event("error"))}/></video>}
        {visual.mode==="layers" && [visual.cabin,visual.sleeping,visual.awake].map((src,i)=><picture key={src}><img className={"layer layer-"+i} src={src} alt="" onError={()=>setFailed(true)}/></picture>)}
        <div className="lamplight"/>
      </div>
      <p className="film-top">Chandrabhanu Prusty</p>
      <div className="message"><p>INCOMING TRANSMISSION</p><h2 aria-label={dialogue}><span className="typed" aria-hidden="true"/><i aria-hidden="true"/></h2><small>TRANSMISSION ESTABLISHED</small></div>
      <div className="flag" style={transmission.flag?{backgroundImage:`url(${transmission.flag})`}:undefined}/>
      <div className="film-controls"><button ref={skip} autoFocus onClick={()=>setActive(false)}>Skip Intro</button></div>
    </dialog>}</>;
}

