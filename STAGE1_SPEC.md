# Stage 1 — Modernize (SvelteKit, static)

Goal: replace the Vue 2 / vue-cli / AG Grid / UIkit stack with a static SvelteKit build, preserving all current behavior, and lay groundwork for stage 2 (per-person biographical pages).

## Target stack

| Concern   | Choice                                       | Replaces                  |
| --------- | -------------------------------------------- | ------------------------- |
| Framework | Svelte 5 (runes) + SvelteKit 3               | Vue 2                     |
| Build     | Vite (via SvelteKit)                         | vue-cli / webpack / Babel |
| Output    | `@sveltejs/adapter-static`, prerendered      | SPA                       |
| Map       | Leaflet 1.9 used directly (dynamic import)   | vue2-leaflet              |
| Table     | Native `<table>` (sortable + place filter)   | ag-grid-vue               |
| Slider    | Two native `<input type="range">` (overlaid) | vue-slider-component      |
| HTTP      | `fetch`                                      | axios                     |
| Styling   | Plain CSS (global)                           | UIkit / node-sass         |

Deleted deps: `vue`, `vue2-leaflet`, `ag-grid-community`, `ag-grid-vue`, `vue-slider-component`, `uikit`, `axios`, `node-sass`, `sass-loader`, `vue-property-decorator`, `leaflet-easyprint`, `@vue/cli-*`, `vue-template-compiler`, `babel`, `webpack`.

## File layout

```
src/
  app.html
  app.css
  app.d.ts
  vite-env.d.ts
  routes/
    +layout.svelte
    +layout.ts        (prerender = true)
    +page.svelte      (state owner, was App.vue)
  lib/
    person.ts         (Person type, UNKNOWN, slugify, fetchDeaths, popupHtml)
    index.ts          (placeholder)
    components/
      Nav.svelte
      Intro.svelte    (was Header1.vue)
      Context.svelte  (was Header2.vue)
      Map.svelte      (was Map.vue)
      DeathsTable.svelte  (was Table.vue)
      Footer.svelte
static/
  grave16x16.png, grave32x32.png
```

## Component mapping

| Old (Vue 2)                   | New (Svelte 5)                    | Notes                                                        |
| ----------------------------- | --------------------------------- | ------------------------------------------------------------ |
| `main.js`                     | SvelteKit entry                   | no manual bootstrap                                          |
| `App.vue`                     | `routes/+page.svelte`             | single data owner                                            |
| `Nav.vue`                     | `Nav.svelte`                      | plain CSS sticky + mobile toggle (no UIkit)                  |
| `Header1.vue` / `Header2.vue` | `Intro.svelte` / `Context.svelte` | distinct names (both were `name:"Header"`)                   |
| `Map.vue`                     | `Map.svelte`                      | Leaflet dynamic-imported in `onMount`; markers via `$effect` |
| `DeathMarker.vue`             | (inlined)                         | markers built imperatively; no wrapper component needed      |
| `DeathPopupContent.vue`       | `popupHtml()` helper              | popup is an escaped HTML string                              |
| `Table.vue`                   | `DeathsTable.svelte`              | native sortable table                                        |
| `DeathsTable.vue`             | —                                 | deleted (was unused)                                         |
| `Footer.vue`                  | `Footer.svelte`                   | unchanged content                                            |

## Key decisions

- **Single data fetch** in `+page.svelte`; `deaths` + `startTimestamp`/`endTimestamp` flow down as props. Fixes the old double-fetch (`App.vue` + `Map.vue`).
- **`timestamp: -1` (unknown date) renders on the map** — `Map` visibility check now treats `UNKNOWN` as always visible; previously `Map.isVisible` hid those records while the table kept them.
- **Map tiles**: Thunderforest when `VITE_TF_KEY` is set at build time, else OpenStreetMap fallback. Removes the Netlify `site_data` key-proxy function (the key is client-visible either way; use a domain-locked key).
- **Leaflet CSS** imported in `Map.svelte` (`leaflet/dist/leaflet.css`); the old unpkg `leaflet@1.0.3` `<link>` in `index.html` is gone.
- **Slider** derives month boundaries from the labels (no hardcoded epoch magic numbers); "Link dates" span-preserving logic reimplemented correctly.

## Bug fixes carried over

1. Double data fetch (two axios GETs) → one fetch.
2. `timestamp: -1` markers hidden by `Map.isVisible` → always visible.
3. `personWithAge` computed in `data()` (stale) → derived reactively.
4. No-op `deathDate` regex → removed.
5. Undeclared `slideDuration`/`duration`, no-op `updateEnd(start, end)` → removed.
6. Duplicate component name `Header` → distinct names.
7. Leaflet CSS version mismatch → single JS-imported CSS.
8. Dead code: firebase block, print/browserprint, unused `DeathsTable.vue`.

## Deploy (Netlify)

- `command = "npm run build"`, `publish = "build"`, no `functions`.
- Keep the legacy netlify.com → webbedfeet.co.za redirect.
- Set `VITE_TF_KEY` (domain-locked Thunderforest key) in the Netlify env vars, or omit for OSM fallback.

## Verification

- `npm run build` green; static output in `build/`.
- `npm run check` (svelte-check) clean.
- `npm run dev`: map renders all markers; slider filters map+table; unknown-date records visible; table sort + place filter work; nav sticky + mobile toggle work.

## Stage-2 hooks

- `Person.id` (slugified name) added to the data model, ready to key per-person pages.
- Per-row icon slot (info icon, grayed/omitted when no biography) deferred to stage 2.
- Content location (markdown in `pvanheus/1976`, git submodule vs app-local) decided in stage 2.
