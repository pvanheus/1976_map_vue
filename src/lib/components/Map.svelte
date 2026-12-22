<script lang="ts">
	import { onMount } from 'svelte';
	import 'leaflet/dist/leaflet.css';
	import { popupHtml, UNKNOWN, type Person } from '#lib/person';

	let {
		deaths,
		startTimestamp,
		endTimestamp,
	}: {
		deaths: Person[];
		startTimestamp: number;
		endTimestamp: number;
	} = $props();

	let mapEl: HTMLDivElement | undefined = $state();
	let Lmod = $state<typeof import('leaflet') | null>(null);
	let layer = $state<import('leaflet').LayerGroup | null>(null);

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
		const map = L.map(mapEl, { zoomControl: false }).setView(
			[-33.8881, 18.6726],
			10,
		);
		L.tileLayer(TILE_URL, { attribution: ATTRIBUTION }).addTo(map);
		layer = L.layerGroup().addTo(map);
	});

	$effect(() => {
		const L = Lmod;
		const lg = layer;
		if (!L || !lg) return;
		const icon = L.icon({
			iconUrl: 'data:image/svg+xml;base64,' + btoa(CIRCLE_SVG),
			iconSize: [16, 16],
		});
		lg.clearLayers();
		for (const d of deaths) {
			const visible =
				d.timestamp === UNKNOWN ||
				(d.timestamp >= startTimestamp && d.timestamp <= endTimestamp);
			L.marker([d.latitude, d.longitude], {
				icon,
				opacity: visible ? 1 : 0.2,
			})
				.bindPopup(popupHtml(d))
				.addTo(lg);
		}
	});
</script>

<div class="map" bind:this={mapEl}></div>

<style>
	.map {
		height: 600px;
		width: 100%;
	}
</style>
