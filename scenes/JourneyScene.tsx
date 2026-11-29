"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import {
  BackSide, BufferAttribute, BufferGeometry, Color, DoubleSide, DynamicDrawUsage, Euler, Group, Material,
  MathUtils, Mesh, MeshLambertMaterial, Object3D, PlaneGeometry, ShaderMaterial, Texture, Vector3, Vector4,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { chartRegions, merry } from "@/data/world";
import type { WorldStatus, WorldView } from "@/data/world-views";
import { clamp, terrain, terrainHeight } from "@/lib/world-terrain";
import { oceanFragment, oceanVertex, skyFragment, skyVertex, wakeFragment, wakeVertex, waveHeight } from "@/shaders/journey-ocean";
import { atlasBounds, createIsland, createSeabed } from "./journey-terrain";
import { voyageLegs, voyageRouteAudits } from "./sailing-route";
import { voyagePorts } from "@/data/voyage-ports";
import { atPort, moving, type Voyage, type VoyagePhase } from "@/lib/voyage-controller";

type SceneProps = {
  active: boolean;
  compact: boolean;
  reduced: boolean;
  enabled: boolean;
  view: WorldView;
  controller: Voyage;
  phase: VoyagePhase;
  revision: number;
  labelHost: RefObject<HTMLDivElement | null>;
  report: (status: WorldStatus) => void;
};

const sun = new Vector3(-.57, .69, -.44).normalize();
const worldUp = new Vector3(0, 1, 0);
const halfFovTangent = Math.tan(MathUtils.degToRad(43 / 2));
const horizon = new Color("#a9ccd6");
const clay = new Color("#fff1cb");
const safeVoyage = voyageRouteAudits().every(audit => audit.navigable);
const anchors = voyagePorts.map(port => new Vector3(...port.label));
const atlasLanes = [0, -32, 32, -64, 64, -96] as const;
const harbourMarks = voyagePorts.flatMap(port => {
  for (let step = 10; step <= 18; step++) {
    const x = MathUtils.lerp(port.dock[0], port.shore[0], step / 10);
    const z = MathUtils.lerp(port.dock[1], port.shore[1], step / 10);
    const y = terrainHeight(x, z);
    if (y >= .7) return [{ id: port.id, x, y, z }];
  }
  return [];
});
const targets = Object.fromEntries(chartRegions.map(({ id, target }) => [id, target]));

function releaseModel(root: Object3D) {
  const materials = new Set<Material>();
  const textures = new Set<Texture>();
  root.traverse(object => {
    if (!(object instanceof Mesh)) return;
    object.geometry.dispose();
    for (const material of Array.isArray(object.material) ? object.material : [object.material]) materials.add(material);
  });
  for (const material of materials) {
    for (const prop of Object.values(material)) if (prop instanceof Texture) textures.add(prop);
    material.dispose();
  }
  const bitmaps = new Set<ImageBitmap>();
  for (const texture of textures) {
    if (typeof ImageBitmap !== "undefined" && texture.image instanceof ImageBitmap) bitmaps.add(texture.image);
    texture.dispose();
  }
  bitmaps.forEach(bitmap => bitmap.close());
}

function GoingMerry({ report }: Pick<SceneProps, "report">) {
  const [model, setModel] = useState<Group | null>(null);
  const invalidate = useThree(state => state.invalidate);

  useEffect(() => {
    const abort = new AbortController();
    let ship: Group | undefined;
    const loader = new GLTFLoader();
    async function load() {
      const response = await fetch(merry.url, { signal: abort.signal });
      if (!response.ok) throw new Error("Going Merry is unavailable");
      const buffer = await response.arrayBuffer();
      abort.signal.throwIfAborted();
      const { scene } = await loader.parseAsync(buffer, "");
      if (abort.signal.aborted) {
        releaseModel(scene);
        return;
      }
      ship = scene;
      setModel(scene);
      report("ready");
      invalidate();
    }
    void load().catch(() => { if (!abort.signal.aborted) report("model-error"); });
    return () => {
      abort.abort();
      if (ship) releaseModel(ship);
    };
  }, [invalidate, report]);

  const scale = merry.length / 6.638;
  return model && <group rotation-y={-Math.PI / 2} scale={scale}>
    <primitive object={model} position={[1.441, .61, .902]} />
  </group>;
}

