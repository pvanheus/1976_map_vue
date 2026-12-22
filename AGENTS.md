# AGENTS.md

## Overview

Interactive map and table of the casualties of the 1976 youth uprising in the
Western Cape, built with SvelteKit (static) and Leaflet. Deployed to Netlify at
https://1976.webbedfeet.co.za/.

The casualty dataset and per-person biographies live in a separate canonical
repository, https://github.com/pvanheus/1976, mounted here as a git submodule at
`content/`. This repo is the renderer.

## Stack

- Svelte 5 (runes) + SvelteKit 3, `adapter-static` (fully prerendered, `ssr` on)
- Vite 8, TypeScript
- Leaflet 1.9 — used directly, dynamically imported client-side in `Map.svelte`
- `@lucide/svelte` (Info icon), `gray-matter` + `marked` (frontmatter + markdown, build-time only)
- Plain CSS (no UI framework), `prettier` + `svelte-check`

## Data & content model

`content/1976_cape_deaths.json` is an array of records with fields:
`person`, `age`, `date_of_death`, `place`, `detail`, `sex`, `latitude`,
`longitude`, `timestamp`, `id`.

- `id` is a stable slug (e.g. `abduragman-allie`) and keys the person pages.
- `timestamp` is epoch seconds; `-1` = unknown date.
- Biographies are Markdown at `content/people/<id>.md` with YAML frontmatter:
  `id` required; `name`, `born`, `birth_place`, `sources` optional (rendered when
  present); `died` and `portrait` parsed but not yet displayed. Full contributor
  guide in `content/CONTRIBUTING.md`.

## Build-time content pipeline

`src/lib/content.ts` is the single source of truth. `loadContent()`:

- reads the JSON (static import) and globs `content/people/*.md` via
  `import.meta.glob(..., { query: '?raw', import: 'default', eager: true })`,
- parses frontmatter with `gray-matter`, renders bodies to HTML with `marked`,
- marks each person `hasBio` (id present in the bio map) and memoizes the result.

Load functions that use it MUST be `+page.server.ts` (server-only), never
`+page.ts` (universal): `gray-matter`/`marked` are Node-only and bundling them
into the client crashes hydration.

## Routes

- `/` — map, two-thumb month-range slider ("Link dates" keeps span fixed),
  filterable/sortable table. Loads `deaths` from `+page.server.ts`.
- `/people/[id]/` — one prerendered page per person (147). `entries` in
  `+page.server.ts` enumerates every death id. With a bio it renders the
  markdown; otherwise it shows the known record plus "No further biographical
  information has been added yet."
- `/?focus=<id>` — deep-link: centers the map on that person and opens their popup.

## Components (`src/lib/components/`)

- `Map.svelte` — Leaflet map; markers rebuilt in a `$effect` from `deaths` +
  `startTimestamp`/`endTimestamp` + `focusId`. `timestamp === -1` is always visible.
- `DeathsTable.svelte` — native sortable table + place filter + info-icon column
  (blue link when `hasBio`, grayed/non-interactive otherwise).
- `Nav`, `Intro`, `Context`, `Footer` — static content.
- `src/lib/person.ts` — `Person` type, `UNKNOWN`, `slugify`, `popupHtml` (popup
  includes a "More about <name>" link when `hasBio`).

## Conventions & invariants

- Data load is server-only. Do not import `content.ts` (or `gray-matter`/`marked`)
  into client-reachable code.
- `.gitmodules` uses the **https** submodule URL so Netlify inits the public
  submodule without SSH keys. Pushes to `content/` use the local remote (SSH).
- Map tiles: Thunderforest when `VITE_TF_KEY` is set at build, else OpenStreetMap.
- `npm run check` (svelte-check) and `npm run lint` (prettier) must stay clean;
  `.prettierignore` excludes `content/`.

## Commands

```bash
git submodule update --init --recursive   # once, after clone
npm install
npm run dev        # local dev
npm run build      # static site -> build/
npm run check      # svelte-check
npm run lint       # prettier --check
```

## Adding a biography

Create `content/people/<id>.md` with frontmatter + Markdown body and push it to
`pvanheus/1976` (see that repo's `CONTRIBUTING.md`). A GitHub Action in
`pvanheus/1976` bumps this repo's submodule pointer and pushes, which triggers
the Netlify deploy. All pages are prerendered at build.
