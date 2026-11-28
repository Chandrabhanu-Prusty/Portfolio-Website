import artwork from "./crew-art.json";

type ArtKey = keyof typeof artwork;
type CrewId = ArtKey extends `${infer Id}-${"normal" | "powered"}` ? Id : never;
type Placement = readonly [x: number, ground: number, height: number];
type Effect = "cloud" | "aura" | "storm" | "mask" | "flame" | "growth" | "wings" | "mecha" | "soul" | "water";
export type CrewState = "normal" | "proximity" | "reveal" | "accumulating" | "awakening" | "powered" | "returning";

// Shoe midpoints for pairs whose widest stance changes side between forms.
const stance: Partial<Record<CrewId, readonly [number, number]>> = {
  usopp: [50.53, 51.46],
  chopper: [49.56, 50.21],
  robin: [41.67, 49.59],
  franky: [49.66, 49.91],
};

function member(id: CrewId, name: string, role: string, ability: string, effect: Effect,
  color: string, scale: number, depth: number, wide: Placement, portrait: Placement,
  hit: readonly [x: number, y: number, radiusX: number, radiusY: number]) {
  return { id, name, role, ability, effect, color, scale, depth, wide, portrait, hit, stance: stance[id],
    normal: artwork[`${id}-normal`], powered: artwork[`${id}-powered`] };
}

// Placement percentages use the crew stage. Intrinsic form dimensions and foot offsets
// are measured independently, so a transformation can grow about the same deck point.
export const crew = [
  member("franky","Franky","Shipwright","General Franky","mecha","#59b6ce",1.25,1,[21,82,68],[25,59,43],[50,48,28,43]),
  member("brook","Brook","Musician","Soul King abilities","soul","#83dfbe",1,2,[62,81,85],[59,62,46],[49,50,20,46]),
  member("jinbe","Jinbe","Helmsman","Fish-Man Karate","water","#52b3df",1,3,[83,83,70],[86,61,40],[49,48,32,41]),
  member("usopp","Usopp","Sniper","Sogeking","mask","#e6b155",1,4,[10,88,61],[14,77,37],[50,50,23,42]),
  member("sanji","Sanji","Cook","Ifrit Jambe","flame","#65bfff",1,5,[72,91,73],[70,78,40],[50,52,27,45]),
  member("zoro","Zoro","Swordsman","King of Hell","aura","#8ee56a",1,6,[39,92,74],[37,79,40],[50,50,25,43]),
  member("nami","Nami","Navigator","Zeus","storm","#e4ba57",1,7,[26,97,68],[22,94,40],[54,51,20,42]),
  member("robin","Robin","Archaeologist","Demonio Fleur","wings","#ac82db",1.17,8,[90,96,72],[88,93,41],[47,51,27,45]),
  member("luffy","Luffy","Captain","Gear 5","cloud","#fff4e5",1,9,[52,99,79],[54,98,46],[50,50,30,43]),
  member("chopper","Chopper","Doctor","Monster Point","growth","#f2a38b",2.8,10,[62,99,29],[70,98,19],[51,50,35,42]),
] as const;
export type CrewMember = (typeof crew)[number];

