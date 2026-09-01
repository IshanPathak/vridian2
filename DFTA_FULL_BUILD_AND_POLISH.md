# DFTA — FULL PAGE ASSEMBLY, CAROUSEL & DEPTH PASS

Record of the pass that took `/dfta` from "hero section only" to the complete page, plus a
smoothness/depth pass across DFTA and a perf-only pass on the home page. Written in the same
spirit as `VRIDIAN_CURSOR_FINAL.md` and `DFTA_CAROUSEL_REBUILD.md` — precise enough to hand to
Cursor (or anyone) for the next iteration.

---

## STARTING STATE (what this pass found)

The component library was already far more complete than it looked from the outside:
`DftaManifesto`, `DftaMarquee`, `DftaTeethWipe`, `DftaChapter` (+ `DftaCarousel`, already
implementing the full drag/wheel/keyboard/buttons spec from `DFTA_CAROUSEL_REBUILD.md`),
`DftaPosterWall`, `DftaReel`, `DftaGigs`, `DftaFooter` all existed and worked. The single gap:
`src/pages/DftaPage.tsx` rendered **only** `DftaHero` — nothing else was ever mounted.

---

## TASK 0 — PAGE ASSEMBLY (done)

`DftaPage.tsx` now renders, in order:

```
DftaHero → DftaManifesto → DftaMarquee → DftaChapter × 4 (one per DFTA_EDITIONS entry,
  each pairing a static hero still with a DftaCarousel) → DftaPosterWall → DftaReel →
  DftaGigs → DftaFooter → DftaTeethWipe (fixed overlay, mounted once at page root — it
  queries `[data-edition]` sections directly, position in the tree doesn't matter)
```

Rationale for the order: cold open → brand manifesto → creature marquee (fun beat between
statement and substance) → the four expedition chapters (the core content) → poster archive
→ vlog reel → upcoming gigs (a call to action right before the visitor leaves) → footer.

---

## TASK 1 — CAROUSEL: FANCIER, NOT REBUILT

`DftaCarousel.tsx` already had the full interaction model from the rebuild doc (pointer drag
with velocity-based overshoot, horizontal-wheel stepping that lets vertical scroll pass
through, keyboard arrows, prev/next buttons, video-in-carousel with single-instance playback,
counter/progress rule/caption). This pass added polish on top, all inside the existing
component — no architecture change:

- **Ambient accent glow** behind the stage — a radial gradient using `var(--dfta-accent)`,
  reads as depth rather than decoration.
- **Depth-of-field blur** on the immediate ±1 neighbours (`blur(1.5px) saturate(0.85)`) so the
  active item reads as the one thing in focus.
- **Active-item glow + accent border** — soft `box-shadow` in `var(--dfta-accent)`, border
  brightens on the active tile only.
- **Drag tilt** — a small `rotateY` (`transformPerspective: 1200`, capped at ±5°) tracks drag
  distance in real time and eases back to 0 on release/snap. `perspective: 1400` on the
  section makes it read as physical, not just a horizontal shift.
- Buttons get a small hover scale; disabled-state styling untouched.

None of this touches the interaction contract — drag/wheel/keyboard/click all work exactly as
before, `prefers-reduced-motion` still kills all of it (the `reduceMotion` ref already gated
the transform transitions; the new tilt is skipped there too).

---

## TASK 2 — DEPTH ACROSS THE CHAPTERS (new)

The brief asked for "the overall 3D... with frame and all animations" rather than literal 3D
models — no GLB models were wired in. Instead, `DftaChapter.tsx`'s hero still now has:

1. **Scroll-linked parallax** — `gsap.fromTo` on the `<img>` from `{scale:1.14, yPercent:-6}`
   to `{scale:1, yPercent:6}`, scrubbed against the hero wrapper crossing the viewport. Gated
   behind `gsap.matchMedia('(prefers-reduced-motion: no-preference)')`.
2. **Pointer-driven 3D tilt** — `rotateX`/`rotateY` via `gsap.quickTo`, capped at 5°, driven
   by pointer position over the still. Desktop/hover-capable pointers only
   (`(hover: hover)`), skipped under reduced motion and on `isMobile`.

`DftaPosterWall.tsx`'s poster tiles got the same treatment (a "trading card" tilt): pointer
position → `rotateX`/`rotateY` via `gsap.quickTo`, plus a small scale-up and a diagonal
specular highlight (`mix-blend-mode: screen`) that only shows on hover. Replaced the old
Tailwind `hover:scale` class with the GSAP-driven scale so nothing fights over the `transform`
property.

---

## TASK 3 — NEW CAMPAIGNS PULLED IN FROM THE SOURCE ARCHIVE

Two upcoming shows lived only in `DFTA-20260806T041226Z-1-001/DFTA/` with no web copies:

| Source folder | Date (read off the artwork) | Slug |
|---|---|---|
| `DAILY ALL DAY ADAPTS - 4th SEP 2026/` | **04.09.26**, VRIDIAN × RASAAYAN, The Daily All Day, Pune | `2026-09-04` |
| `DFTA x KHAR SOCIAL - 11th September - Adaptations/` | **11.09.26**, VRIDIAN × SOIRI × NICHOLAS, Khar Social, Mumbai | `2026-09-11` |

Both folders held only promo stills + motion loops (Post / Story / District formats), no
event photography yet — expected, these haven't happened. Processed into
`public/assets/dfta/posters/` and `public/assets/dfta/motion/` following the exact convention
already used for the four historical nights (JPEG, height-capped at 1400px full / 640px
thumb, quality ~85/80; motion re-encoded to ~900px-wide H.264, `crf 28`, no audio,
`+faststart`, matching the existing ~1–2.5 MB loop size). `dftaMedia.ts` got:

