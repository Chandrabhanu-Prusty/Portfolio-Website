const swell = [
  [.085, .049, 1.31, .39],
  [-.121, .113, 1.64, .24],
  [.205, .15, -2.1, .12],
  [.36, -.087, 2.37, .065],
] as const;

export function waveHeight(x: number, z: number, time: number) {
  let height = 0;
  for (const [fx, fz, drift, amplitude] of swell) {
    height += Math.sin(x * fx + z * fz + time * drift) * amplitude;
  }
  return height;
}

const decimal = (n: number) => Number.isInteger(n) ? n.toFixed(1) : String(n);
const formula = (x: string, z: string, time: string) => swell.map(([fx, fz, drift, amplitude]) =>
  `sin(${x} * (${decimal(fx)}) + ${z} * (${decimal(fz)}) + ${time} * (${decimal(drift)})) * ${decimal(amplitude)}`
).join(" + ");
const waves = `float waveHeight(vec2 p, float time) { return ${formula("p.x", "p.y", "time")}; }`;
const slopes = `vec2 waveSlopes(vec2 p, float time) {
  return ${swell.map(([fx, fz, drift, amplitude]) =>
    `vec2(${decimal(fx)}, ${decimal(fz)}) * ${decimal(amplitude)} * cos(dot(p, vec2(${decimal(fx)}, ${decimal(fz)})) + time * (${decimal(drift)}))`
  ).join(" + ")};
}`;

export const oceanVertex = `
  uniform float time;
  varying vec3 world;
  ${waves}
  void main() {
    world = (modelMatrix * vec4(position, 1.)).xyz;
    world.y += waveHeight(world.xz, time);
    gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.);
  }
`;

const noise = `
  float hash(vec2 p) {
    vec3 p3 = fract(vec3(p.xyx) * .1031);
    p3 += dot(p3, p3.yzx + 33.33);
    return fract((p3.x + p3.y) * p3.z);
  }
  float noise2(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3. - 2. * f);
    return mix(mix(hash(i), hash(i + vec2(1.,0.)), f.x),
      mix(hash(i + vec2(0.,1.)), hash(i + vec2(1.)), f.x), f.y);
  }
`;

export const oceanFragment = `
  uniform float time;
  uniform sampler2D seabed;
  uniform vec4 bounds;
  uniform vec3 deep, openSea, turquoise, shoal, foam, mist, sun;
  uniform float detail;
  varying vec3 world;
  ${slopes}
  ${noise}
  void main() {
    vec2 p = world.xz;
    vec2 uv = (p - bounds.xy) / bounds.zw;
    float floorY = texture2D(seabed, uv).r * 40. - 32.;
    float depth = max(0., world.y - floorY);
    float distanceToEye = length(cameraPosition - world);
    float nearDetail = 1. - smoothstep(160., 820., distanceToEye);
    vec3 view = normalize(cameraPosition - world);
    vec2 current = vec2(time * .42, -time * .24);
    float broad = noise2(p * .038 + current * .23);
    float swellA = sin(dot(p, vec2(.24, .58)) + .65 * time + broad * 2.4);
    float swellB = sin(dot(p, vec2(-.43, .29)) - .48 * time + broad * 1.8);
    float wind = swellA * .55 + swellB * .45;
    vec3 normal = vec3(0., 1., 0.);
    if (nearDetail > .01) {
      vec2 slope = waveSlopes(p, time);
      normal = normalize(vec3(-slope.x + .022 * wind, 1., -slope.y - .022 * wind));
    }
    float fresnel = pow(1. - clamp(dot(normal, view), 0., 1.), 3.);
    vec3 colour = mix(deep, openSea, .27 + .35 * broad + .09 * wind);
    colour = mix(colour, turquoise, 1. - smoothstep(2., 22., depth));
    colour = mix(colour, shoal, .69 * (1. - smoothstep(.2, 7., depth)));
    colour = mix(colour, mist * .78, .29 * fresnel);
    float glint = pow(max(0., dot(normal, normalize(view + sun))), 53.);
    colour += vec3(1., .77, .42) * glint * (.06 + .23 * nearDetail);
    float ripples = smoothstep(.42, .96, swellA * .65 + broad * .35) * (.008 + broad * .034) * (nearDetail * .75 + .25);
    ripples += smoothstep(.27, .69, world.y) * .025;
    if (detail > .5 && nearDetail > .01) {
      float cells = noise2(p * .39 + current * .8);
      float streak = sin(dot(p, vec2(.96, -.21)) + cells * 3.9 - time *.44);
      ripples += smoothstep(.86, 1., streak) * cells * .031 * nearDetail;
    }
    colour += vec3(.22, .66, .71) * ripples;
    if (depth < 12.) {
      float broken = noise2(p * .19 + current);
      float fringe = 1. - smoothstep(.26, 1.2 + broken * 1.65, depth);
      float wash = smoothstep(.67, .9, sin(depth * 1.45 - time * 1.55 + broken * 1.75));
      wash *= (1. - smoothstep(1.8, 10.8, depth)) * smoothstep(.22, .71, broken);
      colour = mix(colour, foam, clamp(fringe * (.20 + broken * .59) + wash * .42, 0., .92));
    }
    float haze = 1. - exp(-distanceToEye * .00017);
    colour = mix(colour, mist, haze);
    colour = mix(colour, mist, smoothstep(1900., 5100., distanceToEye));
    gl_FragColor = vec4(colour, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const skyVertex = `
  varying vec3 direction;
  void main() {
    direction = position;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`;
export const skyFragment = `
  uniform vec3 horizon, zenith, sunset, sun;
  varying vec3 direction;
  ${noise}
  void main() {
    vec3 ray = normalize(direction);
    float altitude = max(0., ray.y);
    float glow = pow(clamp(dot(ray, sun), 0., 1.), 8.);
    vec3 colour = mix(horizon, zenith, smoothstep(0., .76, altitude));
    colour = mix(colour, sunset, glow * .52);
    vec2 p = ray.xz / (.13 + altitude) * vec2(1.9, 3.3);
    float billow = noise2(p) * .56 + noise2(p * 2.1) * .29 + noise2(p * 5.2) * .15;
    float clouds = smoothstep(.55, .78, billow) * smoothstep(.015, .17, altitude);
    colour = mix(colour, vec3(.89, .94, .94), clouds * .7);
    gl_FragColor = vec4(colour, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export const wakeVertex = `
  attribute float opacity;
  varying vec2 pattern;
  varying float alpha;
  void main() {
    pattern = uv;
    alpha = opacity;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`;
export const wakeFragment = `
  varying vec2 pattern;
  varying float alpha;
  ${noise}
  void main() {
    float spread = abs(pattern.x - .5) * 2.;
    float cells = noise2(pattern * vec2(9., 41.));
    float shoulder = (spread - .73 + .15 * cells) * 5.8;
    float arms = exp(-shoulder * shoulder);
    float churn = exp(-pow(spread * 3.7, 2.)) * .67;
    float edge = 1. - smoothstep(.84, 1., spread);
    gl_FragColor = vec4(.75, .93, .94, alpha * edge * (arms + churn) * (.23 + .77 * cells));
    #include <colorspace_fragment>
  }
`;