const wakeRows = 48;
type WakePoint = { x: number; z: number; hx: number; hz: number; time: number; speed: number };

function createWake() {
  const geometry = new BufferGeometry();
  const position = new BufferAttribute(new Float32Array(wakeRows * 6), 3).setUsage(DynamicDrawUsage);
  const opacity = new BufferAttribute(new Float32Array(wakeRows * 2), 1).setUsage(DynamicDrawUsage);
  const uv = new BufferAttribute(new Float32Array(wakeRows * 4), 2);
  const indices: number[] = [];
  for (let i = 0; i < wakeRows; i++) {
    uv.setXY(i * 2, 0, i / (wakeRows - 1));
    uv.setXY(i * 2 + 1, 1, i / (wakeRows - 1));
    const a = i * 2;
    if (i < wakeRows - 1) indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
  }
  geometry.setAttribute("position", position);
  geometry.setAttribute("opacity", opacity);
  geometry.setAttribute("uv", uv);
  geometry.setIndex(indices);
  geometry.setDrawRange(0, 0);
  return geometry;
}

function drawWake(geometry: BufferGeometry, points: WakePoint[], time: number) {
  const count = points.length;
  const { position, opacity } = geometry.attributes;
  for (let i = 0; i < count; i++) {
    const { x, z, hx, hz, time: stamp, speed } = points[count - 1 - i];
    const age = time - stamp;
    const width = .9 + age * 2.1;
    const alpha = .63 * clamp(speed / 22) * clamp(1 - age / 4.45);
    for (let side = 0; side < 2; side++) {
      const offset = width * (2 * side - 1);
      const px = x + hz * offset, pz = z - hx * offset;
      position.setXYZ(i * 2 + side, px, waveHeight(px, pz, time) + .23, pz);
      opacity.setX(i * 2 + side, alpha);
    }
  }
  geometry.setDrawRange(0, Math.max(0, count - 1) * 6);
  position.needsUpdate = opacity.needsUpdate = true;
}

function buildWorld(compact: boolean) {
  const islands = terrain.map(tile => ({ tile, geometry: createIsland(tile, compact) }));
  const material = new MeshLambertMaterial({ vertexColors: true });
  material.onBeforeCompile = shader => {
      shader.vertexShader = shader.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 ground;")
        .replace("#include <begin_vertex>", "#include <begin_vertex>\nground = (modelMatrix * vec4(position, 1.)).xyz;");
      shader.fragmentShader = shader.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec3 ground;")
        .replace("#include <color_fragment>", `#include <color_fragment>
          float grains = sin(ground.x * 1.81 + sin(ground.z * 1.49) * 2.) * cos(ground.z * 1.24 - ground.y * .91);
          float stripes = sin(ground.y * .75 + sin(ground.x * .11) * 1.65 + ground.z * .08);
          float streaks = sin(ground.x * .22 + ground.z * .4 + sin(ground.y * .22) * 2.4);
          diffuseColor.rgb *= 1. + .05 * grains + .058 * stripes + .071 * streaks;`);
    };
  const bed = createSeabed(compact);
  const plane = new PlaneGeometry(1850, 1500, compact ? 94 : 164, compact ? 80 : 136)
    .rotateX(-Math.PI / 2).translate(0, 0, -110);
  const points = plane.attributes.position;
  const expand = (position: number, edge: number) => position + Math.sign(position) *
    8600 * clamp((Math.abs(position) / edge - .83) / .17) ** 4;
  for (let index = 0; index < points.count; index++) {
    points.setX(index, expand(points.getX(index), 925));
    points.setZ(index, expand(points.getZ(index) + 110, 750) - 110);
  }
  const wake = createWake();
  const beaconStone = new MeshLambertMaterial({ color: "#e0cba2" });
  const beaconRoof = new MeshLambertMaterial({ color: "#a64f36" });
  const beaconLight = new MeshLambertMaterial({ color: "#f4b655", emissive: "#893f18" });
  return {
    islands, material, plane, wake, beaconStone, beaconRoof, beaconLight,
    ocean: {
      time: { value: 0 },
      seabed: { value: bed },
      bounds: { value: new Vector4(...atlasBounds) },
      deep: { value: new Color("#073c60") },
      openSea: { value: new Color("#1d6482") },
      turquoise: { value: new Color("#149e9b") },
      shoal: { value: new Color("#79ceab") },
      foam: { value: new Color("#e0f5ee") },
      mist: { value: horizon },
      sun: { value: sun },
      detail: { value: compact ? 0 : 1 },
    },
    sky: {
      horizon: { value: horizon },
      zenith: { value: new Color("#548eb7") },
      sunset: { value: clay },
      sun: { value: sun },
    },
    dispose() {
      for (const { geometry } of islands) geometry.dispose();
      bed.dispose();
      material.dispose();
      beaconStone.dispose();
      beaconRoof.dispose();
      beaconLight.dispose();
      plane.dispose();
      wake.dispose();
    },
  };
}

