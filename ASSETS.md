# Asset register

| Asset | Status | Replacement / licensing requirement |
|---|---|---|
| Captain portraits | Approved | Wanted poster and optional photo in the lightbox. |
| Anime portrait and powered forms | Missing | Commission/original approved art; record rights |
| Resume / dossier | Supplied | Cabin and Recruiter Mode link to the verified PDF. |
| Going Merry model | Owner supplied | Original GLB and texture-resized preview. See Phase 05 audit below. |
| Grand Line reference art | Owner supplied | Four art references guide the procedural terrain. |
| Ten Straw Hats | Supplied | See Romance Dawn inventory and rights status below |
| Nine featured character cutouts | Missing | Match data/characters.ts; verify rights |
| Ocean, islands, environments | Deferred | Original shaders/geometry, optimize mobile |
| Devil Fruits, Log Pose, Den Den Mushi | Missing | Original/approved assets and fallback images |
| Audio | Missing | Licensed ambience/effects, explicit opt-in, muted default |
| Display and text fonts | Deferred | Review font licenses; self-host with license files |
| Project screenshots | Missing | Verify repositories and owner contribution first |

Phase 00 renders text and CSS only. System fonts are temporary. Existing public/ starter SVGs are unused, not portfolio artwork. No external images, hotlinks, fabricated portrait or third-party media. Future register entries must include source URL, author, license, attribution, approval, local path and optimization/fallback status. Fan inspiration does not imply ownership of One Piece IP.

## Phase 01 placeholders
SeaPlate is an original procedural sailing illustration. The portrait mount, character studies, screenshot wells and communication station reserve future asset placement. All fonts use local system faces.

## Moshi Moshi inventory

| File | Status |
|---|---|
| public/cinematics/moshi-moshi/intro.mp4 | Owner-approved synchronized clip. Approximately 7.93 seconds, 1920 × 1080, 16:9, 7,673,080 bytes. The site plays the supplied file as-is. |
| public/cinematics/moshi-moshi/poster.webp | Existing 1280 × 720 loading still, derived from an earlier supplied cut. |
| public/cinematics/moshi-moshi/cabin-receiver.svg | Technical fallback for unavailable video. |
| intro-copy.mp4, den-den-mushi-ring.mp3, moshi-moshi.mp3 | Source files present in the workspace and unused by the intro. |

The embedded soundtrack contains both approved rings at 0.50–1.83s and 4.00–5.40s, followed by speech at 6.10–7.07s. GSAP reads the video clock for typing across the spoken interval. The 1.2-second fabric wipe starts at the end of the clip. The optional flag path can be set when approved artwork is available.

## Romance Dawn source and derivative audit

All paths below are relative to public/. Sources are owner-supplied PNGs. No separate license or attribution documents accompanied them. The crop column gives left, top, right and bottom in source pixels. It includes an edge margin around visible details. Alpha percentages distinguish fully clear and partially transparent pixels. Foot coordinates are percentages within each cropped form.

