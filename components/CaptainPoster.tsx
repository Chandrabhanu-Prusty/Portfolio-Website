"use client";

import Image from "next/image";
import { Maximize2, X } from "lucide-react";
import { useRef, useState } from "react";

import artwork from "@/data/captain-art.json";

const poster = artwork["captain-wanted"];
const portrait = artwork["captain-real"];

const posterAlt = "One Piece-inspired Wanted poster featuring Chandrabhanu Prusty";

export function CaptainPoster() {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLAnchorElement>(null);
  const [open, setOpen] = useState(false);
  const [showPortrait, setShowPortrait] = useState(false);

  return <figure className="captain-poster">
    <a ref={opener} className="captain-poster-link" href="/portraits/captain-wanted.png"
      aria-label="Enlarge wanted poster" aria-haspopup="dialog"
      onPointerMove={event=>{
        if (event.pointerType!=="mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const link=event.currentTarget;
        const box=link.parentElement!.getBoundingClientRect();
        link.style.setProperty("--paper-x",`${((event.clientY-box.top)/box.height-.5)*-5}deg`);
        link.style.setProperty("--paper-y",`${((event.clientX-box.left)/box.width-.5)*6}deg`);
      }}
      onPointerLeave={event=>{
        event.currentTarget.style.removeProperty("--paper-x");
        event.currentTarget.style.removeProperty("--paper-y");
      }}
      onClick={event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        const viewer = dialog.current;
        if (!viewer || typeof viewer.showModal !== "function") return;
        event.preventDefault();
        viewer.showModal();
        setOpen(true);
      }}>
      <Image {...poster} alt={posterAlt} sizes="(max-width: 708px) min(85vw, 352px), 27vw" />
      <span className="captain-expand"><Maximize2 size={17} aria-hidden="true" /> Enlarge</span>
    </a>
    <dialog ref={dialog} className="captain-viewer" aria-label="Wanted poster"
      onClose={() => {setOpen(false);setShowPortrait(false);opener.current?.focus({preventScroll:true});}}>
      <form method="dialog">
        <button type="submit" aria-label="Close wanted poster"><X size={22} aria-hidden="true" /></button>
      </form>
      <button type="button" className="captain-portrait-toggle" onClick={()=>setShowPortrait(value=>!value)}>
        {showPortrait ? "View Wanted poster" : "View portrait"}
      </button>
      {open && <Image {...(showPortrait ? portrait : poster)} alt={showPortrait ? "Portrait of Chandrabhanu Prusty" : posterAlt} loading="eager" sizes="(max-width: 708px) 85vw, 55vh" />}
    </dialog>
  </figure>;
}

