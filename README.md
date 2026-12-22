# 1976_map

An interactive map and table of the casualties of the 1976 uprising in the
Western Cape, built with [SvelteKit](https://svelte.dev/docs/kit) and
[Leaflet](https://leafletjs.com/). A continuation of the
[1976 memorial map project](https://github.com/pvanheus/1976).

## Data

Casualty records are fetched at runtime from
`https://raw.githubusercontent.com/pvanheus/1976/master/1976_cape_deaths.json`.

## Development

```
npm install
npm run dev
```

## Build

```
npm run build
```

Static output is written to `build/`.

## Map tiles

Thunderforest tiles are used when a `VITE_TF_KEY` build-time environment
variable is set (e.g. in Netlify). Otherwise the site falls back to
OpenStreetMap tiles. Use a domain-locked Thunderforest API key.

## Checks

```
npm run check   # svelte-check type checking
npm run lint    # prettier --check
```