| Source | Dimensions (W/H) | Source bytes | Clear / partial alpha | Crop bounds | Foot X/Y | WebP derivative and bytes |
|---|---:|---:|---:|---|---|---|
| characters/crew/normal/brook-normal.png | 2400×1340 (1.79) | 853,409 | 90.0% / 1.2% | (968, 36, 1612, 1324) | 64.91/98.84 | `characters/crew/normal/brook-normal.webp` (90,440 B) |
| characters/crew/normal/chopper-normal.png | 1792×2400 (0.75) | 5,429,994 | 55.3% / 0.0% | (112, 40, 1720, 2284) | 42.16/99.47 | `characters/crew/normal/chopper-normal.webp` (101,634 B) |
| characters/crew/normal/franky-normal.png | 1792×2400 (0.75) | 3,968,636 | 54.7% / 1.9% | (72, 192, 1780, 2396) | 66.22/99.32 | `characters/crew/normal/franky-normal.webp` (139,978 B) |
| characters/crew/normal/jinbe-normal.png | 2752×1536 (1.79) | 5,481,699 | 68.5% / 0.0% | (624, 8, 2112, 1536) | 72.04/99.41 | `characters/crew/normal/jinbe-normal.webp` (148,206 B) |
| characters/crew/normal/luffy-normal.png | 1792×2400 (0.75) | 4,387,038 | 78.2% / 0.0% | (444, 92, 1384, 2392) | 78.94/99.48 | `characters/crew/normal/luffy-normal.webp` (82,176 B) |
| characters/crew/normal/nami-normal.png | 1792×2400 (0.75) | 2,012,614 | 79.9% / 1.7% | (160, 116, 1476, 2396) | 79.71/99.39 | `characters/crew/normal/nami-normal.webp` (90,044 B) |
| characters/crew/normal/robin-normal.png | 1792×2400 (0.75) | 5,749,906 | 75.4% / 24.2% | (596, 164, 1448, 2396) | 63.5/99.33 | `characters/crew/normal/robin-normal.webp` (102,048 B) |
| characters/crew/normal/sanji-normal.png | 1792×2400 (0.75) | 4,575,224 | 82.1% / 17.6% | (608, 216, 1308, 2392) | 83.43/99.08 | `characters/crew/normal/sanji-normal.webp` (55,618 B) |
| characters/crew/normal/usopp-normal.png | 1792×2400 (0.75) | 2,551,716 | 71.6% / 2.6% | (140, 160, 1688, 2396) | 50.61/99.33 | `characters/crew/normal/usopp-normal.webp` (116,124 B) |
| characters/crew/normal/zoro-normal.png | 1792×2400 (0.75) | 5,847,994 | 73.0% / 26.7% | (468, 176, 1396, 2396) | 82.0/99.37 | `characters/crew/normal/zoro-normal.webp` (86,484 B) |
| characters/crew/powered/brook-powered.png | 2400×1340 (1.79) | 1,111,010 | 88.0% / 2.4% | (536, 36, 1612, 1324) | 78.81/98.84 | `characters/crew/powered/brook-powered.webp` (164,812 B) |
| characters/crew/powered/chopper-powered.png | 1792×2400 (0.75) | 5,650,352 | 53.7% / 0.0% | (76, 36, 1744, 2288) | 30.16/99.42 | `characters/crew/powered/chopper-powered.webp` (147,002 B) |
| characters/crew/powered/franky-powered.png | 2752×1536 (1.79) | 6,027,477 | 60.9% / 0.0% | (504, 0, 2276, 1536) | 37.42/99.74 | `characters/crew/powered/franky-powered.webp` (221,698 B) |
| characters/crew/powered/jinbe-powered.png | 2752×1536 (1.79) | 5,828,261 | 66.6% / 0.0% | (624, 0, 2184, 1536) | 68.65/99.41 | `characters/crew/powered/jinbe-powered.webp` (176,464 B) |
| characters/crew/powered/luffy-powered.png | 1792×2400 (0.75) | 2,473,386 | 73.8% / 2.3% | (416, 92, 1408, 2392) | 77.82/99.35 | `characters/crew/powered/luffy-powered.webp` (107,968 B) |
| characters/crew/powered/nami-powered.png | 1792×2400 (0.75) | 2,484,232 | 75.6% / 3.1% | (160, 116, 1688, 2396) | 68.59/99.39 | `characters/crew/powered/nami-powered.webp` (131,442 B) |
| characters/crew/powered/robin-powered.png | 2400×1792 (1.34) | 3,574,503 | 56.3% / 3.4% | (24, 12, 2380, 1792) | 50.93/99.55 | `characters/crew/powered/robin-powered.webp` (136,066 B) |
| characters/crew/powered/sanji-powered.png | 1792×2400 (0.75) | 1,654,450 | 81.7% / 1.4% | (612, 220, 1360, 2396) | 78.88/99.31 | `characters/crew/powered/sanji-powered.webp` (73,068 B) |
| characters/crew/powered/usopp-powered.png | 1792×2400 (0.75) | 3,525,195 | 58.1% / 2.7% | (112, 68, 1688, 2396) | 34.9/99.36 | `characters/crew/powered/usopp-powered.webp` (132,656 B) |
| characters/crew/powered/zoro-powered.png | 1792×2400 (0.75) | 3,063,771 | 66.7% / 2.9% | (12, 188, 1784, 2396) | 68.62/99.32 | `characters/crew/powered/zoro-powered.webp` (139,080 B) |
| environments/romance-dawn/crew-reference.png | 3168×1344 (2.36) | 8,775,149 | 0.0% / 0.0% | (0, 0, 3168, 1344) | — | Placement reference only |
| environments/romance-dawn/straw-hat-flag.png | 2528×1696 (1.49) | 5,645,810 | 62.6% / 0.0% | (416, 297, 2121, 1395) | — | `environments/romance-dawn/straw-hat-flag.webp` (148,050 B) |
| environments/romance-dawn/sunny-deck-layer.png | 2000×848 (2.36) | 2,745,892 | 35.3% / 5.2% | (0, 0, 2000, 848) | — | `environments/romance-dawn/sunny-deck-layer.webp` (398,832 B) |
| environments/romance-dawn/sunny-deck.png | 3168×1344 (2.36) | 8,465,894 | 0.0% / 0.0% | (0, 0, 3168, 1344) | — | `environments/romance-dawn/sunny-deck.webp` (465,120 B) |
| environments/romance-dawn/sunrise-ocean.png | 3168×1344 (2.36) | 6,637,560 | 0.0% / 0.0% | (0, 0, 3168, 1344) | — | `environments/romance-dawn/sunrise-ocean.webp` (150,710 B) |