- 6 new `DFTA_POSTERS` entries (`kind: 'Poster' | 'IG Story' | 'District'`).
- 2 new `DFTA_MOTION` entries — the type gained optional `post`/`district` keys alongside the
  existing `square`/`story`, since these two campaigns don't have a literal square format.
- `DftaPosterWall`'s `eventToSlug()` extended to map the two new event labels.

**Not duplicated:** `Concept & Branding/Asset 1/2/3@2x.png` are the *source masters* for the
three logo marks already live at `public/assets/dfta/brand/jaws-plain.png`,
`jaws-letters.png`, `jaws-full.png` — pixel-identical composition, just unprocessed. Nothing
new to add there.

**Still not pulled in** (deliberately, low value for the live site): `Concept & Branding`'s
`.ai`/`.indd`/PDF design-tool files, and `DFTA 2024 PLANS/` (planning PDFs/docx) — these are
reference material, not web assets.

---

## TASK 4 — GIGS DATA

Added the two new shows to `dftaGigs` (`src/lib/defaultContent.ts` and `public/content.json`,
kept in sync — `ContentContext` loads `content.json` first at runtime, `defaultContent.ts` is
the fallback/admin default):

```
{ date: '11.09.26', artists: 'VRIDIAN × SOIRI × NICHOLAS', venue: 'Khar Social, Mumbai', time: '21:00', past: false }
{ date: '04.09.26', artists: 'VRIDIAN × RASAAYAN', venue: 'The Daily All Day, Pune', time: '21:00', past: false }
```

`DftaGigs.tsx` already matches a gig's `date` to a poster via `dateToEventLabel()` +
`pickPoster()` (prefers `Flyer`/`Poster`/`A3 Poster` kind) — no component change needed, the
new `kind: 'Poster'` entries slot straight in for the hover-preview.

**Also fixed:** the existing `27.03.26 VRIDIAN × TASNNEEM` gig was flagged `past: false` even
though that date has already passed relative to today. Flipped to `past: true`.

---

## TASK 5 — HOME PAGE: PERF ONLY, ZERO VISUAL CHANGE

Per instruction, home page content/design is untouched. Only smoothness/perf:

- `useScrollHero.ts`, `useFrameSequence.ts` — the `resize` listener now runs through a
  `requestAnimationFrame` throttle instead of firing synchronously on every native `resize`
  event (matters on drag-resize and mobile URL-bar show/hide).
- `useLenis.ts` — `ScrollTrigger.config({ ignoreMobileResize: true })` so the mobile browser
  chrome hiding/showing doesn't trigger a full re-measure of every pinned/scrubbed section.
- `MixCard.tsx` — added `decoding="async"` alongside the `loading="lazy"` it already had.
- **Route-level code-splitting** (`src/App.tsx`) — `DftaPage` and `AdminPage` are now
  `React.lazy()` behind `Suspense`; `HomePage` stays eager. A visitor landing on `/` no longer
  downloads the carousel/CMS code. Measured: main bundle 500 KB → 454 KB gzip 161 KB → 150 KB,
  plus a separate `DftaPage` chunk (38 KB / 11 KB gzip) and `AdminPage` chunk (10 KB / 2 KB
  gzip) that only load when visited.

---

## TASK 6 — DEPENDENCIES

Ran `npm update` — picked up everything `package.json`'s existing ranges already allow
(`lenis` 1.3.23→1.3.26, `gsap` 3.12→3.15, `postcss`, `autoprefixer` patch bumps). Build
verified clean after.

**Deliberately not done this pass:** the major-version jumps `npm outdated` offers — React 19,
Tailwind 4, Vite 8, TypeScript 7, framer-motion 13, three 0.185, `@vitejs/plugin-react` 6. Each
is a real breaking-change surface (React 19's ref/JSX-runtime changes, Tailwind 4's CSS-based
config replacing `tailwind.config.ts` entirely, Vite 8's plugin API) and the brief was
explicit: keep the current setup working "the same way it is." `npm audit` flags one moderate
dev-server-only advisory (`esbuild`, fixed only by the Vite 8 jump) — it affects the local dev
server, not the deployed production build. Recommend doing the major-version upgrade as its
own separate, tested pass rather than folding it into a visual/UX pass.

---

## VERIFICATION

- `npm run build` (`tsc -b && vite build`) — **passes, zero TypeScript errors**, strict mode,
  no `any` introduced.
- `ScrollTrigger.getAll().length` stability, the `/dfta → / → /dfta` cleanup contract, and the
  "no ScrollTrigger inside `DftaCarousel`" constraint from `DFTA_CAROUSEL_REBUILD.md` are all
  preserved — no new `ScrollTrigger.create` calls were added to the carousel, only
  `gsap.set`/`gsap.to`/`gsap.quickTo` on plain transform properties.
- A live in-browser check of `npm run dev` could not be run from the environment this pass was
  done in (no persistent localhost reachable from that tooling) — run `npm run dev` locally
  and click through `/` and `/dfta` before shipping, especially the new drag-tilt and
  pointer-tilt effects, which are easiest to sanity-check by hand.

---

## STILL OPEN (not done this pass — flagged in `PROJECT_INVENTORY.md` too)

- Per-edition 120-frame scroll sequences (`seq: null` in all four `DFTA_EDITIONS`) — the
  chapter heroes still use a single still image, not a scrubbed sequence.
- 2024-08-23 (SHC with Mono) has no posters or motion loops — that night's source archive
  only ever had photos.
- `Cursor.tsx` (custom cursor component) and `assets/models/*.glb` (crocodile 3D models)
  remain unused/unmounted — left alone per the brief ("not the 3D crocodile").
- The React 19 / Tailwind 4 / Vite 8 major-version upgrade path described above.
