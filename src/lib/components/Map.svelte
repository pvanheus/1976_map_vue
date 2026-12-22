<script lang="ts">
	import { onMount, onDestroy } from 'svelte';
	import 'leaflet/dist/leaflet.css';
	import { popupHtml, UNKNOWN, type Person } from '#lib/person';

	let {
		deaths,
		startTimestamp,
		endTimestamp,
		focusId = null,
	}: {
		deaths: Person[];
		startTimestamp: number;
		endTimestamp: number;
		focusId?: string | null;
	} = $props();

	let mapEl: HTMLDivElement | undefined = $state();
	let Lmod = $state<typeof import('leaflet') | null>(null);
	let map = $state<import('leaflet').Map | null>(null);
	let layer = $state<import('leaflet').LayerGroup | null>(null);
	let cleanup: (() => void) | undefined;

	const TILE_URL = import.meta.env.VITE_TF_KEY
		? `https://tile.thunderforest.com/cycle/{z}/{x}/{y}.png?apikey=${import.meta.env.VITE_TF_KEY}`
		: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
	const ATTRIBUTION = import.meta.env.VITE_TF_KEY
		? '&copy; <a href="http://osm.org/copyright">OpenStreetMap</a> contributors & <a href="http://www.thunderforest.com/">Thunderforest</a>'
		: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

	const CIRCLE_SVG =
		'<?xml version="1.0" encoding="UTF-8"?><svg width="16" height="16" xmlns="http://www.w3.org/2000/svg" version="1.1"><circle cx="8" cy="8" r="4" fill="none" stroke="#ff0000" stroke-width="3"/></svg>';

	onMount(async () => {
		if (!mapEl) return;
		const L = await import('leaflet');
		Lmod = L;
		const m = L.map(mapEl, { zoomControl: false }).setView(
			[-33.8881, 18.6726],
			10,
		);
		L.tileLayer(TILE_URL, { attribution: ATTRIBUTION }).addTo(m);
		layer = L.layerGroup().addTo(m);
		map = m;

		// Mobile URL-bar show/hide changes the dynamic viewport height; Leaflet
		// tracks window resize but not visualViewport resize.
		const onVV = () => m.invalidateSize();
		window.visualViewport?.addEventListener('resize', onVV);
		cleanup = () => window.visualViewport?.removeEventListener('resize', onVV);
	});

	onDestroy(() => cleanup?.());

	$effect(() => {
		const L = Lmod;
		const lg = layer;
		const m = map;
		if (!L || !lg || !m) return;
		const icon = L.icon({
			iconUrl: 'data:image/svg+xml;base64,' + btoa(CIRCLE_SVG),
			iconSize: [16, 16],
		});
		lg.clearLayers();
		let focusMarker: import('leaflet').Marker | null = null;
		for (const d of deaths) {
			const visible =
				d.timestamp === UNKNOWN ||
				(d.timestamp >= startTimestamp && d.timestamp <= endTimestamp);
			const marker = L.marker([d.latitude, d.longitude], {
				icon,
				opacity: visible ? 1 : 0.2,
			})
				.bindPopup(popupHtml(d))
				.addTo(lg);
			if (focusId && d.id === focusId) focusMarker = marker;
		}
		if (focusMarker) {
			m.setView(focusMarker.getLatLng(), 13);
			focusMarker.openPopup();
		}
	});
</script>

<div class="map" bind:this={mapEl}></div>

<style>
	.map {
		height: clamp(220px, 55vh, 600px);
		height: clamp(220px, 55dvh, 600px);
		width: 100%;
	}
</style>