### Form and environment review

The ten normal derivatives total 1,012,752 bytes. The initial illustrated scene adds 697,592 bytes for the ocean, deck and flag. Across all 24 derivatives, 99,746,023 source bytes became 3,605,720 WebP bytes (96.4% smaller). The reference stays at source resolution. Original colors and alpha were preserved through cropping and resampling. No chroma key was applied.

| Pair | Silhouette, lighting and alignment observations |
|---|---|
| Brook | Long thin legs and cane. Separate blue soul trails widen the powered crop to the left. Tall rear silhouette. |
| Chopper | Clean, comparatively hard hat and antler edges. Monster Point has much wider shoulders and a different stance. Shares a ground point with independent scale. |
| Franky | Broad shoulders and asymmetrical arms. General Franky changes to a landscape canvas and a wide mechanical stance. Keep its independent aspect ratio. |
| Jinbe | Strong mantle outline with comparatively hard edges. Water extends the powered form to the right. Broad rear stance. |
| Luffy | Hard-edged outer contour. Cloud shapes widen the powered form. Similar foot line in both. Central foreground light is neutral relative to the warm deck. |
| Nami | Slim figure with a long angled staff. Preserve the staff tip and space around Zeus. Her feet sit right of the crop center. |
| Robin | Hair strands and fine soft edges; wing span dominates the powered silhouette. The winged form needs clearance on both sides. |
| Sanji | Narrow suit and fine dark edges. Blue flame widens the lower powered silhouette. Retain dark suit detail. |
| Usopp | Extended weapon creates asymmetrical transparent space. Sogeking changes headwear and stance; use the powered anchor. |
| Zoro | Fine robe edges, swords, and a much wider powered aura. Don't size the aura to the normal body width. |

All normal figures read without rectangular backgrounds at the review sizes. The illustrations have frontal, fairly neutral lighting. Contact shadows help join them to the warmer deck. Some sources include faint peripheral alpha residue, hard antialiased boundaries, or a small sparkle in a corner. The shipping crops use significant connected alpha regions plus edge margin. Authored lettering, effects and source files are retained. Anchor estimates are taken from the lowest visible pixels and should be art-directed during powered-form rehearsal.

The ocean horizon sits below the distant rails and the isolated deck aligns with the complete painting's mast and stairs when both planes share one centered cover transform. The supplied black flag appears once on the mast. The reference and complete-deck paintings are opaque. No redistributable display font or accompanying font license was supplied. Browser-provided Georgia, Arial and monospace continue the established typography without shipping font binaries.

### Phase 03C masks and stance registration

All twenty shipping WebPs were decoded and checked for both fully transparent and opaque pixels. The normal alpha channel is sampled at 100 rows and thresholded at 95/255 to generate data/crew-silhouettes.json. Each row encodes opaque intervals, preserving holes between arms and legs. Subpixel details such as cane tips may be too fine for pointer targeting. Keyboard activation covers every character.

Normal placement remains the approved baseline. Usopp, Chopper, Robin and Franky use a separate horizontal registration point for each form, measured from the middle of the shoe span in the lowest five percent of the art (see data/crew.ts). Existing measured vertical foot anchors are retained. Luffy uses matching heights, Chopper grows to 2.8 times normal height, Robin to 1.17 times and Franky to 1.25 times. Their intrinsic artwork widths follow their height. The outer edge of Robin's wing can extend beyond the right edge of the deck. The ten powered files are fetched individually on intent. Sources and cinematic media are untouched.

