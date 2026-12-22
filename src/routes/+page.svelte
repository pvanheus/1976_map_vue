<script lang="ts">
	import { onMount } from 'svelte';
	import Nav from '#lib/components/Nav.svelte';
	import Intro from '#lib/components/Intro.svelte';
	import Context from '#lib/components/Context.svelte';
	import Map from '#lib/components/Map.svelte';
	import DeathsTable from '#lib/components/DeathsTable.svelte';
	import Footer from '#lib/components/Footer.svelte';
	import { fetchDeaths, UNKNOWN, type Person } from '#lib/person';

	let deaths = $state<Person[]>([]);
	let error = $state<string | null>(null);

	onMount(async () => {
		try {
			deaths = await fetchDeaths();
		} catch (e) {
			error = e instanceof Error ? e.message : String(e);
		}
	});

	const MONTHS = [
		'Jun 76',
		'Jul 76',
		'Aug 76',
		'Sep 76',
		'Oct 76',
		'Nov 76',
		'Dec 76',
		'Jan 77',
		'Feb 77',
	];
	const MONTH_INDEX: Record<string, number> = {
		Jun: 5,
		Jul: 6,
		Aug: 7,
		Sep: 8,
		Oct: 9,
		Nov: 10,
		Dec: 11,
		Jan: 0,
		Feb: 1,
	};
	const MAX = MONTHS.length - 1;

	function boundary(label: string): number {
		const [mon, yr] = label.split(' ');
		const month = MONTH_INDEX[mon];
		const year = yr === '76' ? 1976 : 1977;
		return Math.floor(Date.UTC(year, month, 1) / 1000);
	}

	const BOUNDARIES: number[] = [
		...MONTHS.map(boundary),
		Math.floor(Date.UTC(1977, 2, 1) / 1000), // start of Mar 77
	];

	let lo = $state(0);
	let hi = $state(MAX);
	let link = $state(false);

	const startTimestamp = $derived(BOUNDARIES[lo]);
	const endTimestamp = $derived(BOUNDARIES[hi + 1]);

	const filteredDeaths = $derived(
		deaths.filter(
			(d) =>
				d.timestamp === UNKNOWN ||
				(d.timestamp >= startTimestamp && d.timestamp <= endTimestamp),
		),
	);

	function clamp(v: number, min: number, max: number): number {
		return Math.min(max, Math.max(min, v));
	}

	function onLoInput(e: Event) {
		const el = e.currentTarget as HTMLInputElement;
		const v = clamp(Number(el.value), 0, MAX);
		if (link) {
			const span = hi - lo;
			lo = v;
			hi = Math.min(MAX, v + span);
		} else {
			lo = Math.min(v, hi);
			el.value = String(lo);
		}
	}

	function onHiInput(e: Event) {
		const el = e.currentTarget as HTMLInputElement;
		const v = clamp(Number(el.value), 0, MAX);
		if (link) {
			const span = hi - lo;
			hi = v;
			lo = Math.max(0, v - span);
		} else {
			hi = Math.max(v, lo);
			el.value = String(hi);
		}
	}
</script>

<Nav />

<div class="container">
	<div class="header-grid">
		<Intro />
		<Context />
	</div>

	<div class="card map-card" id="mapWrapper">
		<div class="controls">
			<label class="link-dates">
				<input type="checkbox" bind:checked={link} />
				Link dates
			</label>
			<div class="slider">
				<div class="range" style={`--lo:${lo};--hi:${hi};--max:${MAX}`}>
					<input
						type="range"
						min="0"
						max={MAX}
						step="1"
						value={lo}
						oninput={onLoInput}
						aria-label="Start month"
						class={lo === hi ? 'top' : ''}
					/>
					<input
						type="range"
						min="0"
						max={MAX}
						step="1"
						value={hi}
						oninput={onHiInput}
						aria-label="End month"
					/>
				</div>
				<div class="range-labels">
					<span>{MONTHS[lo]}</span>
					<span>{MONTHS[hi]}</span>
				</div>
			</div>
		</div>

		{#if error}
			<p class="error">Failed to load data: {error}</p>
		{:else}
			<Map {deaths} {startTimestamp} {endTimestamp} />
		{/if}
	</div>

	<div id="tableWrapper">
		{#if filteredDeaths.length > 0}
			<DeathsTable data={filteredDeaths} />
		{/if}
	</div>

	<Footer />
</div>