function placeLabels(host: HTMLDivElement, camera: import("three").Camera, width: number, height: number, index: number, inspect: boolean, hudActive: boolean, point: Vector3) {
  const occupied: { x: number; y: number; width: number }[] = [];
  for (let j = -1; j < anchors.length; j++) {
    if (j === index) continue;
    const i = j < 0 ? index : j;
    const anchor = anchors[i];
    const node = host.children[i] as HTMLElement;
    point.copy(anchor).project(camera);
    const anchorX = (point.x * .5 + .5) * width;
    const anchorY = (.5 - point.y * .5) * height;
    const scale = inspect ? 1 : clamp(1.12 - camera.position.distanceTo(anchor) / 1500, .75, 1.05);
    const labelWidth = (voyagePorts[i].name.length * (width < 600 ? 6.8 : 8) + 26) * scale;
    const x = inspect ? clamp(anchorX, labelWidth / 2 + 5, width - labelWidth / 2 - 5) : anchorX;
    let visible = point.z < 1 && point.z > -1 && anchorX > 0 && anchorX < width
      && x >= labelWidth / 2 + 5 && x <= width - labelWidth / 2 - 5;
    if (visible && hudActive && width >= 768 && x - labelWidth / 2 < Math.min(width * .43, 560)) {
      visible = false;
    }
    if (visible && !inspect) {
      for (let sample = 1; sample < 10 && visible; sample++) {
        point.lerpVectors(camera.position, anchor, sample / 10);
        visible = point.y > terrainHeight(point.x, point.z) + 1;
      }
    }
    const lane = visible && (inspect ? atlasLanes : [0]).find(offset => {
      const y = anchorY + offset;
      return y > 27 && y < height - 36
        && !occupied.some(other => Math.abs(other.y - y) < 31 && Math.abs(other.x - x) < (other.width + labelWidth) / 2 + 4);
    });
    node.hidden = lane === false || lane === undefined;
    if (lane !== false && lane !== undefined) {
      const y = anchorY + lane;
      occupied.push({ x, y, width: labelWidth });
      node.toggleAttribute("data-stem-up", lane > 0);
      node.style.setProperty("--stem-length", `${Math.ceil(Math.abs(lane) + 8)}px`);
      node.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-100%) scale(${scale.toFixed(2)})`;
    }
  }
}

function WorldSurface(props: SceneProps) {
  const { compact, active, enabled, reduced, view, controller, phase, revision, labelHost, report } = props;
  const world = useMemo(() => buildWorld(compact), [compact]);
  const water = useRef<ShaderMaterial>(null);
  const activeLastFrame = useRef(false);
  const root = useRef<Group>(null);
  const renderer = useThree(state => state.gl);
  const invalidate = useThree(state => state.invalidate);
  const motion = useRef({
    time: 0, heading: 0, revision: -1, lastWake: -1, wake: [] as WakePoint[],
    initialized: false, location: new Vector3(), tangent: new Vector3(), target: new Vector3(),
    eye: new Vector3(), focus: new Vector3(), tilt: new Euler(),
    forward: new Vector3(), right: new Vector3(), up: new Vector3(), berthFromEye: new Vector3(),
    frames: 0, samples: [] as number[], sampleTime: 0, labelAge: 1, labelWidth: 0, labelHeight: 0, labelView: "", labelIndex: -1, projected: new Vector3(), ticking: false,
  });

  useEffect(() => () => world.dispose(), [world]);

  useEffect(() => {
    const lost = (event: Event) => {
      event.preventDefault();
      report("context-lost");
    };
    renderer.domElement.addEventListener("webglcontextlost", lost);
    return () => renderer.domElement.removeEventListener("webglcontextlost", lost);
  }, [renderer, report]);

  useEffect(() => {
    if (active) invalidate();
  }, [active, invalidate, controller, enabled, phase, reduced, revision, view, world]);

  useEffect(() => () => { activeLastFrame.current = false; }, [active]);

  useFrame(({ camera, size, setDpr, viewport }, delta) => {
    if (!active || !root.current || !water.current) return;
    const state = motion.current;
    const dt = Math.min(delta, .1);
    const advance = activeLastFrame.current ? dt : 0;
    const previous = controller.snapshot();
    const clock = enabled && !reduced && !previous.paused && previous.phase !== "idle" && previous.phase !== "completed";
    const elapsed = activeLastFrame.current && state.ticking && clock ? delta : 0;
    state.ticking = clock;
    activeLastFrame.current = true;
    const currentLeg = voyageLegs[previous.index - 1];
    if (enabled && safeVoyage && !reduced) controller.tick(elapsed, currentLeg?.duration ?? 0);
    const current = controller.snapshot();
    const inTransit = moving(current.phase);
    const port = voyagePorts[current.index];
    const leg = voyageLegs[current.index - 1];
    const ambient = enabled && !reduced && (atPort(current.phase) || (inTransit && !current.paused));
    if (ambient) state.time += advance;
    const jumped = state.revision !== current.revision;
    if (jumped) {
      state.revision = current.revision;
      state.wake.length = 0;
      state.lastWake = state.time - 1;
    }
    const progress = controller.progress;
    if (inTransit && leg) {
      leg.path.getPointAt(progress, state.location);
      leg.path.getTangentAt(progress, state.tangent);
    } else {
      state.location.set(port.dock[0], 0, port.dock[1]);
      if (leg) leg.path.getTangentAt(1, state.tangent);
      else state.tangent.set(.4, 0, .9);
    }
    const speed = controller.speedFraction * (leg ? leg.length / Math.max(1, leg.duration - 1.6) : 0);
    const yaw = Math.atan2(state.tangent.x, state.tangent.z);
    const turn = Math.atan2(Math.sin(yaw - state.heading), Math.cos(yaw - state.heading));
    if (!state.initialized || reduced || jumped) state.heading = yaw;
    else state.heading += turn * (1 - Math.exp(-4.8 * dt));

    const { x, z } = state.location;
    state.location.y = waveHeight(x, z, state.time) - .05;
    const hx = Math.sin(state.heading), hz = Math.cos(state.heading);
    const bow = waveHeight(x + hx * 6, z + hz * 6, state.time);
    const stern = waveHeight(x - hx * 6, z - hz * 6, state.time);
    const starboard = waveHeight(x + hz * 3.4, z - hx * 3.4, state.time);
    const portWave = waveHeight(x - hz * 3.4, z + hx * 3.4, state.time);
    root.current.position.copy(state.location);
    state.tilt.set(Math.atan2(stern - bow, 12), state.heading, Math.atan2(starboard - portWave, 6.8), "YXZ");
    root.current.rotation.copy(state.tilt);
    water.current.uniforms.time.value = state.time;

    if (inTransit && !current.paused && speed > 1 && state.time - state.lastWake > .12) {
      const wakeX = x - hx * 7, wakeZ = z - hz * 7;
      if (state.wake.length === wakeRows) state.wake.shift();
      state.wake.push({ x: wakeX, z: wakeZ, hx, hz, time: state.time, speed });
      state.lastWake = state.time;
    }
    drawWake(world.wake, state.wake, state.time);

    const portrait = size.width < 560 || size.width / size.height < 1.05;
    const eye = state.eye, focus = state.focus;
    switch (view) {
      case "aerial":
        eye.set(portrait ? 440 : 370, portrait ? 880 : 630, portrait ? 945 : 690);
        focus.set(0, 4, -110);
        break;
      case "follow": {
        const side = portrait ? 34 : 36, ahead = -31;
        eye.set(x + hx * ahead + hz * side, portrait ? 23 : 20, z + hz * ahead - hx * side);
        focus.set(x + hx * 10, 7, z + hz * 10);
        if (atPort(current.phase) || current.phase === "approaching") {
          const arrival = atPort(current.phase) ? 1 : MathUtils.smoothstep(progress, .86, 1);
          const [px, py, pz] = port.eye;
          const [fx, fy, fz] = port.focus;
          const factor = portrait ? 1.18 : 1.07;
          eye.set(MathUtils.lerp(eye.x, fx + (px - fx) * factor, arrival),
            MathUtils.lerp(eye.y, py * factor, arrival), MathUtils.lerp(eye.z, fz + (pz - fz) * factor, arrival));
          const bearing = Math.atan2(fz - pz, fx - px);
          const sideSpace = portrait ? 0 : 37;
          focus.set(MathUtils.lerp(focus.x, fx + Math.sin(bearing) * sideSpace, arrival),
            MathUtils.lerp(focus.y, fy, arrival), MathUtils.lerp(focus.z, fz - Math.cos(bearing) * sideSpace, arrival));
        }
        eye.y = Math.max(eye.y, terrainHeight(eye.x, eye.z) + 6);
        if (atPort(current.phase)) {
          // Keep the hull clear of the lower crop and leave the log its left-hand space.
          const { forward, right, up, berthFromEye } = state;
          forward.subVectors(focus, eye).normalize();
          right.crossVectors(forward, worldUp).normalize();
          up.crossVectors(right, forward);
          berthFromEye.set(x, 5, z).sub(eye);
          const vertical = Math.max(1, berthFromEye.dot(forward)) * halfFovTangent;
          const horizontal = vertical * size.width / size.height;
          const sx = berthFromEye.dot(right) / horizontal;
          const sy = berthFromEye.dot(up) / vertical;
          focus.addScaledVector(right, (sx - clamp(sx, portrait ? -.55 : .14, .64)) * horizontal);
          focus.addScaledVector(up, (sy - clamp(sy, -.45, .36)) * vertical);
        }
        break;
      }
      case "passage":
        eye.set(-14, portrait ? 136 : 93, portrait ? 227 : 194);
        focus.set(targets.reverse[0], 39, targets.reverse[1] - 45);
        break;
      case "shore":
        eye.set(portrait ? -107 : -137, portrait ? 83 : 64, portrait ? -9 : -30);
        focus.set(targets.dawn[0] + 15, 9, targets.dawn[1] - 2);
        break;
      default:
        eye.set(-35, portrait ? 1360 : 660, portrait ? 1030 : 695);
        focus.set(-4, 6, -110);
    }

    if (reduced || !state.initialized) {
      camera.position.copy(eye);
      state.target.copy(focus);
      state.initialized = true;
    } else {
      const blend = 1 - Math.exp(-(view === "follow" && inTransit ? 4.5 : 3.3) * dt);
      camera.position.lerp(eye, blend);
      camera.position.y = Math.max(camera.position.y, terrainHeight(camera.position.x, camera.position.z) + 5);
      state.target.lerp(focus, blend);
    }
    camera.lookAt(state.target);
    const settling = camera.position.distanceToSquared(eye) + state.target.distanceToSquared(focus) > .22;
    if (!settling) {
      camera.position.copy(eye);
      state.target.copy(focus);
      camera.lookAt(focus);
    }
    camera.updateMatrixWorld();
    const labels = labelHost.current;
    state.labelAge += advance;
    if (labels && (state.labelAge >= .075 || jumped || state.labelWidth !== size.width
      || state.labelHeight !== size.height || state.labelView !== view || state.labelIndex !== current.index)) {
      placeLabels(labels, camera, size.width, size.height, current.index, view === "overview" || view === "aerial", atPort(current.phase), state.projected);
      state.labelAge = 0;
      state.labelWidth = size.width;
      state.labelHeight = size.height;
      state.labelView = view;
      state.labelIndex = current.index;
    }
    if (ambient || settling || (!current.paused && inTransit && enabled && !reduced)) invalidate();

    const host = renderer.domElement;
    state.frames++;
    host.setAttribute("data-frames", String(state.frames));
    host.setAttribute("data-progress", (leg ? progress * leg.length : 0).toFixed(2));
    host.setAttribute("data-position", `${x.toFixed(2)},${z.toFixed(2)}`);
    host.setAttribute("data-heave", state.location.y.toFixed(3));
    host.setAttribute("data-speed", speed.toFixed(2));
    host.setAttribute("data-elapsed", controller.elapsed().toFixed(3));
    host.setAttribute("data-route", safeVoyage ? "clear" : "blocked");
    labels?.parentElement?.style.setProperty("--leg-progress", `${(progress * 100).toFixed(1)}%`);
    host.setAttribute("data-view", view);
    host.setAttribute("data-settled", String(!settling || reduced));
    if (ambient && advance > 0 && state.frames > 2) {
      state.samples.push(delta * 1000);
      state.sampleTime += delta;
      if (state.sampleTime >= 2) {
        const sorted = state.samples.sort((a, b) => a - b);
        const mean = state.sampleTime * 1000 / sorted.length;
        host.setAttribute("data-performance", JSON.stringify({
          meanMs: Math.round(mean),
          p95Ms: Math.round(sorted[Math.ceil(sorted.length * .95) - 1]),
          dpr: viewport.dpr,
          ...renderer.info.render,
        }));
        const ceiling = Math.min(compact ? 1.05 : 1.45, window.devicePixelRatio);
        const next = mean > 29 ? Math.max(.65, viewport.dpr - .18)
          : mean < 19 ? Math.min(ceiling, viewport.dpr + .1) : viewport.dpr;
        if (Math.abs(next - viewport.dpr) > .01) setDpr(next);
        state.samples.length = 0;
        state.sampleTime = 0;
      }
    }
  });

  return <>
    <fogExp2 attach="fog" args={[horizon, .00039]} />
    <hemisphereLight args={["#ffefd9", "#55737a", 1.68]} />
    <directionalLight position={sun} color={clay} intensity={phase === "completed" || (atPort(phase) && controller.snapshot().index === voyagePorts.length - 1) ? 2.35 : 1.88} />
    <mesh renderOrder={2}>
      <sphereGeometry args={[4400, 24, 12]} />
      <shaderMaterial side={BackSide} depthWrite={false} uniforms={world.sky} vertexShader={skyVertex} fragmentShader={skyFragment} />
    </mesh>
    <mesh geometry={world.plane} renderOrder={1} frustumCulled={false}>
      <shaderMaterial ref={water} uniforms={world.ocean} vertexShader={oceanVertex} fragmentShader={oceanFragment} />
    </mesh>
    {world.islands.map(({ tile, geometry }) => <mesh
      key={tile.id} position={[tile.island.center[0], 0, tile.island.center[1]]} geometry={geometry}
      material={world.material}
    />)}
    <mesh geometry={world.wake} frustumCulled={false} renderOrder={4}>
      <shaderMaterial transparent side={DoubleSide} depthWrite={false} vertexShader={wakeVertex} fragmentShader={wakeFragment} />
    </mesh>
    {harbourMarks.map((mark, index) => <group key={mark.id} position={[mark.x, mark.y, mark.z]}>
      <mesh position-y={2} material={world.beaconStone}><cylinderGeometry args={[1.05, 1.45, 4, 7]} /></mesh>
      <mesh position-y={4.2} material={index === 0 ? world.beaconLight : world.beaconRoof}>
        <coneGeometry args={[1.25, 1.4, 7]} />
      </mesh>
    </group>)}
    <group ref={root}><GoingMerry report={report} /></group>
  </>;
}

export default function JourneyScene(props: SceneProps) {
  const [quality] = useState(() => Math.min(window.devicePixelRatio, props.compact ? .89 : 1.15));
  return <Canvas
    aria-hidden="true" flat dpr={quality} frameloop={props.active ? "demand" : "never"}
    gl={{ antialias: false, powerPreference: "high-performance" }}
    camera={{ fov: 43, near: 1, far: 13000 }}
  >
    <WorldSurface {...props} />
  </Canvas>;
}
