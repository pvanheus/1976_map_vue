<script lang="ts">
	import type { Bio } from '#lib/content';
	import type { Person } from '#lib/person';

	let { data }: { data: { death: Person | null; bio: Bio | null } } = $props();

	const death = $derived(data.death);
	const bio = $derived(data.bio);
	const name = $derived(death?.person ?? bio?.meta.name ?? 'Unknown');
	const sources = $derived(
		bio == null || bio.meta.sources == null
			? []
			: Array.isArray(bio.meta.sources)
				? bio.meta.sources
				: [bio.meta.sources],
	);
</script>

<svelte:head>
	<title>{name} — 1976 Death Map</title>
	<meta
		name="description"
		content={`Biographical information about ${name}, a casualty of the 1976 uprising.`}
	/>
</svelte:head>

<div class="person container">
	<p class="back"><a href="/">← Back to map</a></p>

	{#if death}
		<article class="card">
			<header class="person-header">
				<h1>{death.person}</h1>
				<dl class="record">
					{#if death.age && death.age !== 'Unknown'}
						<div>
							<dt>Age</dt>
							<dd>{death.age}</dd>
						</div>
					{/if}
					<div>
						<dt>Date of death</dt>
						<dd>{death.date_of_death ?? 'Unknown'}</dd>
					</div>
					{#if death.place}
						<div>
							<dt>Place</dt>
							<dd>{death.place}</dd>
						</div>
					{/if}
					{#if death.detail && death.detail !== 'Unknown'}
						<div>
							<dt>Cause of death</dt>
							<dd>{death.detail}</dd>
						</div>
					{/if}
				</dl>
				<p class="view-map">
					<a href={`/?focus=${encodeURIComponent(death.id)}`}>View on map</a>
				</p>
			</header>

			{#if bio}
				{#if bio.meta.born || bio.meta.birth_place}
					<dl class="record bio-meta">
						{#if bio.meta.born}
							<div>
								<dt>Born</dt>
								<dd>{bio.meta.born}</dd>
							</div>
						{/if}
						{#if bio.meta.birth_place}
							<div>
								<dt>Birthplace</dt>
								<dd>{bio.meta.birth_place}</dd>
							</div>
						{/if}
					</dl>
				{/if}
				<div class="bio">{@html bio.html}</div>
				{#if sources.length > 0}
					<section class="sources">
						<h2>Sources</h2>
						<ul>
							{#each sources as s}
								<li>{s}</li>
							{/each}
						</ul>
					</section>
				{/if}
			{:else}
				<p class="empty">
					No further biographical information has been added yet.
				</p>
			{/if}
		</article>
	{:else}
		<p>Person not found.</p>
	{/if}
</div>
