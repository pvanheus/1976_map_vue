<script lang="ts">
	import Info from '@lucide/svelte/icons/info';
	import type { Person } from '#lib/person';

	let { data }: { data: Person[] } = $props();

	type SortKey = 'person' | 'date_of_death' | 'age' | 'place' | 'detail';
	const columns: { key: SortKey; label: string }[] = [
		{ key: 'person', label: 'Name' },
		{ key: 'date_of_death', label: 'Date of Death' },
		{ key: 'age', label: 'Age' },
		{ key: 'place', label: 'Place' },
		{ key: 'detail', label: 'COD' },
	];

	let placeFilter = $state('');
	let sortKey = $state<SortKey>('person');
	let sortAsc = $state(true);

	const filtered = $derived.by(() => {
		const q = placeFilter.trim().toLowerCase();
		const rows = q
			? data.filter((d) => (d.place ?? '').toLowerCase().includes(q))
			: [...data];
		rows.sort((a, b) => {
			const c = compare(sortValue(a, sortKey), sortValue(b, sortKey));
			return sortAsc ? c : -c;
		});
		return rows;
	});

	function sortValue(d: Person, key: SortKey): string | number {
		if (key === 'date_of_death') return d.timestamp;
		return d[key] ?? '';
	}

	function compare(a: string | number, b: string | number): number {
		if (typeof a === 'number' && typeof b === 'number') return a - b;
		return String(a).localeCompare(String(b));
	}

	function toggleSort(key: SortKey) {
		if (sortKey === key) sortAsc = !sortAsc;
		else {
			sortKey = key;
			sortAsc = true;
		}
	}

	function indicator(key: SortKey): string {
		if (sortKey !== key) return '';
		return sortAsc ? ' ▲' : ' ▼';
	}

	function codText(d: Person): string {
		return d.detail && d.detail !== 'Unknown' ? d.detail : '';
	}
</script>

<div class="table-wrap">
	<div class="filter-row">
		<label for="place-filter">Filter by place of death:</label>
		<input
			id="place-filter"
			type="text"
			bind:value={placeFilter}
			placeholder="e.g. Gugulethu"
		/>
	</div>
	<div class="table-scroll">
		<table>
			<colgroup>
				<col class="col-name" />
				<col class="col-date" />
				<col class="col-age" />
				<col class="col-place" />
				<col />
				<col class="col-info" />
			</colgroup>
			<thead>
				<tr>
					{#each columns as col (col.key)}
						<th>
							<button type="button" onclick={() => toggleSort(col.key)}>
								{col.label}{indicator(col.key)}
							</button>
						</th>
					{/each}
					<th class="info-col" aria-label="More information"></th>
				</tr>
			</thead>
			<tbody>
				{#each filtered as d (d.id)}
					<tr>
						<td class="truncate" title={d.person}>{d.person}</td>
						<td class="nowrap">{d.date_of_death ?? 'Unknown'}</td>
						<td class="nowrap">{d.age ?? ''}</td>
						<td class="truncate" title={d.place || undefined}>
							{d.place ?? ''}
						</td>
						<td title={codText(d) || undefined}>
							<span class="cod-clamp">{codText(d)}</span>
						</td>
						<td class="info-col">
							{#if d.hasBio}
								<a
									class="info-link"
									href={`/people/${encodeURIComponent(d.id)}`}
									title={`More about ${d.person}`}
									aria-label={`More about ${d.person}`}
								>
									<Info size={16} />
								</a>
							{:else}
								<span class="info-off" title="No further information yet">
									<Info size={16} aria-hidden="true" />
								</span>
							{/if}
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>
</div>

<style>
	.table-wrap {
		margin-top: 24px;
	}
	.filter-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: 8px;
		margin-bottom: 12px;
	}
	.filter-row input {
		flex: 1 1 220px;
		padding: 6px 8px;
		border: 1px solid #ccc;
		border-radius: 4px;
		min-width: 220px;
	}
	.table-scroll {
		overflow-x: auto;
	}
	table {
		width: 100%;
		min-width: 700px;
		border-collapse: collapse;
		font-size: 0.95rem;
		table-layout: fixed;
	}
	.col-name {
		width: 26%;
	}
	.col-date {
		width: 17ch;
	}
	.col-age {
		width: 11ch;
	}
	.col-place {
		width: 17ch;
	}
	.col-info {
		width: 32px;
	}
	.truncate {
		white-space: nowrap;
		overflow: hidden;
		text-overflow: ellipsis;
	}
	.nowrap {
		white-space: nowrap;
	}
	.cod-clamp {
		display: -webkit-box;
		-webkit-line-clamp: 2;
		line-clamp: 2;
		-webkit-box-orient: vertical;
		overflow: hidden;
	}
	th,
	td {
		text-align: left;
		padding: 8px 10px;
		border-bottom: 1px solid #eee;
		vertical-align: top;
	}
	th button {
		background: none;
		border: 0;
		padding: 0;
		font: inherit;
		font-weight: 700;
		cursor: pointer;
		color: inherit;
		white-space: nowrap;
	}
	th button:hover {
		color: #2191f2;
	}
	tbody tr:nth-child(even) {
		background: #fafafa;
	}
	.info-col {
		text-align: center;
	}
	.info-link {
		display: inline-flex;
		color: #2191f2;
	}
	.info-link:hover {
		color: #0b6bcb;
	}
	.info-off {
		display: inline-flex;
		color: #c0c6cc;
	}
</style>
