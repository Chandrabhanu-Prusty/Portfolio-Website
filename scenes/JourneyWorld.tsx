"use client";

import dynamic from "next/dynamic";
import { Component, useCallback, useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Compass, RotateCcw } from "lucide-react";
import { worldViews, type WorldStatus, type WorldView } from "@/data/world-views";

import type { Checkpoint } from "@/data/checkpoints";
import { atPort, createVoyage, moving } from "@/lib/voyage-controller";
import { ArrivalPanel } from "./ArrivalPanel";

const JourneyScene = dynamic(() => import("./JourneyScene"), { ssr: false });

class SceneBoundary extends Component<{ report: (status: WorldStatus) => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.report("unavailable"); }
  render() { return this.state.failed ? null : this.props.children; }
}

export function JourneyWorld({ poster, checkpoints }: { poster: ReactNode; checkpoints: readonly Checkpoint[] }) {
  const stage = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const [foreground, setForeground] = useState(false);
  const [admitted, setAdmitted] = useState(false);
  const [compact, setCompact] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [status, setStatus] = useState<WorldStatus>("loading");
  const [controller] = useState(() => createVoyage(checkpoints.map(entry => entry.dwell)));
  const snapshot = useSyncExternalStore(controller.subscribe, controller.snapshot, controller.snapshot);
  const labelHost = useRef<HTMLDivElement>(null);
  const entry = checkpoints[snapshot.index];
  const playing = !snapshot.paused && !snapshot.manual && snapshot.phase !== "idle" && snapshot.phase !== "completed";
  const [attempt, setAttempt] = useState(0);
  const [view, setView] = useState<WorldView>("overview");

  useEffect(() => {
    const panel = stage.current;
    if (!panel) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const small = window.matchMedia("(max-width: 48rem), (pointer: coarse)");
    const sync = () => {
      setReduced(motion.matches);
      if (motion.matches && controller.snapshot().phase !== "idle" && controller.snapshot().phase !== "completed") {
        controller.select(controller.snapshot().index);
      }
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
  }, [controller]);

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

  const report = useCallback((next: WorldStatus) => {
    setStatus(next);
    if (next !== "ready") controller.pause();
  }, [controller]);

  const failed = status === "unavailable" || status === "context-lost";
  const showControls = admitted && !failed;
  const message = {
    loading: visible ? "Preparing the 3D world…" : "",
    ready: "",
    "model-error": "Going Merry could not load. The chart and camera views are available.",
    unavailable: "Interactive 3D is unavailable. The chart and timeline are below.",
    "context-lost": "The 3D view was interrupted.",
  }[status];
  const ready = status === "ready";
  const action = snapshot.phase === "completed" ? "Replay voyage" : playing ? "Pause voyage"
    : snapshot.paused ? "Resume voyage" : snapshot.phase === "idle" ? "Start voyage" : "Sail onward";

  function revealStage() {
    const element = stage.current;
    if (!element) return;
    const bounds = element.getBoundingClientRect();
    const exposed = Math.min(bounds.bottom, window.innerHeight) - Math.max(bounds.top, 150);
    if (exposed < Math.min(180, bounds.height * .45)) {
      element.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }

  function select(index: number) {
    revealStage();
    controller.select(index);
    setView("follow");
  }

  function toggle() {
    if (snapshot.phase === "idle" || snapshot.phase === "completed") {
      revealStage();
      setView("follow");
      if (reduced) select(0);
      else controller.start();
    } else if (playing) controller.pause();
    else if (snapshot.paused) { revealStage(); controller.resume(); }
    else controller.continue(reduced);
  }

  function retry() {
    controller.reset();
    setView("overview");
    setAttempt(value => value + 1);
    setStatus("loading");
    setAdmitted(false);
  }

  return <div className="journey-world">
    {showControls && <nav className="voyage-nav wrap" aria-label="Voyage Log Pose">
      <div className="voyage-nav-heading"><span>Log Pose</span><span>{String(snapshot.index + 1).padStart(2, "0")} / {String(checkpoints.length).padStart(2, "0")}</span></div>
      <ol>{checkpoints.map((port, index) => {
        const current = index === snapshot.index;
        const visited = Boolean(snapshot.visited & (1 << index));
        return <li key={port.id}>
          <button type="button" onClick={() => select(index)} disabled={!ready}
            aria-current={current ? "step" : undefined}
            aria-description={current ? undefined : visited ? "Completed checkpoint" : "Upcoming checkpoint"}
            data-visited={visited}>
            <span>{String(port.order).padStart(2, "0")}</span> {port.short}
            {visited && !current && <i aria-hidden="true" />}
          </button>
        </li>;
      })}</ol>
    </nav>}
    {showControls && <div className="journey-controls wrap">
      {snapshot.phase !== "completed" && <button type="button" onClick={toggle} disabled={!ready || (action === "Sail onward" && snapshot.phase !== "dwelling")}>{action}</button>}
      <button type="button" disabled={!ready || snapshot.index === 0} onClick={() => select(snapshot.index - 1)}>Previous checkpoint</button>
      <button type="button" disabled={!ready || snapshot.index === checkpoints.length - 1} onClick={() => select(snapshot.index + 1)}>Next checkpoint</button>
      <button type="button" disabled={!ready || snapshot.phase === "idle"} onClick={() => {
        revealStage();
        controller.reset();
        setView("follow");
        if (reduced) select(0);
        else controller.start();
      }}>Restart voyage</button>
      <div className="journey-view-control">
        <Compass size={20} aria-hidden="true" />
        <label htmlFor="journey-camera">Camera</label>
        <select id="journey-camera" value={view} onChange={event => { revealStage(); setView(event.target.value as WorldView); }}>
          {worldViews.map(([id, name]) => <option key={id} value={id}>{name}</option>)}
        </select>
      </div>
    </div>}
    <div ref={stage} className="journey-stage" data-status={status} data-active={active && showControls}
      data-playing={playing} data-reduced={reduced} data-quality={compact ? "compact" : "full"}
      data-phase={snapshot.phase} data-checkpoint={entry.id}>
      {poster}
      {showControls && <div className="journey-canvas">
        <SceneBoundary key={attempt} report={report}>
          <JourneyScene active={active} compact={compact} reduced={reduced} enabled={ready}
            view={view} controller={controller} phase={snapshot.phase} revision={snapshot.revision}
            labelHost={labelHost} report={report} />
        </SceneBoundary>
      </div>}
      <div className="voyage-labels" ref={labelHost} aria-hidden="true">
        {checkpoints.map(port => <span key={port.id} hidden data-current={port.id === entry.id}>{port.name}</span>)}
      </div>
      {ready && moving(snapshot.phase) && <p className="voyage-course">Bound for <strong>{entry.name}</strong><i /></p>}
      <div className="journey-status" role="status" aria-atomic="true">
        {message ? <span>{message}</span> : <span className="sr-only">{atPort(snapshot.phase) ? `Arrived at ${entry.name}. ${entry.title}.` : ""}</span>}
      </div>
      {status === "context-lost" && <button type="button" className="journey-retry" onClick={retry}>
        <RotateCcw size={15} aria-hidden="true" /> Reload 3D view
      </button>}
      {ready && atPort(snapshot.phase) && <ArrivalPanel key={snapshot.revision + ":" + entry.id}
        entry={entry} controller={controller} phase={snapshot.phase} reduced={reduced}>
        {snapshot.phase === "completed" ? <div className="voyage-complete">
          <p>The voyage has only just begun.</p>
          <button type="button" onClick={() => { setView("follow"); if (reduced) select(0); else controller.start(); }}>Replay voyage</button>
          <a href="#voyage-records">Explore checkpoints</a>
          <a href="#skills">Continue to Devil Fruit Arsenal</a>
        </div> : <button type="button" onClick={() => controller.continue(reduced)}>Continue voyage</button>}
      </ArrivalPanel>}
    </div>
  </div>;
}
