<script lang="ts">
	import '../app.css';
	import type { Snippet } from 'svelte';

	let { children }: { children: Snippet } = $props();
</script>

<svelte:head>
	<link rel="icon" type="image/png" sizes="16x16" href="/grave16x16.png" />
	<link rel="icon" type="image/png" sizes="32x32" href="/grave32x32.png" />
	<title>In memory of the 1976 uprising</title>
</svelte:head>

{@render children()}