### Phase 03D environment rendering

The five supplied PNGs and four existing WebPs were rechecked. The source plate and the 2400 × 1018 ocean derivative place the horizon at approximately 35.2% from the top. The 2000 × 848 deck layer and 1705 × 1098 flag derivative have transparent pixels. The deck, reference and ocean plates retain their original colors. The same three WebPs feed the CSS fallback and canvas enhancement, so motion adds no new image transfer. The complete deck remains available at 2400 × 1018. The sails share the ship transform because the artwork has no isolated sail layer.

## Phase 04A portraits

The owner approved public/portraits/captain-wanted.png (1622 × 2453) and public/portraits/captain-real.png (1792 × 2400). The Wanted artwork is the mounted collectible, with responsive renditions and an enlarged view. The standalone portrait is reserved. CSS supplies the paper and mounting surface. The differently named PDF in public/documents remains outside the two approved assets for this phase and has no Captain section link. Cabin, logbook, parchment and dossier artwork remain future assets.

## Phase 04B–04E · Cabin assets

| Source | Original dimensions and aspect | Original bytes | Alpha bounds in source pixels | WebP dimensions and bytes |
|---|---|---:|---|---|
| captain-cabin.png | 3168 × 1344 (2.357) | 6,746,389 | Opaque | 2400 × 1018 · 237,320 |
| captain-logbook.png | 2528 × 1696 (1.491) | 5,496,473 | (171, 308) to (2365, 1395) | 1300 × 644 · 74,152 |
| captain-dossier.png | 2400 × 1792 (1.339) | 5,409,115 | (264, 384) to (2115, 1494) | 1300 × 780 · 114,762 |
| parchment-texture.png | 2048 × 2048 (1.000) | 8,246,449 | Opaque | 1200 × 1200 · 178,826 |
| captain-wanted.png | 1622 × 2453 (.661) | 5,161,229 | Opaque | 1223 × 1850 · 218,628 |
| captain-real.png | 1792 × 2400 (.747) | 6,913,007 | Opaque | 1381 × 1850 · 176,720 |

Sources remain in public/environments/the-captain/ and public/portraits/. Derivatives sit alongside the sources and total 1,000,408 bytes against 37,972,662 source bytes. The logbook and dossier have real transparent padding and edges. Only the transparent padding was trimmed. The poster's full design and portrait were preserved. Phones use a parchment reading surface below the book illustration. The painted cabin has a single integrated porthole and desk, so the wood and furniture remain fixed.

public/documents/resume.pdf is 116,064 bytes. Strict local PDF parsing confirmed two unencrypted pages with extractable text. The dossier opens the supplied file in a new tab or downloads it as Chandrabhanu-Prusty-Resume.pdf. The file stays in its owner-supplied location.

## Phase 05A–05D · Grand Line

| Supplied asset under `public/environments/grand-line/` | Size | Role |
|---|---:|---|
| `world-reference.png` | 3168 × 1344 · 8,222,788 B | Primary artistic layout, light and colour reference |
| `world-heightmap-reference.png` | 2048 × 2048 · 4,513,983 B | Grayscale landform and coast reference |
| `world-terrain-reference.png` | 3172 × 1344 · 4,746,895 B | Grayscale ridge and geographic reference |
| `world-colormap-reference.png` | 3172 × 1344 · 5,909,584 B | Coast and material-palette reference |

All four PNGs were visually reviewed. Perspective, existing illumination, labels and watermark have no runtime terrain use. Source and public redistribution terms for the owner-supplied reference imagery are unverified.

