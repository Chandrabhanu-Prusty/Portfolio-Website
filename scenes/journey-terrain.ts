import {
  BufferAttribute, BufferGeometry, Color, DataTexture, LinearFilter, RedFormat, UnsignedByteType,
} from "three";
import { clamp, islandHeight, mix, noise, smooth, terrain } from "@/lib/world-terrain";

export const atlasBounds = [-640, -590, 1280, 960] as const;

export function createSeabed(compact: boolean) {
  const width = compact ? 350 : 560;
  const height = Math.ceil(width * atlasBounds[3] / atlasBounds[2]);
  const pixels = new Uint8Array(width * height);
  const [left, front, spanX, spanZ] = atlasBounds;
  const dx = spanX / width, dz = spanZ / height;
  for (const tile of terrain) {
    const [x0, x1, z0, z1] = tile.bounds;
    for (let j = Math.max(0, Math.floor((z0 - front) / dz)); j < Math.min(height, Math.ceil((z1 - front) / dz)); j++) {
      for (let i = Math.max(0, Math.floor((x0 - left) / dx)); i < Math.min(width, Math.ceil((x1 - left) / dx)); i++) {
        const elevation = islandHeight(tile, left + (i + .5) * dx, front + (j + .5) * dz);
        const value = Math.round(clamp((elevation + 32) / 40) * 255);
        const index = j * width + i;
        pixels[index] = Math.max(value, pixels[index]);
      }
    }
  }
  const texture = new DataTexture(pixels, width, height, RedFormat, UnsignedByteType);
  texture.minFilter = LinearFilter;
  texture.magFilter = LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

export function createIsland(tile: (typeof terrain)[number], compact: boolean) {
  const { island, region } = tile;
  const [left, right, front, back] = tile.bounds;
  const step = compact ? 4.8 : 3.1;
  const nx = Math.ceil((right - left) / step);
  const nz = Math.ceil((back - front) / step);
  const pitch = nx + 1;
  const vertices = new Float32Array(pitch * (nz + 1) * 3);
  const colours = new Float32Array(vertices.length);
  const indices: number[] = [];
  const [sand, grass, forest, stone, peak] = (island.palette ?? region.palette).map(hex => new Color(hex));
  const colour = new Color();
  for (let j = 0; j <= nz; j++) {
    for (let i = 0; i <= nx; i++) {
      const k = (j * pitch + i) * 3;
      const x = mix(left, right, i / nx), z = mix(front, back, j / nz);
      vertices[k] = x - island.center[0];
      vertices[k + 1] = islandHeight(tile, x, z);
      vertices[k + 2] = z - island.center[1];
    }
  }
  for (let j = 0; j <= nz; j++) {
    for (let i = 0; i <= nx; i++) {
      const k = (j * pitch + i) * 3;
      const x = vertices[k] + island.center[0], z = vertices[k + 2] + island.center[1], y = vertices[k + 1];
      const dx = vertices[k + 1 + (i < nx ? 3 : 0)] - vertices[k + 1 - (i > 0 ? 3 : 0)];
      const dz = vertices[k + 1 + (j < nz ? pitch * 3 : 0)] - vertices[k + 1 - (j > 0 ? pitch * 3 : 0)];
      const slope = Math.hypot(dx, dz) / (step * 2);
      const speckle = noise(x * .1, z * .12, island.seed + 25);
      const fields = noise(x * .036, z * .039, island.seed);
      const rocky = smooth(.41, 1.25, slope + .24 * (fields - .4));
      const beach = 1 - smooth(1.7, 5.3 + 5.2 * fields, y + 4 * rocky);
      colour.copy(grass).lerp(forest, smooth(.19, .73, fields + .22 * speckle));
      colour.lerp(stone, Math.max(rocky, region.id === "alliance" ? .72 : 0));
      const summit = y / island.elevation + .11 * (fields - .44) - .065 * rocky;
      if (island.snow) colour.lerp(region.id === "reverse" ? snowTint : peak, smooth(island.snow, island.snow + .11, summit));
      if (region.id === "reverse") colour.lerp(peak, .36 * smooth(.26, .68, summit) * speckle);
      colour.lerp(sand, beach * (region.id === "reverse" ? .67 : 1));
      colour.multiplyScalar(.84 + .25 * speckle + .21 * fields).toArray(colours, k);
      if (i === nx || j === nz) continue;
      const a = k / 3, b = a + pitch, c = a + 1, d = b + 1;
      if (Math.max(vertices[a * 3 + 1], vertices[b * 3 + 1], vertices[c * 3 + 1], vertices[d * 3 + 1]) > -2.2) {
        indices.push(a, b, c, c, b, d);
      }
    }
  }
  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new BufferAttribute(vertices, 3));
  geometry.setAttribute("color", new BufferAttribute(colours, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

const snowTint = new Color("#ece1d3");
