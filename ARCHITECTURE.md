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