The source `public/models/ships/going-merry.glb` is 110,206,864 bytes (SHA-256 `45bd7f68cd1b0fdec6d203956a0f94feff136a940322a3cf77c3101964ab542a`). It contains 15 nodes, four indexed triangle meshes, four double-sided PBR materials, 126,929 vertices, 176,578 triangles and twelve embedded 4096 × 4096 PNGs (base colour, metallic/roughness and normal for each material). Smooth indexed geometry has usable normals, tangents and UVs. The GLB records [Oliver Edwards as author and its Sketchfab source](https://sketchfab.com/3d-models/the-going-merry-one-piece-game-ready-4b2cb678bf984c018dfa1936bd156c8d) and [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The source page could not be independently read during this audit. The embedded grant is evidence for the model as attributed. Rights to the underlying One Piece design and imagery remain unverified.

The original remains byte-for-byte intact. The scene loads `going-merry-preview.glb` (13,250,500 bytes, 88% smaller). The preview keeps full indexed geometry and bindings and re-encodes square base colour maps at 1536 px and metallic/roughness and normal maps at 1024 px using high-quality full-chroma JPEG. The GLB retains its author and license metadata and records the derivative. Chapter credits link to the source and license and disclose the texture changes. Keep the large original locally available for future derivative work. Confirm the redistribution rights before publishing the owner’s reference images or model.

In the transformed GLB scene, the real vertex bounds are X −4.760 to 1.878, Y −1.232 to 3.918 and Z −2.833 to 1.030. The asset is Y-up with its ram figurehead toward +X and its original origin at (0, 0, 0). Runtime mapping centers X/Z by (1.441, 0.902), turns +X to +Z and scales uniformly to 17 units long, approximately 9.9 wide and 13.2 tall. It places sea level at source Y −0.61 so the keel remains submerged in the wave troughs. The four mesh nodes are material groups. Mast, flags, sails, rigging and wooden elements share mesh groups. Later cloth animation would require extracting isolated surfaces from an authorized derivative.

The static fallback uses `world-preview.webp` (1280 × 581, 35,720 bytes) and `world-preview-compact.webp` (390 × 392, 10,250 bytes), captured from the procedural scene at landscape and phone framing. Both render without WebGL and are loaded below the fold.

## Phase 08B–08E · Supplied vault, fruits and Haki

Provenance: all eleven original PNGs supplied by the owner for this phase; used locally without regeneration, replacement or remote hotlinks. Artist, generation history, copyright authorization and redistribution license were not supplied and remain unverified. Owner supply is not an independent licensing verification. Existing parchment texture is reused under its prior provenance record.

The actual vault source is `public/haki/treasure-vault.png` (not the proposed environments path). It is 2752 × 1536, 8,502,192 bytes, RGBA but completely opaque. Its 2400 × 1340 WebP is 416,132 bytes. Counters flank the open center floor; the painted ship is part of the provided environment, not a replacement sailing vessel.

Each fruit source is 2048 × 2048 with genuine zero-alpha pixels. Significant alpha bounds are almost identical: approximately X 406–1641 and Y 251–1774. Roughly 20% horizontal and 12% top transparent padding is deliberately preserved for identical registration. All seven share the same round body, curling stem, frontal lighting and illustrated edge style. Gomu and Ope are similar purple/pink silhouettes; labels and ROOM geometry distinguish them. Yami is intentionally much darker. No rectangular checkerboard background was found in the fruit cutouts. Edge detail is antialiased, with a small peripheral sparkle in some sources retained as supplied. Contact shadows and localized light integrate them with the warmer painting.

All three Haki sources are 2048 × 2048 with real transparency. Armament bounds: (282,249)–(1753,1727); Conqueror’s: (211,243)–(1867,1782); Observation: (299,328)–(1713,1718). Observation contains a visibly tiled/checkered texture within the ring; this is image content, not evidence of an opaque rectangular background. It remains unchanged and is a visual limitation for owner review. The ring assets are proportionally consistent; the red lightning silhouette extends farther than the others.

| Derivative (alongside preserved PNG) | WebP bytes |
|---|---:|
| gomu-gomu.webp | 42,772 |
| mera-mera.webp | 48,920 |
| ope-ope.webp | 41,710 |
| yami-yami.webp | 29,970 |
| goro-goro.webp | 56,914 |
| pika-pika.webp | 51,222 |
| hie-hie.webp | 54,390 |
| observation-haki.webp | 96,232 |
| armament-haki.webp | 95,804 |
| conquerors-haki.webp | 130,088 |

Fruit and Haki WebPs are 640 × 640, quality 88 with alpha quality 100. Vault uses quality 84. Existing installed Sharp supplied the conversions; no package was installed. Full per-file dimensions, sizes and measured alpha bounds are in `artifacts/phase08/asset-audit.json`. Source and derivative totals and verification artifacts are reported in the Phase 08 review report. These assets support touch and static HTML without WebGL.
