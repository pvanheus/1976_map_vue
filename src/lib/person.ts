// Data model for the 1976 casualty records.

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
	hasBio?: boolean;
}

export const UNKNOWN = -1;

export function slugify(name: string): string {
	return name
		.trim()
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, '-')
		.replace(/^-+|-+$/g, '');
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
	if (d.hasBio) {
		parts.push(
			`<a class="popup-more" href="/people/${encodeURIComponent(d.id)}">More about ${escapeHtml(d.person)}</a>`,
		);
	}
	return parts.join('<br/>');
}
