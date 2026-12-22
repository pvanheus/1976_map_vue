// Data model + loading for the 1976 casualty records.

export interface Person {
	id: string;
	person: string;
	age?: string;
	date_of_death?: string;
	place?: string;
	detail?: string;
	sex?: string;
	latitude: number;
	longitude: number;
	timestamp: number; // epoch seconds; -1 = unknown date
}

export const UNKNOWN = -1;

const DATA_URL =
	'https://raw.githubusercontent.com/pvanheus/1976/master/1976_cape_deaths.json';

export function slugify(name: string): string {
	return name
		.trim()
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
}

export async function fetchDeaths(
	fetchFn: typeof fetch = fetch,
): Promise<Person[]> {
	const res = await fetchFn(DATA_URL);
	if (!res.ok) throw new Error(`Failed to load data (${res.status})`);
	const rows = (await res.json()) as Omit<Person, 'id'>[];
	return rows.map((p) => ({ ...p, id: slugify(p.person) }));
}

function escapeHtml(s: string): string {
	return s
		.replaceAll('&', '&amp;')
		.replaceAll('<', '&lt;')
		.replaceAll('>', '&gt;')
		.replaceAll('"', '&quot;')
		.replaceAll("'", '&#39;');
}

/** Leaflet popup content as an escaped HTML string. */
export function popupHtml(d: Person): string {
	const name =
		d.age && d.age !== 'Unknown' ? `${d.person}. Age: ${d.age}` : d.person;
	const date = d.date_of_death ?? 'Unknown';
	const detail = d.detail && d.detail !== 'Unknown' ? d.detail : '';
	const parts = [
		`<b>${escapeHtml(name)}</b>`,
		`<span class="deathdate">${escapeHtml(date)}</span>`,
		`<span class="location">${escapeHtml(d.place ?? '')}</span>`,
	];
	if (detail)
		parts.push(`<span class="deathdetail">${escapeHtml(detail)}</span>`);
	return parts.join('<br/>');
}
