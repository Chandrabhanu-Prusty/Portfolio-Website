export type ChartPoint = readonly [x: number, z: number];
type Ridge = readonly [x: number, z: number, across: number, along: number, height: number];
type Harbour = readonly [x: number, z: number, radius: number, depth: number];
type Palette = readonly [sand: string, plains: string, vegetation: string, stone: string, summit: string];

export type Landmass = {
  center: ChartPoint;
  radius: ChartPoint;
  seed: number;
  shape: number;
  angle?: number;
  elevation: number;
  ridges?: readonly Ridge[];
  harbours?: readonly Harbour[];
  shelf: number;
  snow?: number;
  platform?: ChartPoint;
  crater?: readonly [x: number, z: number, radius: number, depth: number];
  palette?: Palette;
};

type Region = {
  id: string;
  name: string;
  description: string;
  target: ChartPoint;
  clearance: number;
  palette: Palette;
  islands: readonly Landmass[];
};

export const chartRegions: readonly Region[] = [
  {
    id: "dawn", name: "Dawn Island", description: "Green headlands, sandy coves and low hills.",
    target: [-324, -137], clearance: 7,
    palette: ["#edca8b", "#87a948", "#446833", "#8c8268", "#b8b28a"],
    islands: [
      { center: [-320, -140], radius: [139, 92], angle: -.13, seed: 37, shape: .24, elevation: 35, shelf: 28,
        ridges: [[-.33, -.3, .49, .45, 1], [.38, .09, .38, .38, .76], [-.31, .43, .28, .27, .6]],
        harbours: [[-.66, .58, .44, .56], [.91, .13, .32, .44], [.12, -.92, .28, .32]] },
      { center: [-435, -231], radius: [36, 19], angle: .5, seed: 11, shape: .24, elevation: 15, shelf: 12 },
    ],
  },
  {
    id: "east", name: "East Blue Archipelago", description: "Lush ridges and deep valleys divide a chain of sheltered bays.",
    target: [-309, 139], clearance: 9,
    palette: ["#e7c27f", "#759649", "#2b5737", "#746f58", "#a9a484"],
    islands: [
      { center: [-342, 119], radius: [89, 81], angle: -.25, seed: 46, shape: .24, elevation: 76, shelf: 25,
        ridges: [[.16, -.29, .46, .55, 1], [-.53, .27, .24, .41, .67]],
        harbours: [[-.61, -.72, .36, .48], [.82, .41, .37, .56]] },
      { center: [-243, 188], radius: [56, 39], angle: -.34, seed: 51, shape: .26, elevation: 48, shelf: 23,
        ridges: [[-.21, -.33, .65, .43, 1]], harbours: [[.48, .60, .37, .53]] },
      { center: [-425, 199], radius: [69, 51], angle: -.5, seed: 18, shape: .22, elevation: 57, shelf: 21,
        ridges: [[.25, .01, .42, .65, 1]], harbours: [[.62, .19, .42, .47]] },
      { center: [-263, 75], radius: [37, 30], angle: .6, seed: 99, shape: .18, elevation: 32, shelf: 18 },
      { center: [-458, 79], radius: [41, 24], angle: -.67, seed: 64, shape: .25, elevation: 26, shelf: 13 },
      { center: [-335, 221], radius: [23, 17], seed: 90, shape: .18, elevation: 12, shelf: 13 },
    ],
  },
  {
    id: "reverse", name: "Reverse Mountain", description: "Two terracotta ridges flank a continuous sea passage.",
    target: [0, -45], clearance: 10,
    palette: ["#d69b62", "#b96847", "#914834", "#a45943", "#e2aa84"],
    islands: [
      { center: [-106, -24], radius: [51, 202], angle: -.1, seed: 77, shape: .24, elevation: 151, shelf: 19, snow: .88,
        ridges: [[-.16, -.52, .58, .45, 1], [.02, .06, .5, .32, .91], [.19, .53, .43, .35, .76], [.1, .81, .37, .24, .57]] },
      { center: [104, -42], radius: [52, 204], angle: .135, seed: 71, shape: .27, elevation: 138, shelf: 20,
        ridges: [[-.04, -.57, .54, .35, .97], [-.06, -.04, .51, .48, 1], [.05, .55, .45, .4, .77], [.05, .83, .41, .30, .52]] },
      { center: [167, -189], radius: [82, 32], angle: -.54, seed: 45, shape: .19, elevation: 75, shelf: 15,
        ridges: [[-.25, -.13, .78, .59, 1]] },
    ],
  },
  {
    id: "kingdom", name: "Engineering Kingdom", description: "Rocky peaks shelter a raised basin and a broad natural harbour.",
    target: [325, -99], clearance: 9,
    palette: ["#e5c387", "#8da654", "#436944", "#777468", "#e8f0ed"],
    islands: [
      { center: [325, -112], radius: [151, 116], angle: .13, seed: 28, shape: .20, elevation: 129, shelf: 23, snow: .72,
        ridges: [[-.54, -.2, .30, .59, .98], [-.23, -.63, .35, .29, .9], [.27, -.58, .42, .37, 1],
          [.56, -.18, .33, .46, .91], [.69, .35, .28, .43, .71]],
        harbours: [[.10, .83, .51, .59], [-.81, .64, .34, .38]], platform: [.04, -.05] },
      { center: [475, -34], radius: [42, 35], angle: -.5, seed: 44, shape: .23, elevation: 42, shelf: 14 },
    ],
  },
  {
    id: "alliance", name: "Alliance Archipelago", description: "Low stone islands and sandy shelves frame wide harbour approaches.",
    target: [319, 164], clearance: 8,
    palette: ["#e3ca9d", "#a49d80", "#737d5d", "#a49a88", "#c6b79f"],
    islands: [
      { center: [309, 137], radius: [85, 39], angle: -.27, seed: 146, shape: .22, elevation: 17, shelf: 23,
        harbours: [[.26, .68, .4, .62], [-.49, .75, .29, .53]] },
      { center: [398, 194], radius: [65, 43], angle: -.2, seed: 140, shape: .18, elevation: 21, shelf: 24,
        harbours: [[-.56, -.43, .46, .55]] },
      { center: [279, 217], radius: [49, 26], angle: .25, seed: 31, shape: .23, elevation: 10, shelf: 17 },
      { center: [418, 112], radius: [34, 22], angle: .4, seed: 55, shape: .16, elevation: 12, shelf: 14 },
      { center: [224, 166], radius: [27, 18], angle: -.64, seed: 75, shape: .22, elevation: 9, shelf: 13 },
    ],
  },
  {
    id: "new-world", name: "The New World", description: "A distant volcanic cone, snowfields and tropical outliers.",
    target: [0, -410], clearance: 10,
    palette: ["#d8b780", "#6f8550", "#415e48", "#797777", "#eff5f1"],
    islands: [
      { center: [-229, -377], radius: [68, 60], angle: -.4, seed: 89, shape: .20, elevation: 105, shelf: 19,
        ridges: [[-.07, -.1, .56, .59, 1], [-.52, .12, .41, .39, .58], [.34, .20, .34, .48, .42]],
        crater: [-.06, -.12, .16, 26], palette: ["#bb9c79", "#685348", "#524a43", "#423b3a", "#776454"] },
      { center: [-59, -434], radius: [88, 64], angle: -.45, seed: 81, shape: .20, elevation: 130, shelf: 17, snow: .48,
        ridges: [[-.09, -.18, .53, .48, 1], [-.52, .1, .42, .34, .66]] },
      { center: [194, -397], radius: [103, 55], angle: .15, seed: 61, shape: .20, elevation: 118, shelf: 16, snow: .53,
        ridges: [[.21, -.22, .40, .62, 1], [-.4, -.02, .46, .51, .76]] },
      { center: [-379, -351], radius: [52, 31], angle: .23, seed: 101, shape: .23, elevation: 23, shelf: 21 },
      { center: [72, -355], radius: [33, 23], angle: .5, seed: 103, shape: .2, elevation: 20, shelf: 12 },
      { center: [360, -333], radius: [60, 29], angle: -.66, seed: 66, shape: .26, elevation: 48, shelf: 13 },
      { center: [496, -260], radius: [51, 27], angle: -.6, seed: 105, shape: .22, elevation: 32, shelf: 12 },
    ],
  },
];

export const merry = {
  url: "/models/ships/going-merry-preview.glb",
  length: 17,
  width: 9.9,
  source: "https://sketchfab.com/3d-models/the-going-merry-one-piece-game-ready-4b2cb678bf984c018dfa1936bd156c8d",
  license: "https://creativecommons.org/licenses/by/4.0/",
};

export const sailingWaypoints: readonly ChartPoint[] = [
  [-210, 22], [-177, 96], [-155, 170], [-134, 242], [-72, 256], [-10, 204], [-1, 154],
  [3, 87], [-1, -15], [-4, -123], [-10, -222], [8, -295], [94, -302], [181, -288], [266, -277],
];
