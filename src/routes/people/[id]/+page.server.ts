import { loadContent, type Bio } from '#lib/content';
import type { Person } from '#lib/person';

export function entries() {
	return loadContent().deaths.map((d) => ({ id: d.id }));
}

export function load({ params }: { params: { id: string } }): {
	death: Person | null;
	bio: Bio | null;
} {
	const { deaths, bios } = loadContent();
	const death = deaths.find((d) => d.id === params.id) ?? null;
	return { death, bio: bios[params.id] ?? null };
}
