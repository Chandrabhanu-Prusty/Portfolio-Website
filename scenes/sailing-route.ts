import { CatmullRomCurve3, Vector3 } from "three";
import { chartRegions, merry, sailingWaypoints } from "@/data/world";
import { voyagePorts } from "@/data/voyage-ports";
import { terrainHeight } from "@/lib/world-terrain";

function curve(points: readonly (readonly [number, number])[]) {
  const path = new CatmullRomCurve3(points.map(([x, z]) => new Vector3(x, 0, z)));
  path.arcLengthDivisions = 640;
  return path;
}

// The original inspection route remains available for terrain regression checks.
export const sailingRoute = curve(sailingWaypoints);
export const routeLength = sailingRoute.getLength();
export const voyageLegs = voyagePorts.slice(1).map((port, index) => {
  const path = curve([voyagePorts[index].dock, ...port.via, port.dock]);
  const length = path.getLength();
  return { path, length, duration: Math.max(3.5, length / 103 + 1.6) };
});

export function auditRoute(path = sailingRoute) {
  const clearance = Math.max(...chartRegions.map(region => region.clearance));
  const envelope = Math.hypot(merry.length, merry.width) / 2 + clearance;
  const location = new Vector3();
  const length = path.getLength();
  const samples = Math.ceil(length / 2);
  const offsets = Array.from({ length: 97 }, (_, i) => {
    if (!i) return [0, 0];
    const theta = (i - 1) % 24 * Math.PI / 12;
    const radius = (1 + Math.floor((i - 1) / 24)) * envelope / 4;
    return [radius * Math.cos(theta), radius * Math.sin(theta)];
  });
  let shallowest = -32, at = [0, 0];
  for (let i = 0; i <= samples; i++) {
    path.getPointAt(i / samples, location);
    for (const [dx, dz] of offsets) {
      const height = terrainHeight(location.x + dx, location.z + dz);
      if (height > shallowest) {
        shallowest = height;
        at = [location.x, location.z];
      }
    }
  }
  return { clearance, envelope, shallowest, at, navigable: shallowest <= -2.8 };
}

export const voyageRouteAudits = () => voyageLegs.map(({ path }) => auditRoute(path));
