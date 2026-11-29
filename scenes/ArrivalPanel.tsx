"use client";

import { useRef, type ReactNode } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import type { Checkpoint } from "@/data/checkpoints";
import { voyageTiming, type Voyage, type VoyagePhase } from "@/lib/voyage-controller";

gsap.registerPlugin(useGSAP);

export function MilestoneText({ entry }: { entry: Checkpoint }) {
  return <>
    {entry.date && <time dateTime={entry.date.value}>{entry.dateLabel}</time>}
    <p>{entry.intro}</p>
    <ul>{entry.achievements.map(achievement => <li key={achievement}>{achievement}</li>)}</ul>
    {entry.details && <details><summary>Read more</summary><p>{entry.details}</p></details>}
    <div className="voyage-evidence">
      {entry.evidence.map(item => item.href ? <a key={item.label} href={item.href} target="_blank" rel="noreferrer">{item.label}</a> : null)}
    </div>
  </>;
}

export function ArrivalPanel({ entry, controller, phase, reduced, children }: {
  entry: Checkpoint; controller: Voyage; phase: VoyagePhase; reduced: boolean; children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const holding = useRef({ hover: false, focus: false });
  useGSAP(() => {
    const timeline = gsap.timeline({ paused: true });
    const { title, panel, exit } = voyageTiming;
    timeline.fromTo(".voyage-landfall", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: title, ease: "power2.out" }, 0)
      .fromTo(".voyage-panel", { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: panel, ease: "power2.out" }, title)
      .to([".voyage-landfall", ".voyage-panel"], { autoAlpha: 0, y: -8, duration: exit, ease: "power2.in" }, title + panel);
    function paint() {
      const { phase } = controller.snapshot();
      const age = controller.elapsed();
      timeline.time(reduced || phase === "completed" || phase === "dwelling" ? title + panel
        : phase === "arriving" ? Math.min(title, age)
        : phase === "revealing" ? title + Math.min(panel, age)
        : title + panel + Math.min(exit, age));
    }
    paint();
    const unobserve = controller.observe(paint);
    return () => { unobserve(); controller.read(false); };
  }, { scope: root, dependencies: [controller, reduced], revertOnUpdate: true });

  const readable = phase === "dwelling" || phase === "completed";
  function hold() {
    const panel = root.current?.querySelector(".voyage-panel");
    controller.read(holding.current.hover || holding.current.focus || Boolean(panel?.querySelector("details[open]")));
  }

  return <div className="voyage-arrival" ref={root}>
    <div className="voyage-landfall" aria-hidden="true"><span>{entry.name}</span></div>
    <article className="voyage-panel" aria-labelledby="active-milestone" inert={!readable}
      onPointerMove={event => {
        if (!holding.current.hover && event.pointerType !== "touch" && matchMedia("(any-hover: hover)").matches) {
          holding.current.hover = true;
          hold();
        }
      }}
      onPointerLeave={() => { holding.current.hover = false; hold(); }}
      onFocus={() => { holding.current.focus = true; hold(); }}
      onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget)) { holding.current.focus = false; hold(); } }}
      onToggle={hold}>
      <small>{entry.name} · {String(entry.order).padStart(2, "0")}</small>
      <h3 id="active-milestone">{entry.title}</h3>
      <MilestoneText entry={entry} />
      {children}
    </article>
  </div>;
}
