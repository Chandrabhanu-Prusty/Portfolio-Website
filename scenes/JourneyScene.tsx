"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, useState } from "react";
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
import { auditRoute, routeLength, sailingRoute } from "./sailing-route";

type SceneProps = {
  active: boolean;
  compact: boolean;
  reduced: boolean;
  playing: boolean;
  view: WorldView;
  voyage: number;
  report: (status: WorldStatus) => void;
  onArrival: () => void;
};

const sun = new Vector3(-.57, .69, -.44).normalize();
const horizon = new Color("#a9ccd6");
const clay = new Color("#fff1cb");
const routeAudit = auditRoute();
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
  return {
    islands, material, plane, wake,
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
      plane.dispose();
      wake.dispose();
    },
  };
}

function WorldSurface(props: SceneProps) {
  const { compact, active, playing, reduced, view, voyage, report, onArrival } = props;
  const world = useMemo(() => buildWorld(compact), [compact]);
  const water = useRef<ShaderMaterial>(null);
  const activeLastFrame = useRef(false);
  const root = useRef<Group>(null);
  const renderer = useThree(state => state.gl);
  const invalidate = useThree(state => state.invalidate);
  const motion = useRef({
    time: 0, progress: 0, speed: 0, heading: 0, voyage: 0, docked: 0, lastWake: -1, wake: [] as WakePoint[],
    initialized: false, location: new Vector3(), tangent: new Vector3(), target: new Vector3(),
    eye: new Vector3(), focus: new Vector3(), tilt: new Euler(),
    frames: 0, samples: [] as number[], sampleTime: 0, reportTime: 0, wasPlaying: false,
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
  }, [active, invalidate, playing, reduced, view, voyage, world]);

  useEffect(() => () => { activeLastFrame.current = false; }, [active]);

  useFrame(({ camera, size, setDpr, viewport }, delta) => {
    if (!active || !root.current || !water.current) return;
    const state = motion.current;
    const dt = Math.min(delta, .18);
    const sailDelta = state.wasPlaying && activeLastFrame.current ? dt : 0;
    activeLastFrame.current = true;
    state.wasPlaying = playing;
    if (state.voyage !== voyage) {
      state.voyage = voyage;
      state.progress = state.speed = state.docked = 0;
      state.wake.length = 0;
      state.lastWake = state.time - 1;
      state.initialized = false;
    }
    if (playing && routeAudit.navigable) {
      const remaining = Math.max(0, routeLength - state.progress);
      state.speed = MathUtils.damp(state.speed, Math.min(32, Math.sqrt(remaining * 10)), 3.2, sailDelta);
      state.progress = remaining <= .12 ? routeLength : Math.min(routeLength, state.progress + state.speed * sailDelta);
      state.time += sailDelta;
      if (state.progress === routeLength) {
        state.docked += sailDelta;
        if (state.docked >= 4.5) onArrival();
      }
    }
    const t = state.progress / routeLength;
    sailingRoute.getPointAt(t, state.location);
    sailingRoute.getTangentAt(t, state.tangent);
    const yaw = Math.atan2(state.tangent.x, state.tangent.z);
    const turn = Math.atan2(Math.sin(yaw - state.heading), Math.cos(yaw - state.heading));
    if (!state.initialized || reduced) state.heading = yaw;
    else state.heading += turn * (1 - Math.exp(-4.8 * dt));

    const { x, z } = state.location;
    state.location.y = waveHeight(x, z, state.time) - .05;
    const hx = Math.sin(state.heading), hz = Math.cos(state.heading);
    const bow = waveHeight(x + hx * 6, z + hz * 6, state.time);
    const stern = waveHeight(x - hx * 6, z - hz * 6, state.time);
    const starboard = waveHeight(x + hz * 3.4, z - hx * 3.4, state.time);
    const port = waveHeight(x - hz * 3.4, z + hx * 3.4, state.time);
    root.current.position.copy(state.location);
    state.tilt.set(Math.atan2(stern - bow, 12), state.heading, Math.atan2(starboard - port, 6.8), "YXZ");
    root.current.rotation.copy(state.tilt);
    water.current.uniforms.time.value = state.time;

    if (playing && state.speed > 1 && state.time - state.lastWake > .12) {
      const wakeX = x - hx * 7, wakeZ = z - hz * 7;
      if (state.wake.length === wakeRows) state.wake.shift();
      state.wake.push({ x: wakeX, z: wakeZ, hx, hz, time: state.time, speed: state.speed });
      state.lastWake = state.time;
    }
    drawWake(world.wake, state.wake, state.time);

    const portrait = size.width / size.height < 1.05;
    const eye = state.eye, focus = state.focus;
    switch (view) {
      case "aerial":
        eye.set(portrait ? 440 : 370, portrait ? 880 : 630, portrait ? 945 : 690);
        focus.set(0, 4, -110);
        break;
      case "follow": {
        const side = portrait ? 35 : 31, ahead = portrait ? 13 : 20;
        eye.set(x + hx * ahead + hz * side, portrait ? 12.5 : 13, z + hz * ahead - hx * side);
        eye.y = Math.max(eye.y, terrainHeight(eye.x, eye.z) + 6);
        focus.set(x + hx * 2, portrait ? 5.5 : 5, z + hz * 2);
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
      const blend = 1 - Math.exp(-(view === "follow" && playing ? 5.4 : 3.7) * dt);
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
    if (playing || settling) invalidate();

    const host = renderer.domElement;
    state.frames++;
    host.setAttribute("data-frames", String(state.frames));
    host.setAttribute("data-progress", state.progress.toFixed(2));
    host.setAttribute("data-route", routeAudit.navigable ? "clear" : "blocked");
    host.setAttribute("data-view", view);
    host.setAttribute("data-settled", String(!settling || reduced));
    if (playing && sailDelta > 0 && state.frames > 2) {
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
    <directionalLight position={sun} color={clay} intensity={1.88} />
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
