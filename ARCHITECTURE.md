# Architecture

## Phase 00 boundary
Next.js App Router, React 19, strict TypeScript and Tailwind 4. `/` is server-rendered semantic HTML with no custom client boundary. No WebGL, animation engine or global provider is imported into the initial page. System fonts avoid build-time network requests. Do not interpret installed packages as implemented features.

## Structure
- app/: routing, layouts, metadata, global design tokens.
- components/: reusable accessible UI primitives.
- sections/: chapter content composition, server components by default.
- scenes/: future client-only R3F canvas, world, camera and islands.
- animations/: future GSAP timelines and ownership contracts.
- shaders/: future cel-shaded ocean and atmospheric programs.
- hooks/: future browser capability and reduced-motion subscriptions.
- stores/: future Zustand interaction preferences, not duplicated content.
- data/: typed, runtime-validated education, experience, achievements, projects, characters, skills, profile and journey records.
- types/content.ts: Zod schemas and inferred TypeScript types.
- lib/journey.ts: deterministic content-to-route normalization.
- tests/: browser smoke, accessibility basics and content invariants.

## Content and route contract
Stable IDs join projects to characters and evidence to projects. Owner-provided means supplied by the owner, not independently verified. Proposed and needs-verification records remain unpublished. Dates carry day/month/year precision; unknown dates stay absent. Repository creation, push and release timestamps are separate from actual project milestones. No guessed URLs or contributions. A normalized journey derives dated public records, excludes unverified claims, and allows explicit title/date/order/visibility overrides. Unknown-date records remain available in content but create no automatic stop. Scene code consumes normalized stops; it must never switch on project names. Add an asset/model registry separately once licensed models exist.

## Animation ownership, future phases
GSAP + ScrollTrigger own cinematic progress and camera targets. Use scoped useGSAP, register plugins in client lifecycle, revert on unmount and refresh after layout changes. R3F owns rendering and useFrame; it reads GSAP-controlled target values, never competes for the same transform. Motion owns ordinary UI transitions/gestures in separate elements. CSS handles static states. Lenis is opt-in only after measuring benefit, with one synchronized ticker and proper cleanup. No multiple engines on one property. Native scrolling is the baseline.

## Progressive enhancement
Future WebGL must sit behind a small client boundary with dynamic import and SSR disabled inside that boundary. Keep content in server HTML outside canvas. Test WebGL support, loading/error/context loss and offer a static readable fallback. Reduced-motion disables scrub, parallax and automatic camera travel; manual navigation remains. Mobile uses lower DPR, simpler assets and a static fallback when needed. Pause offscreen work, dispose textures/geometries and avoid React state per frame. Do not mount canvases or Lenis globally before needed.

