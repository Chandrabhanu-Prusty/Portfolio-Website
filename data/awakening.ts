import type { CrewMember } from "./crew";

export interface AwakeningTiming {
  smoothing: number;
  hover: number;
  buildup: number;
  transformation: number;
  release: number;
}
const defaults: AwakeningTiming = { smoothing: .11, hover: .6, buildup: .22, transformation: .85, release: .48 };
const overrides: Partial<Record<CrewMember["id"], Partial<AwakeningTiming>>> = {
  chopper: { transformation: .95, release: .58 }, zoro: { transformation: .76 },
};
export const timingFor = (id: CrewMember["id"]) => ({ ...defaults, ...overrides[id] });

export interface EffectScore {
  origin: [number, number];
  sweep: [number, number, number]; // horizontal stretch, vertical stretch, rotation
  ease: string;
  strokes: readonly string[];
  ink: string;
}
const cloud: EffectScore = {
  origin: [.49,.45], sweep: [1.08,1,8], ease: "back.out(1.15)", ink: "#8b303a",
  strokes: [
    "M12 55C-2 49 1 37 13 36C6 22 26 18 31 28C19 21 19 40 32 36",
    "M69 26C85 12 103 24 94 36C108 36 107 53 91 56Q79 57 84 48",
    "M12 67Q-3 77 23 80Q39 81 41 75M62 18Q57 9 44 13",
    "M77 55l12 -9l-5 10l12 -5l-16 16l5 -12",
  ],
};
export const scores: Record<CrewMember["effect"], EffectScore> = {
  cloud,
  aura: { origin:[.3,.65], sweep:[2.7,.82,-38], ease:"power3.inOut", ink:"#273023", strokes:[
    "M-4 84Q30 64 89 27Q51 58 8 82","M9 91Q48 62 99 39",
    "M20 74q-7 -7 4 -14q-2 5 3 6q6 -6 7 -11q6 9 -4 14",
    "M70 43l9 -11l-2 8l12 -7l-15 15"] },
  storm: { origin:[.74,.20], sweep:[1.3,.88,-18], ease:"power2.inOut", ink:"#8fcfff", strokes:[
    "M53 22q-4 -7 6 -8q1 -9 12 -6q9 -4 14 3q11 -2 10 7q-2 5 -10 5",
    "M84 22l-12 10l7 -1l-14 14l5 -10l-5 1","M73 22l-10 6l4 1l-10 9",
    "M94 24l-8 11l5 -2l-9 12"] },
  mask: {origin:[.52,.13], sweep:[1.45,.92,18],ease:"power2.out",ink:"#d29a57",strokes:[
    "M32 22L43 18L49 21L57 17L68 18L60 24L53 23L48 27L43 23Z",
    "M51 10l1 -7M64 12l9 -6M37 14l-8 -5","M13 47Q33 40 44 40M5 55Q27 45 38 46",
    "M72 52Q87 61 96 53Q87 70 65 66"] },
  flame: {origin:[.77,.92],sweep:[.82,2.35,8],ease:"power2.inOut",ink:"#daf8ff",strokes:[
    "M69 96C46 87 76 77 65 66C88 76 67 81 85 86C80 76 96 72 86 63C109 79 99 95 80 97",
    "M81 90Q72 85 83 77Q80 84 89 84","M95 69q7 -6 1 -12M68 71q-6 -6 -2 -9",
    "M74 93q10 -2 12 -7"] },
  growth: {origin:[.5,.98],sweep:[1,1.7,0],ease:"power3.inOut",ink:"#e4cea6",strokes:[
    "M3 99q-10 -6 -3 -10q-1 -7 8 -7q7 -7 14 0","M75 88q6 -8 13 -5q12 -2 13 6q10 6 -2 9",
    "M0 101q17 -7 31 -5M70 98q16 -2 35 5","M12 76l-4 -5M89 75l5 -4"] },
  wings: {origin:[.5,.31],sweep:[2.4,.85,0],ease:"sine.inOut",ink:"#745784",strokes:[
    "M49 37Q33 9 4 10Q19 16 20 29Q26 21 36 35","M52 37Q69 7 98 9Q82 18 81 29Q73 23 64 35",
    "M5 53Q22 41 37 50T68 49","M64 55Q80 45 97 51Q92 58 80 57"] },
  mecha: {origin:[.5,.81],sweep:[2.8,.83,0],ease:"power1.inOut",ink:"#f4bd75",strokes:[
    "M8 58V40l8 -7h14M70 33h13l9 8v17","M18 48H82M14 56H86M18 64H82",
    "M31 76l8 5h23l8 -6","M10 44l-7 -5m9 2l-2 -6M87 42l8 -6m-7 9l9 -2"] },
  soul: {origin:[.27,.69],sweep:[1.7,1,-28],ease:"sine.inOut",ink:"#bcf3ff",strokes:[
    "M5 84C-3 74 30 66 17 56C9 50 15 40 27 37C19 46 39 49 29 59",
    "M15 73Q35 60 49 42","M65 28q15 -9 9 -18q13 8 4 17",
    "M16 64l-4 -3m6 1v-5m7 0l-1 -5"] },
  water: {origin:[.75,.43],sweep:[1.5,1,-18],ease:"sine.inOut",ink:"#d3f9ff",strokes:[
    "M61 53C84 64 109 46 94 35C80 24 57 35 67 45C72 50 87 46 85 40",
    "M54 52Q70 68 94 54","M92 29q-5 -7 1 -11q5 6 -1 11M100 51q2 -6 7 -6q0 5 -7 6",
    "M64 41Q68 31 81 32"] },
};
