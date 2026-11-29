import { CatmullRomCurve3, Vector3 } from "three";
import { chartRegions, merry, sailingWaypoints } from "@/data/world";
import { terrainHeight } from "@/lib/world-terrain";

export const sailingRoute = new CatmullRomCurve3(
  sailingWaypoints.map(([x, z]) => new Vector3(x, 0, z)),
);
sailingRoute.arcLengthDivisions = 640;
export const routeLength = sailingRoute.getLength();

export function auditRoute() {
  const clearance = Math.max(...chartRegions.map(region => region.clearance));
  const envelope = Math.hypot(merry.length, merry.width) / 2 + clearance;
  const location = new Vector3();
  let shallowest = -32;
  for (let d = 0; d <= routeLength + 2; d += 2) {
    sailingRoute.getPointAt(Math.min(1, d / routeLength), location);
    for (let radius = 0; radius <= envelope; radius += envelope / 4) {
      for (let i = 0; i < 24; i++) {
        const theta = i * Math.PI / 12;
        shallowest = Math.max(shallowest, terrainHeight(location.x + radius * Math.cos(theta), location.z + radius * Math.sin(theta)));
      }
    }
  }
  return { clearance, envelope, shallowest, navigable: shallowest <= -2.8 };
}
