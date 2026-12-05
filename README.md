# Chandrabhanu Prusty — The Grand Line

Next.js App Router portfolio with the Romance Dawn homepage, Captain’s Cabin and a six-checkpoint 3D voyage in The Grand Line chapter.

## Setup
Use npm with the lockfile. Node >=20.9 is required by Next; use a maintained Node LTS. Run `npm ci`, then `npm run dev` and open http://localhost:3000. For production run `npm run build`, then `npm start`.

## Checks
- `npm run lint`: ESLint.
- `npm run typecheck`: Next route type generation and strict TypeScript.
- `npm run build`: production build.
- `npm run test:browser`: Playwright Chromium desktop/mobile smoke and content invariant checks; starts its own production server on port 3100. Build first.
- `npm run test:browser:ui`: interactive Playwright runner.
- `npm run check`: lint, typecheck, build.

Install the browser once with `npx playwright install chromium` if absent. No API keys or environment variables are required. No GitHub request runs at build or page load.

## Working rules
Read AGENTS.md, DESIGN.md, ARCHITECTURE.md, CONTENT.md, ASSETS.md and ROADMAP.md. Read installed Next docs before coding. Edit data records rather than duplicating facts in scenes. Keep evidence and date precision explicit. Add project/achievement milestones to extend normalized journey; test joins and publication rules. Preserve user edits and never commit secrets. Preserve the chapter boundaries. The Grand Line uses a dynamically imported renderer confined to its chapter.

## Skills
Used: design-taste-frontend (direction), impeccable (context/craft guidance), vercel-react-best-practices (server boundaries), gsap-react and gsap-scrolltrigger (future ownership/cleanup planning), motion (ownership guidance), playwright-cli (browser workflow), sites (local-only routing). No Three.js skill was installed; official R3F documentation supplies compatibility guidance. Web Design Guidelines is installed but no full compliance audit is claimed. Final visual design reviews and cinematic gates belong to later implementation phases.

## Verified dependency versions (25 November 2026)
Next 16.4.6; React/ReactDOM 19.3.0; TypeScript 5.9.3; Tailwind 4.3.3; Three 0.187.0; Fiber 9.8.2; Drei 10.7.9; GSAP 3.15.1; @gsap/react 2.1.2; Motion 14.14.0; Lenis 1.3.28; Zustand 5.1.0; Zod 4.6.7; Lucide React 1.80.0; Playwright 1.65.1. npm resolved peers without overrides; npm install reported zero vulnerabilities. Exact dependency tree is pinned in package-lock.json. Runtime tested on Node 26.13.1.

## Phase 00 verification notes
Production build generates static `/` and default `/_not-found` routes. Lint excludes installed agent tooling; TypeScript excludes those directories too. Chromium checks cover desktop/mobile, keyboard skip link, exact Unicode text, no horizontal overflow, reduced-motion readability, no page errors, JavaScript-disabled content and journey publication/extension invariants. Screenshots are saved in ignored test-results/. No cinematic design gate or WebGL performance audit is claimed in this foundation phase. Next emits a non-blocking warning about an unrelated parent pnpm-workspace.yaml; this npm project does not consume it.

## Phase 01
Open / for ten voyage chapters, /recruiter for the professional summary, and /projects/[slug] for repository notes. Run npm run check then npm run test:browser. See ROADMAP.md for phase status.

## Phase 02 preview
Visit / in a fresh tab session, use Skip Intro or Escape, then Replay Intro in the transmission strip. Chapter fragments and reduced motion bypass autoplay. The cinematic review tests capture two screenshots and a WebM for each browser profile. Configure approved media in data/transmission.ts following ASSETS.md.

## Phase 06 preview

Open `/#journey` and choose **Start voyage** to follow Going Merry through six landfalls. The local Log Pose opens any checkpoint directly. Use **Pause voyage** to read at your pace or the Camera menu to inspect the atlas. The regional chart, checkpoint records and original chronology are available as HTML below the scene.

Going Merry stays throughout the 3D journey. The painted Thousand Sunny homepage is a separate chapter. See ASSETS.md for the ship credit and source terms.

## Phase 08B–08E preview

Open `/#skills` to explore the supplied treasure vault. Select any of seven fruits to open its encyclopedia entry, inspect technology evidence, switch fruits, and close with Escape or Return to the collection. Mastery of Haki follows with three separate interactions. The technical index is available without JavaScript; Recruiter Mode uses the same skill evidence.

Pause effects stops the chapter's motion. Reduced motion uses immediate states. The collection reflows on mobile and does not require hover or WebGL. Phase 06 is owner-approved; detailed island decoration, Phase 07 and Phase 09 remain deferred. No commit, push or deployment is part of Phase 08.

For an installed Chrome, PowerShell: `$env:PLAYWRIGHT_CHANNEL='chrome'`, then `npm run test:browser`. The local recording helper can be installed with `PLAYWRIGHT_BROWSERS_PATH` pointed at `.browser-cache`; the cache is ignored. See `artifacts/phase08/REPORT.md` for actual validation, asset limitations, screenshots, recording and local measurements.
