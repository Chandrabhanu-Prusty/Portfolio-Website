export type Point3 = readonly [number, number, number];
export type WaterPoint = readonly [number, number];

export const voyagePorts = [
  { id: "birth", region: "dawn", name: "Dawn Island", dock: [-270, -32], label: [-310, 40, -125],
    shore: [-282, -59], eye: [-226, 34, 32], focus: [-283, 12, -65], via: [] },
  { id: "school", region: "east", name: "East Blue", dock: [-225, 27], label: [-342, 77, 115],
    shore: [-273, 53], eye: [-167, 36, 10], focus: [-264, 17, 76], via: [[-239, -10]] },
  { id: "secondary", region: "reverse", name: "Reverse Mountain", dock: [-15, 230], label: [-15, 145, -80],
    shore: [-78, 181], eye: [42, 56, 310], focus: [-26, 28, 156], via: [[-203, 57], [-177, 96], [-155, 170], [-134, 242], [-72, 256]] },
  { id: "college", region: "kingdom", name: "Engineering Kingdom", dock: [325, 32], label: [334, 120, -105],
    shore: [272, -18], eye: [395, 46, 83], focus: [302, 28, -30], via: [[75, 267], [165, 244], [171, 154], [179, 74], [232, 40]] },
  { id: "isa", region: "alliance", name: "Alliance Archipelago", dock: [330, 67], label: [319, 24, 164],
    shore: [323, 106], eye: [257, 33, 19], focus: [339, 9, 105], via: [[345, 45]] },
  { id: "gdg", region: "new-world", name: "The New World", dock: [202, -305], label: [180, 102, -404],
    shore: [200, -354], eye: [271, 51, -246], focus: [197, 27, -358],
    via: [[247, 49], [179, 74], [171, 154], [165, 244], [75, 267], [-11, 217], [3, 154], [5, 83], [-1, -15], [-4, -123], [-10, -222], [8, -295], [94, -302]] },
] as const satisfies readonly {
  id: string; region: string; name: string; dock: WaterPoint; label: Point3;
  shore: WaterPoint; eye: Point3; focus: Point3; via: readonly WaterPoint[];
}[];

export type Port = (typeof voyagePorts)[number];
export type PortId = Port["id"];
