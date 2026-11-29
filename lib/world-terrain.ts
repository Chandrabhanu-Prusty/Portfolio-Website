import { chartRegions, type Landmass } from "@/data/world";

export const clamp = (x: number, min = 0, max = 1) => Math.max(min, Math.min(max, x));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export function smooth(low: number, high: number, value: number) {
  const t = clamp((value - low) / (high - low));
  return t * t * (3 - 2 * t);
}

function hash(x: number, z: number, seed: number) {
  let h = Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 1446649) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967295;
}

export function noise(x: number, z: number, seed: number) {
  const u = Math.floor(x), v = Math.floor(z);
  const fx = x - u, fz = z - v;
  const a = fx * fx * (3 - 2 * fx), b = fz * fz * (3 - 2 * fz);
  return mix(mix(hash(u, v, seed), hash(u + 1, v, seed), a),
    mix(hash(u, v + 1, seed), hash(u + 1, v + 1, seed), a), b);
}

type Terrain = {
  id: string;
  island: Landmass;
  region: (typeof chartRegions)[number];
  extent: number;
  bounds: readonly [left: number, right: number, front: number, back: number];
  coast: (x: number, z: number) => readonly [distance: number, u: number, v: number];
};

export const terrain: Terrain[] = chartRegions.flatMap(region => region.islands.map((island, index) => {
  const cos = Math.cos(island.angle ?? 0), sin = Math.sin(island.angle ?? 0);
  const [rx, rz] = island.radius;
  const [cx, cz] = island.center;
  const extent = Math.min(rx, rz);
  const ex = Math.hypot(rx * cos, rz * sin) * 1.38 + island.shelf;
  const ez = Math.hypot(rx * sin, rz * cos) * 1.38 + island.shelf;
  return {
    id: region.id + index, island, region, extent,
    bounds: [cx - ex, cx + ex, cz - ez, cz + ez],
    coast(x, z) {
      const dx = x - cx, dz = z - cz;
      const u = (dx * cos + dz * sin) / rx;
      const v = (-dx * sin + dz * cos) / rz;
      const angle = Math.atan2(v, u), seed = island.seed;
      const lobes = Math.sin(3 * angle + seed) * .55 + Math.cos(5 * angle + seed * .8) * .29
        + Math.sin(8 * angle + seed * 1.4) * .16;
      let edge = 1 - Math.hypot(u, v) + island.shape * (lobes + .46 * (noise(u * 7, v * 7, seed) - .5));
      for (const [hu, hv, radius, depth] of island.harbours ?? []) {
        edge -= depth * Math.exp(-((u - hu) ** 2 + (v - hv) ** 2) / radius ** 2);
      }
      return [edge * extent, u, v];
    },
  };
}));

export function islandHeight(tile: Terrain, x: number, z: number) {
  const [distance, u, v] = tile.coast(x, z);
  const { island, extent } = tile;
  if (distance <= 0) return -Math.min(32, -distance * 24 / island.shelf);
  const { seed, elevation } = island;
  const hill = noise(u * 3 + 16, v * 4, seed);
  const broad = noise(u * 6, v * 8 + 7, seed + 9);
  const ridge = 1 - Math.abs(noise(u * 8 - v * 3, v * 10, seed + 12) * 2 - 1);
  const detail = noise(x * .187, z * .187, seed + 6);
  let peak = 0;
  for (const [px, pz, width, length, weight] of island.ridges ?? []) {
    const d = ((u - px + .07 * (broad - .5)) / width) ** 2 + ((v - pz) / length) ** 2;
    const shoulder = weight * Math.exp(-1.3 * d);
    peak = Math.max(peak, shoulder) + .12 * Math.min(peak, shoulder);
  }
  if (!island.ridges) peak = .43 + .44 * hill;
  const gradient = smooth(0, extent * (elevation > 70 ? .47 : .61), distance);
  const plain = smooth(0, Math.min(extent * .22, 8), distance) * (1.6 + hill * 2.8);
  const crags = smooth(30, 106, elevation);
  const ravine = Math.abs(noise(u * 5 + v * .7, v * 2.7, seed + 22) - .52);
  const relief = elevation * gradient * (
    .052 + peak * (.49 + .21 * hill + .14 * broad + crags * (.24 * ridge - .09 * (1 - smooth(0, .14, ravine))))
    + crags * .035 * (detail - .5)
  );
  let height = Math.min(elevation, plain + relief);
  if (island.platform) {
    const [pu, pv] = island.platform;
    height = mix(height, 28, 1 - smooth(.10, .24, Math.hypot(u - pu, 1.2 * (v - pv))));
  }
  if (island.crater) {
    const [px, pz, radius, depth] = island.crater;
    const q = Math.hypot(u - px, v - pz) / radius;
    height -= depth * (1 - smooth(.18, 1.15, q));
  }
  return height;
}

export function terrainHeight(x: number, z: number) {
  let elevation = -32;
  for (const tile of terrain) {
    const [left, right, front, back] = tile.bounds;
    if (x >= left && x <= right && z >= front && z <= back) {
      elevation = Math.max(elevation, islandHeight(tile, x, z));
    }
  }
  return elevation;
}
