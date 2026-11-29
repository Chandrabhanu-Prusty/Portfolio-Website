"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Compass, Pause, Play, RotateCcw } from "lucide-react";
import { worldViews, type WorldStatus, type WorldView } from "@/data/world-views";

const JourneyScene = dynamic(() => import("./JourneyScene"), { ssr: false });

class SceneBoundary extends Component<{ report: (status: WorldStatus) => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.report("unavailable"); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function JourneyWorld({ poster }: { poster: ReactNode }) {
  const stage = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [foreground, setForeground] = useState(false);
  const [admitted, setAdmitted] = useState(false);
  const [compact, setCompact] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [status, setStatus] = useState<WorldStatus>("loading");
  const [playing, setPlaying] = useState(false);
  const [finished, setFinished] = useState(false);
  const [voyage, setVoyage] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [view, setView] = useState<WorldView>("overview");

  useEffect(() => {
    const panel = stage.current;
    if (!panel) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const small = window.matchMedia("(max-width: 48rem), (pointer: coarse)");
    const sync = () => {
      setReduced(motion.matches);
      if (motion.matches) setPlaying(false);
      setCompact(small.matches);
    };
    const visibility = () => setForeground(document.visibilityState === "visible");
    const observer = new IntersectionObserver(([entry]) => {
      setVisible(entry.isIntersecting && entry.intersectionRatio >= .08);
    }, { threshold: .08 });
    observer.observe(panel);
    motion.addEventListener("change", sync);
    small.addEventListener("change", sync);
    document.addEventListener("visibilitychange", visibility);
    sync();
    visibility();
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", sync);
      small.removeEventListener("change", sync);
      document.removeEventListener("visibilitychange", visibility);
    };
  }, []);

  const active = visible && foreground;
  useEffect(() => {
    if (!active || admitted || status !== "loading") return;
    const id = requestAnimationFrame(() => {
      try {
        const probe = document.createElement("canvas").getContext("webgl2");
        if (!probe) {
          setStatus("unavailable");
          return;
        }
        probe.getExtension("WEBGL_lose_context")?.loseContext();
        setAdmitted(true);
      } catch {
        setStatus("unavailable");
      }
    });
    return () => cancelAnimationFrame(id);
  }, [active, admitted, status]);

  const arrive = useCallback(() => {
    setPlaying(false);
    setFinished(true);
  }, []);
  const report = useCallback((next: WorldStatus) => {
    setStatus(next);
    if (next !== "ready") setPlaying(false);
  }, []);

  const failed = status === "unavailable" || status === "context-lost";
  const showControls = admitted && !failed;
  const message = {
    loading: visible ? "Preparing the 3D world…" : "",
    ready: "",
    "model-error": "Going Merry could not load. The chart and camera views are available.",
    unavailable: "Interactive 3D is unavailable. The chart and timeline are below.",
    "context-lost": "The 3D view was interrupted.",
  }[status];
  const action = playing ? "Pause sailing" : finished ? "Replay sailing" : "Play sailing";

  function toggleSailing() {
    if (playing) {
      setPlaying(false);
      return;
    }
    if (finished) {
      setVoyage(value => value + 1);
      setFinished(false);
    }
    setPlaying(true);
  }

  function retry() {
    setPlaying(false);
    setFinished(false);
    setAttempt(value => value + 1);
    setStatus("loading");
    setAdmitted(false);
  }

  return <div className="journey-world">
    <div ref={stage} className="journey-stage" data-status={status} data-active={active && showControls}
      data-playing={playing} data-reduced={reduced} data-quality={compact ? "compact" : "full"}>
      {poster}
      {showControls && <div className="journey-canvas">
        <SceneBoundary key={attempt} report={report}>
          <JourneyScene active={active} compact={compact} reduced={reduced} playing={playing}
            view={view} voyage={voyage} report={report} onArrival={arrive} />
        </SceneBoundary>
      </div>}
      <div className="journey-status" role="status" aria-atomic="true">
        {message && <span>{message}</span>}
      </div>
      {status === "context-lost" && <button type="button" className="journey-retry" onClick={retry}>
        <RotateCcw size={15} aria-hidden="true" /> Reload 3D view
      </button>}
    </div>
    {showControls && <div className="journey-controls wrap">
      <div className="journey-view-control">
        <Compass size={20} aria-hidden="true" />
        <label htmlFor="journey-camera">Camera</label>
        <select id="journey-camera" value={view} onChange={event => setView(event.target.value as WorldView)}>
          {worldViews.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
      </div>
      <button type="button" onClick={toggleSailing} disabled={status !== "ready"}>
        {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
        {action}
      </button>
    </div>}
  </div>;
}
