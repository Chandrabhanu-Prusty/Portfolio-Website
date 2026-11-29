export const voyageTiming = { ramp: 1.6, title: .72, panel: .55, exit: .65 } as const;
export type VoyagePhase = "idle" | "departing" | "sailing" | "approaching" | "arriving" | "revealing" | "dwelling" | "leaving" | "completed";
type Snapshot = { phase: VoyagePhase; index: number; paused: boolean; visited: number; revision: number; manual: boolean };
const legPhases: readonly VoyagePhase[] = ["departing", "sailing", "approaching"];
export const moving = (phase: VoyagePhase) => legPhases.includes(phase);
export const atPort = (phase: VoyagePhase) => phase === "arriving" || phase === "revealing" || phase === "dwelling" || phase === "leaving" || phase === "completed";

export function createVoyage(dwell: readonly number[]) {
  let state: Snapshot = { phase: "idle", index: 0, paused: false, visited: 0, revision: 0, manual: false };
  let elapsed = 0, travel = 0, legDuration = 0;
  let reading = false;
  const listeners = new Set<() => void>();
  const painters = new Set<() => void>();
  const update = (patch: Partial<Snapshot>) => {
    state = { ...state, ...patch };
    listeners.forEach(listener => listener());
  };
  const transition = (phase: VoyagePhase, patch?: Partial<Snapshot>) => {
    elapsed = 0;
    update({ phase, ...patch });
  };
  const mark = (index: number) => state.visited | (1 << index);
  const reset = () => {
    travel = 0;
    elapsed = 0;
    reading = false;
    update({ phase: "idle", index: 0, paused: false, visited: 0, revision: state.revision + 1, manual: false });
  };

  function depart() {
    if (state.index === dwell.length - 1) {
      transition("completed", { manual: false, paused: false });
      return;
    }
    travel = 0;
    transition("departing", { index: state.index + 1, paused: false, manual: false });
  }

  return {
    subscribe(listener: () => void) { listeners.add(listener); return () => { listeners.delete(listener); }; },
    observe(listener: () => void) { painters.add(listener); return () => { painters.delete(listener); }; },
    snapshot: () => state,
    elapsed: () => elapsed,
    get progress() {
      if (!moving(state.phase) || !legDuration) return 0;
      const ramp = Math.min(voyageTiming.ramp, legDuration * .45);
      const distance = legDuration - ramp;
      if (travel < ramp) return travel ** 2 / (2 * ramp * distance);
      const left = legDuration - travel;
      return left < ramp ? 1 - left ** 2 / (2 * ramp * distance) : (travel - ramp / 2) / distance;
    },
    get speedFraction() {
      const ramp = Math.min(voyageTiming.ramp, legDuration * .45);
      return ramp > 0 && moving(state.phase) ? Math.min(1, travel / ramp, (legDuration - travel) / ramp) : 0;
    },
    read(value: boolean) { reading = value; },
    reset,
    pause() { if (state.phase !== "idle" && state.phase !== "completed") update({ paused: true }); },
    resume() { if (state.paused) update({ paused: false }); },
    start() {
      if (state.phase !== "idle" && state.phase !== "completed") return;
      travel = 0;
      reading = false;
      transition("arriving", { index: 0, visited: 1, paused: false, manual: false, revision: state.revision + 1 });
    },
    select(index: number) {
      if (!Number.isInteger(index) || index < 0 || index >= dwell.length) return;
      travel = 0;
      reading = false;
      transition("dwelling", { index, visited: mark(index), paused: false, manual: true, revision: state.revision + 1 });
    },
    continue(reduced = false) {
      if (state.phase !== "dwelling") return;
      reading = false;
      if (reduced) {
        if (state.index + 1 < dwell.length) this.select(state.index + 1);
        else transition("completed", { manual: false, paused: false });
      } else if (state.index === dwell.length - 1) depart();
      else transition("leaving", { manual: false, paused: false });
    },
    tick(delta: number, duration: number) {
      if (!state.paused && !(state.phase === "dwelling" && (state.manual || reading))) {
        elapsed += delta;
        if (moving(state.phase)) {
          legDuration = duration;
          travel = Math.min(duration, travel + delta);
          const ramp = Math.min(voyageTiming.ramp, duration * .45);
          const phase = travel < ramp ? "departing" : duration - travel <= ramp ? "approaching" : "sailing";
          if (travel >= duration) transition("arriving", { visited: mark(state.index) });
          else if (phase !== state.phase) transition(phase);
        } else if (state.phase === "arriving" && elapsed >= voyageTiming.title) transition("revealing");
        else if (state.phase === "revealing" && elapsed >= voyageTiming.panel) transition("dwelling");
        else if (state.phase === "dwelling" && elapsed >= dwell[state.index]) {
          if (state.index === dwell.length - 1) depart();
          else transition("leaving");
        }
        else if (state.phase === "leaving" && elapsed >= voyageTiming.exit) depart();
      }
      painters.forEach(paint => paint());
    },
  };
}
export type Voyage = ReturnType<typeof createVoyage>;