## Compatibility
React/ReactDOM are paired; Fiber 9 is the documented React 19 pairing (https://r3f.docs.pmnd.rs/getting-started/installation). npm resolves peer dependencies normally. See package-lock.json for exact versions. No forced resolutions, Anime.js, third-party scripts or credentials. No network requests are required to build the app after npm installation.

## Phase 01 implementation
Server-rendered sections/Voyage.tsx composes the chapter sequence. data/catalog.ts joins public snapshot facts with creative mappings for the chapter and recruiter views. Navigation, Featured and Archive own local browser state. Motion handles project-control press feedback. Static scene regions expose data-scene attributes for future enhancements.

## Transmission lifecycle
A homepage-only prepaint check admits fresh sessions with normal motion and no fragment or history traversal. A native full-screen dialog provides focus containment and Escape. GSAP is imported for active playback and owns one scoped timeline. Visibility changes pause media and progress. Cleanup releases media, restores scrolling and returns focus. Public text and navigation are server rendered. A bounded CSS curtain fails open when hydration stalls.

## Romance Dawn scene

RomanceDawn is server-rendered. It reads data/crew.ts for identity, role, ability, effect color and type, depth, hit ellipse, transformation scale and landscape/portrait placements. Each placement is a horizontal anchor, ground height and figure height in percentages of the crew stage. data/crew-art.json stores each form's URL, intrinsic dimensions and measured foot position. Reusable CrewLayer figures translate their own foot point onto the stage anchor and draw at intrinsic aspect ratio. The drop shadow shares that ground point. Outer layers ignore pointer events. Only the inset silhouette targets can receive hits. There are no inert controls in the tab order.

SceneEntrance is the client enhancement boundary. It observes layer load failure and selects the complete painting, and listens for the intro's voyage:arrived event. GSAP animates only the chapter heading, reverts on disposal and skips reduced motion. UI links keep native navigation. The crew list and headings are readable with scripting disabled. The stage reserves a single effects surface. Phase 03C can use the declared normal, proximity, reveal, powered and returning states, mapping pointer, keyboard and touch to one controller and using each powered form's own foot transform. Powered artwork is absent from the initial asset requests.

## Phase 03C character interactions

RomanceDawn supplies the server-rendered artwork and buttons. CrewController enables the buttons after hydration, manages one selected crew member and shares a per-URL decode promise cache. Normal-form alpha silhouettes determine hit order through native SVG fill hit testing and the existing CSS depth order. Keyboard buttons use the same controller. Normal reads and navigation remain available without hydration.

AwakeningLayers gives both images a common SVG coordinate system, 100 units per normal-form height. A single irregular, feathered disc cuts a hole in the normal form and admits the powered form at the same location. Pointer coordinates pass through the inverse screen transform. The powered image is registered at its own aspect ratio and foot position. General Franky's four horizontal mask bands can advance independently. SVG masks are bounded to the union of the two forms.

CrewReveal owns cancellable GSAP hold, tracking, awakening and release tweens. The input controller invalidates pending image decodes on leave. A late download cannot resurrect an abandoned interaction. Each actor can finish its release while the new actor starts. A static powered pose uses no continuous effect animation. Visibility loss, intro focus, navigation and unmount release the artwork and listeners. Reduced motion completes state changes immediately.

data/awakening.ts contains timings, sweep axes, origin, easing and authored ink paths for each ability. One layer of ink passes behind the silhouette and another passes in front. SVG paths exist during an interaction and are removed after release. Motion retains ownership of existing interface feedback. No renderer or animation library shares a character transform.

### Phase 03C file inventory

| Change | Files |
|---|---|
| New interaction code | components/CrewController.tsx, components/AwakeningLayers.tsx, animations/CrewReveal.ts |
| New authored effects and silhouette data | data/awakening.ts, data/crew-silhouettes.json |
| Scene integration, styling and anchor calibration | components/RomanceDawn.tsx, app/romance-dawn.css, data/crew.ts |
| New browser coverage | tests/awakening.spec.ts |
| Updated project guides | ARCHITECTURE.md, ASSETS.md, DESIGN.md, ROADMAP.md |

## Phase 03D and 03E scene motion

SceneEntrance drives the ship, ocean, and sky haze with a single GSAP ticker. The ship wrapper owns the deck, flag, crew, shadows, and reflection coordinates. Desktop pointer displacement is limited to ±5 px horizontally and ±3 px vertically, with 150 ms exponential smoothing. Ship rotation peaks at 0.22° on desktop and 0.075° on touch, with a 1.25 px vertical swell. Overscan covers the moving edges. Text and navigation remain in viewport coordinates. Haki retains the pointer in screen space and uses the current inverse SVG matrix after every camera update, including when the pointer is still.

dawnPaint uses two bounded Canvas 2D surfaces, sharing the same ticker. The ocean renderer offsets only rows below the painted horizon. An optional desktop sky pass drifts source pixels within their existing plane. Flag strips move about the left edge. ResizeObserver supplies dimensions. Backing widths cap at 1152 px on desktop and 720 px on touch, devices reporting limited resources, or under sustained frame pressure, with target drawing intervals of 33 and 55 ms. Offscreen visibility, replay, reduced motion, and the pause control suspend painting. CSS layers support static and missing-context rendering. Missing ocean or deck art selects the complete painting.

The intro arrival event starts a short GSAP heading and footer settlement. Existing native links retain immediate access to chapters. The deck dissolves visually into The Captain through a short tonal gradient.

### Phase 03D and 03E file inventory

- New painting code in animations/dawnPaint.ts and verification in tests/living-deck.spec.ts.
- Scene lifecycle, painting and shared geometry in components/SceneEntrance.tsx, components/RomanceDawn.tsx and app/romance-dawn.css.
- Screen-space Haki tracking in animations/CrewReveal.ts and components/CrewController.tsx.
- Scene art, behavior and phase records in ASSETS.md, DESIGN.md, ARCHITECTURE.md and ROADMAP.md.

Local Chromium development measurements over three seconds were approximately 10 frame callbacks and 5 ocean paints per second at 1440 × 900, and 48 callbacks and 15 paints per second at 390 × 844 using touch emulation. Both runs selected lighter painting. These measurements describe the local test host. Desktop smoothness and physical-device performance remain open.

## Phase 04A · About

AboutCaptain is a server-rendered section at the existing #about anchor. Its CaptainLog reads the shared profile and public experience records. CaptainPoster owns the native dialog and focus restoration. Its anchor points to the original artwork as a fallback. Next Image supplies appropriately sized renditions. A chapter stylesheet owns the parchment, layout and optional motion. Phase 04B can replace the visual surfaces and add a dossier while retaining the content and chapter anchor.

## Phase 04B–04E · Cabin interaction

AboutCaptain renders the cabin and entry content on the server. CaptainLogbook adds directional GSAP paper turns, a native entry selector and previous and next controls. Reduced motion displays the selected entry directly. Without JavaScript the four entries remain in document order. CaptainPoster keeps its native modal and original PNG anchor fallback. The native dossier disclosure provides the same ResumeActions as Recruiter Mode. The local PDF is checked once at module initialization so the routes remain prerenderable. Missing or malformed local PDF markers select a forthcoming state.

Cabin light uses a CSS view timeline and pointer offsets limited to the dust layer. The journal cleans up its GSAP context and cabin event listeners. The scroll-linked atmosphere has no continuous render loop. Canvas and WebGL remain outside this chapter.

## Phase 05B–05D · World foundation

GrandLine renders the chapter heading, six-region descriptions and existing normalized education and career ledger on the server. JourneyWorld observes intersection and document visibility, probes WebGL 2 and mounts the dynamic JourneyScene client bundle on first visible entry. It preserves the Canvas when out of view and suspends its frame loop. Missing WebGL, a context loss or model failure have independent fallback states. A context loss releases the interrupted Canvas and offers a fresh view. Mobile uses smaller buffers, fewer surface samples and simpler shading. Demand rendering stops at rest and resumes for camera settling and explicit sailing. Reduced motion switches cameras directly. Resize and display density remain bounded by a measured-frame DPR controller.

`data/world.ts` defines world positions, elongated landforms, regional palettes, peaks, shelf depth, coves, camera targets and clearance. `lib/world-terrain.ts` evaluates rotated radial coastline masks with seeded low-frequency lobes, Gaussian harbour carving, octave-scale value noise and weighted ridges. Reverse Mountain uses paired independent landmasses with a sea corridor. Engineering Kingdom blends toward an interior terrace. A grid generates indexed topography with smooth normals and mixes sand, vegetation, rock and snow by slope and relative elevation. Adjacent islands can share an underwater plateau. A single-channel, world-space seabed atlas samples the same height function for aquatic colour and foam. The ocean uses shared JS/GLSL trigonometric swell, warm specular highlights, moving coast wash and a distant horizon. Land materials share one renderer material with fine world-space strata.

Going Merry and the wake live inside the single Fiber Canvas. GLTFLoader reads the local preview with abortable fetch. A parent group defines the ship’s scale, yaw and hull waterline. Forward and lateral wave samples provide pitch and roll. The route is arc-length sampled Catmull–Rom with timed acceleration and braking. The clearance audit samples seabed under a hull envelope plus a margin through the passage and along the approaches. Route time and camera damping are delta-based. Wake vertices follow sampled stern positions, spread and decay, and use the same water function. The view menu sets an R3F camera target. Native scrolling remains independent from the scene. GSAP ScrollTrigger remains available for later cinematic choreography.

Going Merry remains the ship in the 3D experience. For Phase 05E extend existing region data and place landmarks against terrain coordinates, following visual approval. Phase 06 can map confirmed milestone IDs to positions and targets without changing the public content join or terrain generator.

The demo covers 1,149 world units between the Dawn and East Blue approaches, through Reverse Mountain and toward Engineering Kingdom. The route audit samples in two-unit intervals using the 19.84-unit radial envelope around the center of Going Merry. The shallowest sampled seabed is 6.00 units below sea level. The radial envelope includes the largest configured land margin of 10 units.

Local production Chromium 159 validation used an Intel Core i5-9300H and Intel UHD 630 over ANGLE D3D11. A desktop atlas pass at 1440 × 1040 measured a 17 ms mean and 18 ms p95 frame interval, at DPR 1.00, 32 draw calls and about 292,000 triangles. A 390 px-wide mobile-emulated follow pass measured a 17 ms mean and 18 ms p95, at DPR 1.05, 13 draw calls and about 203,000 triangles. Both used the same desktop GPU. The model response transferred 9.28 MB over the local server in about 1.05–1.19 s across desktop, tablet and mobile browser profiles. Software-rendered Chromium is functional and substantially slower. These measurements depend on viewpoint, display, driver and hardware. Physical phones and Safari were outside this local validation.

## Phase 06 · Life voyage

`data/checkpoints.ts` maps public records and typed evidence into serialized panel content. Geographical anchors, docks, arrival camera positions and inbound waypoints live in `data/voyage-ports.ts`. The inbound Catmull–Rom tangent supplies approach heading. Five arc-length legs join the six exact stops. The unchanged terrain height field is surveyed at two-unit intervals, using a 19.84-unit envelope that includes the ship and the 10-unit clearance margin. Dawn Island starts docked and Reverse Mountain stops at the southern approach. The final leg crosses the central passage.

JourneyWorld owns one voyage controller and subscribes only to state boundaries. The controller's clock advances from Fiber frames while the stage is visible and the tab active. Transit uses approximately 1.6-second acceleration and deceleration. The same clock advances a paused GSAP timeline through a 0.72-second title, a 0.55-second panel entrance, five seconds with a fully visible panel, and a 0.65-second exit on intermediate stops. Pause, panel hover or focus, expanded content, and visibility suspend reading as appropriate. The final panel stays open. Direct selection replaces the current leg with a manual berth and holds there until the visitor continues. Reduced motion uses immediate, manual berth and camera changes.

Fiber remains the sole camera and ship transform owner. Approach blends the follow target into port-specific framing, then holds the dock coordinates while the ocean continues to drive vertical and angular buoyancy. Geographical name overlays project real scene anchors, prioritize the destination, and filter offscreen, occluded and overlapping labels. The current landfall remains identified by the title and panel in close views. The existing world overview, aerial, follow, passage and shore views remain available. The poster, regional chart, all six checkpoint records and existing ledger are available as server HTML with WebGL or JavaScript disabled.

| Checkpoint | Dock X/Z | Water approach |
|---|---:|---|
| Dawn Island | −270 / −32 | Southeast beach anchorage |
| East Blue | −225 / 27 | East Blue’s northeastern approach |
| Reverse Mountain | −15 / 230 | Southern apron outside the central passage |
| Engineering Kingdom | 325 / 32 | South-facing harbour approach |
| Alliance Archipelago | 330 / 67 | Northern entrance to the harbour islands |
| The New World | 202 / −305 | Southern approach to the snowy island |

The shallowest sampled seabed across the five legs was 5.85 units below sea level. Local hardware Chromium recorded all six zero-speed landfalls with changing heave, five seconds of fully visible reading at each landfall and a stable final state. In the Intel UHD 630 capture, sampled desktop intervals were 17 ms mean and 18–19 ms p95 at DPR 1 with 16–33 draw calls. Mobile framing was checked with Chromium emulation.

## Phase 08B–08E · Arsenal boundary

`data/skills.ts` is the single repository-evidence source. `data/devil-fruits.ts` joins those records to typed creative mappings, placement, source/optimized artwork and IDLE/HOVER/ACTIVATING/ACTIVE/RETURNING states. The catalog's recruiter ledger derives from the same evidence rather than handwritten examples. DevOps evidence is a standalone repository reference; it creates no fictional project milestone or character mapping.

`DevilFruitArsenal` is a prerendered client boundary confined to Skills. All seven technical entries exist in server HTML behind a native details index. Haki includes a no-script evidence alternative. `ElementalInk` owns bounded SVG geometry. A scoped useGSAP lifecycle handles entrances, restrained idle transforms and cancellable per-artifact timelines. Event-created timelines enter the GSAP context; replacement kills the previous timeline and cleanup reverts the context, observers and listeners. No React updates occur per frame. Motion owns only the dossier-copy opacity; GSAP owns fruit transforms and awakening ink; CSS owns separate Haki overlay effects and finite vector gestures.

An IntersectionObserver on the collection, document visibility, reduced-motion subscription and the visitor's pause preference suspend its clocks. Haki has its own visibility observer and pauses independently. The existing JourneyWorld observer already disables offscreen Fiber rendering; it and the six-checkpoint controller were not changed. Native fragment navigation and scrolling remain available. No dependency, npm script, canvas or WebGL renderer was added.

Playwright accepts optional `PLAYWRIGHT_CHANNEL=chrome` for an installed browser. Recording still needs the Playwright FFmpeg helper; the local run uses an ignored `.browser-cache` through `PLAYWRIGHT_BROWSERS_PATH`.
