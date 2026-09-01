# VRIDIAN2 — Project Inventory & Asset Guide

> Generated: 2026-08-29  
> Purpose: Full inventory of every folder, file, setting, and connection in this repo — plus a clean asset map for the website.

---

## Table of Contents

1. [Quick Stats](#quick-stats)
2. [How the Site Works](#how-the-site-works)
3. [Folder Tree](#folder-tree)
4. [Config & Settings Reference](#config--settings-reference)
5. [Source Code Map](#source-code-map)
6. [Content System (CMS)](#content-system-cms)
7. [Web Asset Inventory (Clean)](#web-asset-inventory-clean)
8. [Source Archive Inventory](#source-archive-inventory)
9. [Source → Web Mapping](#source--web-mapping)
10. [Not Yet on the Website](#not-yet-on-the-website)
11. [Inventory Checklist](#inventory-checklist)

---

## Quick Stats

| Area | Count | Notes |
|------|------:|-------|
| Routes | 3 | `/` (home), `/dfta`, `/admin` |
| React components | 24 | 13 home + 11 DFTA |
| `src/` files | 47 | TypeScript/TSX |
| Web assets (`public/`) | 452 files | Served at site root |
| DFTA web photos | 107 | + 107 thumbs = 214 files |
| DFTA web posters | 12 | + 12 thumbs = 24 files |
| DFTA web clips | 12 | + 12 poster JPGs = 24 files |
| DFTA motion loops | 5 | MP4 |
| DFTA brand logos | 3 | PNG |
| DFTA hero frames | 180 | JPG scroll sequence |
| Source archive files | 165 | Local only, gitignored |
| Source archive zips | 6 | Preserved in `_original-zips/` |

---

## How the Site Works

### Architecture

```
index.html
  └── src/main.tsx
        └── App.tsx
              ├── ContentProvider (loads content.json / localStorage)
              ├── useLenis() (smooth scroll + GSAP ScrollTrigger)
              ├── Loader (home bar | DFTA jaws animation)
              ├── Nav (Home / DFTA toggle + section links)
              └── Page switcher (keyed by route)
                    ├── HomePage  →  /
                    ├── DftaPage  →  /dfta
                    └── AdminPage →  /admin
```

### Routing (no React Router)

| URL | Page | File |
|-----|------|------|
| `/` | Home | `src/pages/HomePage.tsx` |
| `/dfta` | DFTA | `src/pages/DftaPage.tsx` |
| `/admin` | Admin CMS | `src/pages/AdminPage.tsx` |

- **Router:** `src/lib/routing.ts` — uses `history.pushState` + `popstate`
- **Deploy:** `netlify.toml` redirects `/*` → `/index.html` (SPA fallback)
- **On route change:** all GSAP ScrollTriggers are killed, Lenis refreshes

### Data Flow

```
public/content.json  ──┐
                       ├──► contentStore.ts ──► ContentContext ──► Components
localStorage (admin) ──┘         ▲
defaultContent.ts (fallback) ────┘

src/lib/dftaMedia.ts ──► DFTA components (photos, posters, clips, palettes)
public/assets/dfta/  ──► served as /assets/dfta/…
```

### DFTA Page — Current vs Built

**Currently live** (`DftaPage.tsx` only renders):
- `DftaHero` — 180-frame scroll-scrubbed JPG sequence

**Built but not wired** (components exist, not imported in `DftaPage.tsx`):

| Component | Section ID | Uses |
|-----------|------------|------|
| `DftaManifesto` | — | `DFTA_BRAND` |
| `DftaMarquee` | — | `DFTA_BRAND`, `DFTA_CREATURE_NAMES` |
| `DftaGigs` | `#dfta-gigs` | `content.dftaGigs`, `DFTA_POSTERS` |
| `DftaChapter` ×4 | `#dfta-chapters` | `DFTA_EDITIONS`, `DFTA_NIGHTS`, `DFTA_CLIPS`, `DftaCarousel`, `DftaLightbox` |
| `DftaTeethWipe` | — | `DFTA_EDITIONS` (transitions between chapters) |
| `DftaPosterWall` | `#dfta-posters` | `DFTA_POSTERS`, `DFTA_MOTION`, `DftaLightbox` |
| `DftaReel` | `#dfta-reel` | `DFTA_CLIPS` |
| `DftaFooter` | — | `DFTA_BRAND`, `navigateTo('home')` |

---

## Folder Tree

```
vridian2/
├── .env.example              # VITE_ADMIN_PIN template
├── .gitignore
├── index.html                # HTML shell, favicon, React mount
├── netlify.toml              # Build + SPA redirect
├── package.json              # Scripts + dependencies
├── package-lock.json
├── postcss.config.js
├── tailwind.config.ts
├── tsconfig.json
├── tsconfig.node.json
├── tsconfig.tsbuildinfo
├── vite.config.ts
├── PROJECT_INVENTORY.md      # ← this file
│
├── assets/                   # Dev/source copies (NOT served by Vite)
│   ├── content.json
│   ├── ezgif-73e8ba5944cadc12-jpg/   # 180 hero frames (duplicate)
│   ├── images/vridian-green.jpg
│   └── models/                       # 2 GLB crocodile models (unused)
│       ├── animated_crocodile__3d_animal_model.glb
│       └── nile_crocodile_swimming.glb
│
├── DFTA-20260806T041226Z-1-001/      # Source archive (gitignored)
│   └── DFTA/
│       ├── _original-zips/           # 6 preserved Google Drive exports
│       ├── Concept & Branding/       # 8 files
│       ├── DAILY ALL DAY ADAPTS - 4th SEP 2026/   # 6 files
│       ├── DFTA 2024 PLANS/           # 3 files
│       ├── DFTA x KHAR SOCIAL - 11th September - Adaptations/  # 6 files
│       ├── docs/                     # 1 docx
│       ├── Photos & Videos/          # 119 files
│       └── SummerHouse Cafe Adaptations/  # 22 files
│
├── public/                   # Vite publicDir → served at site root
│   ├── content.json          # Live site content (fetched at runtime)
│   ├── ezgif-73e8ba5944cadc12-jpg/   # 180 DFTA hero frames
│   └── assets/
│       ├── dfta/
│       │   ├── brand/        # 3 PNG logos
│       │   ├── clips/        # 12 MP4 + 12 poster JPG
│       │   ├── motion/       # 5 MP4 motion loops
│       │   ├── photos/       # 4 event folders (107 + thumbs)
│       │   └── posters/      # 12 posters + thumbs
│       ├── frames/ezgif-3a4be88d0133cfbf-jpg/  # empty placeholder
│       ├── images/vridian-green.jpg
│       └── models/           # empty
│
├── src/                      # Application source (see below)
├── dist/                     # Production build output (generated)
└── node_modules/             # Dependencies (not documented)
```

---

## Config & Settings Reference

### `vite.config.ts`

| Setting | Value | Effect |
|---------|-------|--------|
| `plugins` | `[react()]` | React Fast Refresh |
| `publicDir` | `'public'` | Static files copied to `dist/` root. DFTA media at `/assets/dfta/…` |
| `server.fs.allow` | `['.']` | Dev server can read project root |

### `tailwind.config.ts`

| Token | Value | Used for |
|-------|-------|----------|
| `void` | `#050805` | VRIDIAN dark background |
| `deep`, `swamp`, `moss` | greens | Home page palette |
| `acid`, `acid-dim` | `#7fff00` | Accent highlights |
| `dfta-bg` | `#0f0a05` | DFTA fallback background |
| `dfta-orange` | `#e05a1a` | DFTA warm accent |
| `dfta-ink` | `#07090a` | DFTA dark sections |
| `font-display` | Bebas Neue | Headlines |
| `font-body` | Archivo | Body text |
| `font-mono` | DM Mono | Labels, captions |

DFTA edition palettes are **not** in Tailwind — they live as CSS variables (`--dfta-accent`, etc.) set from `dftaMedia.ts`.

### `src/lib/constants.ts`

| Constant | Value | Used by |
|----------|-------|---------|
| `HERO_SCROLL_DISTANCE` | `220%` | Home hero pin distance |
| `HERO_SCROLL_DISTANCE_MOBILE` | `140%` | Home hero pin (mobile) |
| `DFTA_FRAMES_FOLDER` | `/ezgif-73e8ba5944cadc12-jpg` | DFTA hero frame path |
| `DFTA_TOTAL_FRAMES` | `180` | Frame count |
| `DFTA_SCROLL_DISTANCE` | `100%` | DFTA hero pin distance |
| `DFTA_SCROLL_DISTANCE_MOBILE` | `70%` | DFTA hero pin (mobile) |
| `DFTA_SCRUB` | `0.3` | Scroll scrub smoothness |
| `DFTA_FRAME_CROP` | `{ scale: 1.1, offsetY: 24 }` | Canvas crop for hero frames |

### `package.json` scripts

| Script | Command | Purpose |
|--------|---------|---------|
| `dev` | `vite` | Local dev server |
| `build` | `tsc -b && vite build` | Typecheck + production bundle |
| `preview` | `vite preview` | Preview production build |

### `netlify.toml`

| Setting | Value |
|---------|-------|
| Build command | `npm run build` |
| Publish dir | `dist` |
| Node version | `20` |
| SPA redirect | `/*` → `/index.html` (status 200) |

### `.env.example`

| Variable | Default | Purpose |
|----------|---------|---------|
| `VITE_ADMIN_PIN` | `vridian` | PIN for `/admin` login |

---

## Source Code Map

### Entry & Shell

| File | Role | Connects to |
|------|------|-------------|
| `src/main.tsx` | React entry, imports Lenis CSS + global styles | `App.tsx` |
| `src/App.tsx` | Root shell: routing, loader, nav, page switcher | All pages, `useLenis`, `ContentProvider` |
| `src/index.css` | Global styles, fonts, noise overlay, DFTA scroll-margin IDs | All components |
| `src/vite-env.d.ts` | Vite type references | — |

### Pages

| File | Route | Assembles |
|------|-------|-----------|
| `src/pages/HomePage.tsx` | `/` | Hero → Music → Gigs → Social |
| `src/pages/DftaPage.tsx` | `/dfta` | DftaHero only (hero section) |
| `src/pages/AdminPage.tsx` | `/admin` | PIN-gated CMS for all content fields |

### Context & Types

| File | Role |
|------|------|
| `src/context/ContentContext.tsx` | Provides `content`, `setContent`, `reload`, `loading` to all components |
| `src/types/content.ts` | `Release`, `Gig`, `MixLink`, `Post`, `SocialLink`, `ArtistInfo`, `SiteContent` |
| `src/types/index.ts` | Re-exports content types |

### Lib (shared logic)

| File | Role | Used by |
|------|------|---------|
| `src/lib/routing.ts` | `getPageFromPath`, `navigateTo`, `pathForPage` | App, Nav, AdminPage, DftaFooter |
| `src/lib/contentStore.ts` | Load/save content (localStorage → fetch → defaults) | ContentContext, AdminPage |
| `src/lib/defaultContent.ts` | Hardcoded fallback content | contentStore |
| `src/lib/dftaMedia.ts` | **Auto-generated** DFTA asset manifest | All DFTA components |
| `src/lib/constants.ts` | Scroll distances, frame settings | Hero, DftaHero, frameLoader |
| `src/lib/frameLoader.ts` | Preload JPG frame sequences | DftaHero |
| `src/lib/mediaEmbeds.ts` | SoundCloud/YouTube/Mixcloud URL parsing | Mixes, MixCard, MediaEmbed |
| `src/lib/musicLinks.ts` | Release URL resolver (Beatport fallback) | Releases |
| `src/lib/scrollTo.ts` | Lenis singleton + `scrollToSection()` | Nav, DftaLightbox, DftaFooter |

### Hooks

| File | Role | Used by |
|------|------|---------|
| `src/hooks/useLenis.ts` | Lenis smooth scroll + GSAP ScrollTrigger proxy | App |
| `src/hooks/useScrollHero.ts` | Home hero procedural canvas animation | Hero |
| `src/hooks/useFrameSequence.ts` | DFTA hero canvas frame scrubbing | DftaHero |
| `src/hooks/useEditionPalette.ts` | Tweens DFTA CSS vars on scroll into edition | DftaChapter |

### Home Components

| File | Role | Data source |
|------|------|-------------|
| `Hero.tsx` | Pinned scroll hero with procedural canvas | `useScrollHero` |
| `Music.tsx` | Section wrapper | — |
| `Releases.tsx` | Release grid | `ContentContext.releases` |
| `ReleaseCover.tsx` | Cover image with fallback | `ReleaseArt` |
| `ReleaseArt.tsx` | SVG generative placeholder | — |
| `Mixes.tsx` | Mix grid + SoundCloud embed + modal | `ContentContext.mixes` |
| `MixCard.tsx` | Individual mix card | `mediaEmbeds` |
| `MixPlayerModal.tsx` | Embedded mix player modal | Framer Motion |
| `MediaEmbed.tsx` | iframe embed (SC/YT/Mixcloud) | `mediaEmbeds` |
| `Gigs.tsx` | VRIDIAN gig listing | `ContentContext.vridianGigs` |
| `Social.tsx` | Bio + social links | `ContentContext.artist`, `socialLinks` |
| `Nav.tsx` | Fixed header, Home/DFTA toggle, section anchors | `routing`, `scrollTo` |
| `Loader.tsx` | Full-screen loader (home bar / DFTA jaws) | App progress state |
| `Cursor.tsx` | Custom cursor | **Not used anywhere** |

### DFTA Components

| File | Role | Data source |
|------|------|-------------|
| `DftaHero.tsx` | 180-frame scroll hero | `frameLoader`, `useFrameSequence`, `constants` |
| `DftaManifesto.tsx` | Brand manifesto + spinning jaws | `DFTA_BRAND` |
| `DftaMarquee.tsx` | Creature name marquee | `DFTA_BRAND`, `DFTA_CREATURE_NAMES` |
| `DftaTeethWipe.tsx` | SVG teeth transition between editions | `DFTA_EDITIONS` |
| `DftaGigs.tsx` | DFTA gig cards + hover poster | `content.dftaGigs`, `DFTA_POSTERS` |
| `DftaChapter.tsx` | Per-edition photo chapter + carousel | `DFTA_EDITIONS`, `DFTA_NIGHTS`, `DFTA_CLIPS` |
| `DftaCarousel.tsx` | Draggable photo/video carousel | Called by DftaChapter |
| `DftaLightbox.tsx` | Full-screen photo viewer | Called by DftaChapter, DftaPosterWall |
| `DftaPosterWall.tsx` | Poster grid + motion hover | `DFTA_POSTERS`, `DFTA_MOTION` |
| `DftaReel.tsx` | All 12 clips grid | `DFTA_CLIPS` |
| `DftaFooter.tsx` | DFTA footer + back home | `DFTA_BRAND`, `routing` |

---

## Content System (CMS)

### Load priority

1. `localStorage` key `vridian-site-content-v2` (admin saves)
2. `fetch('/content.json')` → `public/content.json`
3. `DEFAULT_CONTENT` from `src/lib/defaultContent.ts`

### Content fields (`SiteContent`)

| Field | Type | Shown on |
|-------|------|----------|
| `artist` | `ArtistInfo` | Social section (bio, links) |
| `releases[]` | `Release[]` | Home → Music → Releases |
| `mixes[]` | `MixLink[]` | Home → Music → Mixes |
| `vridianGigs[]` | `Gig[]` | Home → Gigs |
| `dftaGigs[]` | `Gig[]` | DftaGigs (when wired) |
| `posts[]` | `Post[]` | Not currently displayed |
| `socialLinks[]` | `SocialLink[]` | Social section |

### Admin workflow

1. Go to `/admin`, enter PIN (`VITE_ADMIN_PIN` or default `vridian`)
2. Edit fields → **Save** writes to localStorage (instant preview)
3. **Publish JSON** downloads `content.json` → replace `public/content.json` on host

---

## Web Asset Inventory (Clean)

All paths below are served from `public/` at the site root.

### Category 1 — DFTA Hero Scroll Sequence

| Path | Files | Format | Used by |
|------|------:|--------|---------|
| `/ezgif-73e8ba5944cadc12-jpg/` | 180 | JPG (`ezgif-frame-001.jpg` … `180.jpg`) | `DftaHero` |

### Category 2 — DFTA Brand Logos

| File | Path | Used by |
|------|------|---------|
| `jaws-plain.png` | `/assets/dfta/brand/jaws-plain.png` | DftaManifesto, DftaMarquee |
| `jaws-letters.png` | `/assets/dfta/brand/jaws-letters.png` | Loader (DFTA variant) |
| `jaws-full.png` | `/assets/dfta/brand/jaws-full.png` | DftaChapter (match-cut), DftaFooter |

### Category 3 — DFTA Event Photos (by night)

Naming convention: `{slug}-{NN}.jpg` + `{slug}-{NN}-thumb.jpg`  
All resized to max width 1400px for web.

#### 2022-06-24 — Vridian & Friends, From The Circus (37 photos)

| # | Full | Thumb |
|---|------|-------|
| 01–37 | `/assets/dfta/photos/2022-06-24/2022-06-24-{NN}.jpg` | `…-thumb.jpg` |

- **Hero photo:** `2022-06-24-02.jpg`
- **Creature:** Ribbon Sunburst
- **Palette:** accent `#d74b5f`, accent2 `#0d9de5`, bg `#0b132a`, bone `#f0e6dc`

#### 2022-07-29 — Don't Feed The Animals w/ Rohan Rakhit (40 photos)

| # | Full | Thumb |
|---|------|-------|
| 01–40 | `/assets/dfta/photos/2022-07-29/2022-07-29-{NN}.jpg` | `…-thumb.jpg` |

- **Hero photo:** `2022-07-29-21.jpg`
- **Creature:** Jungle Canopy
- **Palette:** accent `#c855ab`, accent2 `#6950ae`, bg `#1a072d`, bone `#ece2f2`

#### 2022-08-26 — Midnight Traffic b2b Vridian (22 photos)

| # | Full | Thumb |
|---|------|-------|
| 01–22 | `/assets/dfta/photos/2022-08-26/2022-08-26-{NN}.jpg` | `…-thumb.jpg` |

- **Hero photo:** `2022-08-26-12.jpg`
- **Creature:** Crocodile
- **Palette:** accent `#7fa650`, accent2 `#243799`, bg `#0c1c12`, bone `#e8e2d0`

#### 2024-08-23 — SHC with Mono (8 photos)

| # | Full | Thumb |
|---|------|-------|
| 01–08 | `/assets/dfta/photos/2024-08-23/2024-08-23-{NN}.jpg` | `…-thumb.jpg` |

- **Hero photo:** `2024-08-23-05.jpg`
- **Creature:** Jellyfish
- **Palette:** accent `#15b7d3`, accent2 `#0f7696`, bg `#071710`, bone `#dceef0`
- **Posters:** none yet (2024 event has photos only)

### Category 4 — DFTA Posters (12 posters + 12 thumbs)

| Event | Kind | Web file |
|-------|------|----------|
| 24 June 2022 | Flyer | `2022-06-24-flyer.jpg` |
| 24 June 2022 | IG Post | `2022-06-24-post.jpg` |
| 24 June 2022 | IG Story | `2022-06-24-story.jpg` |
| 24 June 2022 | Event Cover | `2022-06-24-cover.jpg` |
| 29 July 2022 | A3 Poster | `2022-07-29-a3.jpg` |
| 29 July 2022 | IG Post | `2022-07-29-post.jpg` |
| 29 July 2022 | IG Story | `2022-07-29-story.jpg` |
| 29 July 2022 | Event Cover | `2022-07-29-cover.jpg` |
| 26 August 2022 | Poster | `2022-08-26-poster.jpg` |
| 26 August 2022 | IG Post | `2022-08-26-post.jpg` |
| 26 August 2022 | IG Story | `2022-08-26-story.jpg` |
| 26 August 2022 | Event Cover | `2022-08-26-cover.jpg` |

All at `/assets/dfta/posters/` with matching `-thumb.jpg` variants.

### Category 5 — DFTA Video Clips (12 clips from Superfresh vlog)

| Slug | Title | Video | Poster |
|------|-------|-------|--------|
| `alligator-dominoes` | Alligator Dominoes | `.mp4` | `.jpg` |
| `ansh-scaring-group` | Ansh Scaring the Group | `.mp4` | `.jpg` |
| `bhangra` | Bhangra | `.mp4` | `.jpg` |
| `chaiwalla-alli-selfie` | Chaiwalla Alli Selfie | `.mp4` | `.jpg` |
| `chicks-laughing` | Chicks Laughing | `.mp4` | `.jpg` |
| `danny-donny` | Danny Donny | `.mp4` | `.jpg` |
| `dominoes-lady-alligator` | Dominoes Lady Alligator | `.mp4` | `.jpg` |
| `guy-falls-down` | Guy Falls Down | `.mp4` | `.jpg` |
| `petting-the-alligator` | Petting the Alligator | `.mp4` | `.jpg` |
| `pooch-kya-pakad-raha-hai` | Pooch Kya Pakad Raha Hai | `.mp4` | `.jpg` |
| `sir-mcdonalds` | Sir @ McDonalds | `.mp4` | `.jpg` |
| `videoz-not-allowed` | Videoz Not Allowed | `.mp4` | `.jpg` |

All at `/assets/dfta/clips/{slug}.mp4` + `/assets/dfta/clips/{slug}.jpg`.

### Category 6 — DFTA Motion Graphics (5 loops)

| Edition | Format | File |
|---------|--------|------|
| 2022-06-24 | Story | `2022-06-24-story-motion.mp4` |
| 2022-07-29 | Square | `2022-07-29-square-motion.mp4` |
| 2022-07-29 | Story | `2022-07-29-story-motion.mp4` |
| 2022-08-26 | Square | `2022-08-26-square-motion.mp4` |
| 2022-08-26 | Story | `2022-08-26-story-motion.mp4` |

All at `/assets/dfta/motion/`. Referenced by `DFTA_MOTION` in `dftaMedia.ts`. Used on poster hover in `DftaPosterWall`.

### Category 7 — VRIDIAN Brand

| File | Path | Used by |
|------|------|---------|
| `vridian-green.jpg` | `/assets/images/vridian-green.jpg` | Not currently referenced in code |

### Category 8 — Unused / Placeholder

| Path | Status |
|------|--------|
| `/assets/models/` | Empty — GLB models exist in `assets/models/` only |
| `/assets/frames/ezgif-3a4be88d0133cfbf-jpg/` | Empty placeholder |
| `three` npm package | Installed but not imported in `src/` |
| `Cursor.tsx` | Component exists but not mounted |

---

## Source Archive Inventory

**Path:** `DFTA-20260806T041226Z-1-001/DFTA/` (gitignored, local master archive)

### Folder breakdown

| Folder | Files | Contents |
|--------|------:|----------|
| `Concept & Branding/` | 8 | Logo PNGs, AI/PDF brand decks, EPK InDesign file |
| `DFTA 2024 PLANS/` | 3 | Flier refs PDF, merch moodboard PDF, production docx |
| `DAILY ALL DAY ADAPTS - 4th SEP 2026/` | 6 | Pune event stills + motion MP4s |
| `DFTA x KHAR SOCIAL - 11th September - Adaptations/` | 6 | Mumbai Khar Social stills + motion MP4s |
| `docs/` | 1 | `DFTA_Refinement_KSxVRC_15.11.2025.docx` |
| `Photos & Videos/` | 119 | Event photos + vlog clips (see below) |
| `SummerHouse Cafe Adaptations/` | 22 | Per-event flyers, posts, motion graphics |
| `_original-zips/` | 6 | Preserved Google Drive zip exports (~1.97 GB) |

### Photos & Videos (source)

| Source folder | Files | Maps to web |
|---------------|------:|-------------|
| `2022/DFTA - 24th June/` | 37 JPG | → `photos/2022-06-24/` (37 web photos) |
| `2022/DFTA - 29th July/` | 40 JPG | → `photos/2022-07-29/` (40 web photos) |
| `2022/DFTA 26th Aug/` | 22 JPG | → `photos/2022-08-26/` (22 web photos) |
| `2024/23rd August -- SHC with Mono/` | 8 JPG | → `photos/2024-08-23/` (8 web photos) |
| `DFTA X SUPERFRESH VLOG/` | 12 MOV | → `clips/` (12 MP4 + posters) |

### SummerHouse Cafe Adaptations (source → web posters/motion)

| Source subfolder | Source files | Maps to web |
|------------------|-------------|-------------|
| `24th June/adapts/` | Final Flyer, insta post/story, event cover | → `posters/2022-06-24-*` |
| `24th June/` | STORY CALENDER.mp4, vir work-.mp4 | → `motion/2022-06-24-story-motion.mp4` |
| `29th July/` | a3, cover, insta, story JPGs + motion MP4s | → `posters/2022-07-29-*`, `motion/2022-07-29-*` |
| `26th August/` | poster, IG post/story JPGs + motion MP4s | → `posters/2022-08-26-*`, `motion/2022-08-26-*` |

---

## Source → Web Mapping

### Photos (source filename → web filename)

Source photos keep original camera filenames (e.g. `IMG_9163.jpg`, `095A3313.jpg`).  
Web photos are renamed to `{slug}-{NN}.jpg` in sequential order during processing.

| Source event | Source count | Web slug | Web count | Status |
|--------------|-------------|----------|----------|--------|
| DFTA - 24th June | 37 | `2022-06-24` | 37 | ✅ Complete |
| DFTA - 29th July | 40 | `2022-07-29` | 40 | ✅ Complete |
| DFTA 26th Aug | 22 | `2022-08-26` | 22 | ✅ Complete |
| 23rd August -- SHC with Mono | 8 | `2024-08-23` | 8 | ✅ Complete |

### Clips (source → web)

| Source (`.mov`) | Web slug (`.mp4`) |
|-----------------|-------------------|
| `ALLIGATOR DOMINOES.mov` | `alligator-dominoes` |
| `ANSH SCARING GROUP.mov` | `ansh-scaring-group` |
| `BHANGRA.mov` | `bhangra` |
| `CHAIWALLA ALLI SELFIE.mov` | `chaiwalla-alli-selfie` |
| `CHICKS LAUGHING.mov` | `chicks-laughing` |
| `DANNY DONNY.mov` | `danny-donny` |
| `DOMINOES LADY ALLIGATOR.mov` | `dominoes-lady-alligator` |
| `GUY FALLS DOWN .mov` | `guy-falls-down` |
| `PETTING THE ALLIGATOR.mov` | `petting-the-alligator` |
| `POOCH KYA PAKAD RAHA HAI.mov` | `pooch-kya-pakad-raha-hai` |
| `SIR @ MCDONALDS.mov` | `sir-mcdonalds` |
| `VIDEOZ NOT ALLOWED.mov` | `videoz-not-allowed` |

### Posters (source → web)

| Source (SummerHouse) | Web poster file | Kind |
|----------------------|-----------------|------|
| `24th June/adapts/Final Flyer.jpg` | `2022-06-24-flyer.jpg` | Flyer |
| `24th June/adapts/insta post.jpg` | `2022-06-24-post.jpg` | IG Post |
| `24th June/adapts/insta story.jpg` | `2022-06-24-story.jpg` | IG Story |
| `24th June/adapts/event cover.jpg` | `2022-06-24-cover.jpg` | Event Cover |
| `29th July/a3.jpg` | `2022-07-29-a3.jpg` | A3 Poster |
| `29th July/insta.jpg` | `2022-07-29-post.jpg` | IG Post |
| `29th July/story.jpg` | `2022-07-29-story.jpg` | IG Story |
| `29th July/cover.jpg` | `2022-07-29-cover.jpg` | Event Cover |
| `26th August/DFTA_poster.jpg` | `2022-08-26-poster.jpg` | Poster |
| `26th August/DFTA_IG_post final.jpg` | `2022-08-26-post.jpg` | IG Post |
| `26th August/DFTA_IG_story.jpg` | `2022-08-26-story.jpg` | IG Story |
| `26th August/DFTA_event.jpg` | `2022-08-26-cover.jpg` | Event Cover |

### Brand (source → web)

| Source | Web | Status |
|--------|-----|--------|
| `Concept & Branding/Asset 1@2x.png` | — | ❌ Not on site |
| `Concept & Branding/Asset 2@2x.png` | — | ❌ Not on site |
| `Concept & Branding/Asset 3@2x.png` | — | ❌ Not on site |
| Jaws logo (from brand deck) | `brand/jaws-plain.png` | ✅ On site |
| Jaws logo (letters) | `brand/jaws-letters.png` | ✅ On site |
| Jaws logo (full) | `brand/jaws-full.png` | ✅ On site |

---

## Not Yet on the Website

These exist in the source archive but have **no web copies** and are **not in `dftaMedia.ts`**:

### Future events (campaign assets)

| Source folder | Files | Suggested web slug |
|---------------|------:|-------------------|
| `DAILY ALL DAY ADAPTS - 4th SEP 2026/` | 6 | `2026-09-04` |
| `DFTA x KHAR SOCIAL - 11th September - Adaptations/` | 6 | `2025-09-11` |

### Design / planning (not for direct web use)

| Source | Files | Purpose |
|--------|------:|---------|
| `Concept & Branding/` | 8 | Master brand files (AI, PDF, INDD) |
| `DFTA 2024 PLANS/` | 3 | Planning docs |
| `docs/DFTA_Refinement_KSxVRC_15.11.2025.docx` | 1 | Brand refinement notes |

### Missing web assets for existing editions

| Asset type | Edition | Status |
|------------|---------|--------|
| Posters | 2024-08-23 | ❌ No posters processed |
| Motion loops | 2024-08-23 | ❌ No motion graphics |
| Frame sequences | All 4 editions | ❌ `seq: null` in `dftaMedia.ts` (120 frames each planned) |
| Per-edition hero video | 2022-06-24, 07-29, 08-26 | Motion loops exist but chapter heroes use stills |

### Recommended clean asset structure for new events

When adding a new DFTA night, create files in this pattern:

```
public/assets/dfta/
├── photos/{YYYY-MM-DD}/
│   ├── {YYYY-MM-DD}-01.jpg
│   ├── {YYYY-MM-DD}-01-thumb.jpg
│   └── …
├── posters/
│   ├── {YYYY-MM-DD}-flyer.jpg + thumb
│   ├── {YYYY-MM-DD}-post.jpg + thumb
│   ├── {YYYY-MM-DD}-story.jpg + thumb
│   └── {YYYY-MM-DD}-cover.jpg + thumb
├── motion/
│   ├── {YYYY-MM-DD}-square-motion.mp4   (optional)
│   └── {YYYY-MM-DD}-story-motion.mp4    (optional)
└── clips/                               (if new vlog clips)
    ├── {slug}.mp4
    └── {slug}.jpg
```

Then regenerate `src/lib/dftaMedia.ts` and add a new entry to `DFTA_EDITIONS`.

---

## Inventory Checklist

### Web assets — verified on disk

- [x] 180 DFTA hero frames (`/ezgif-73e8ba5944cadc12-jpg/`)
- [x] 3 brand logos (`/assets/dfta/brand/`)
- [x] 107 event photos + 107 thumbs (`/assets/dfta/photos/`)
- [x] 12 posters + 12 thumbs (`/assets/dfta/posters/`)
- [x] 12 clips + 12 poster frames (`/assets/dfta/clips/`)
- [x] 5 motion loops (`/assets/dfta/motion/`)
- [x] `public/content.json` (site content)
- [x] `src/lib/dftaMedia.ts` matches all web asset paths

### Source archive — verified

- [x] All 6 zips extracted and archived in `_original-zips/`
- [x] 165 source files accounted for
- [x] Photo counts match web counts (37 + 40 + 22 + 8 = 107)
- [x] 12 vlog clips converted to web MP4s

### Code — wiring status

- [x] Home page fully assembled and live
- [x] DFTA hero live
- [ ] DFTA manifesto, marquee, gigs, chapters, poster wall, reel, footer — built but not wired
- [ ] Per-edition 120-frame scroll sequences — not delivered
- [ ] 2024 posters — not processed
- [ ] Daily Pune + Khar Social campaigns — not processed
- [ ] 3D models (`assets/models/*.glb`) — not integrated
- [ ] `Cursor.tsx` — not mounted

### Regeneration notes

- `dftaMedia.ts` is marked AUTO-GENERATED — no generator script exists in the repo
- To update after adding assets: manually edit `dftaMedia.ts` or build an external script
- After changing `public/content.json`: no rebuild needed (static file)
- After changing `src/` or assets: run `npm run build`
