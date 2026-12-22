import { loadContent } from '#lib/content';

export function load() {
	const { deaths } = loadContent();
	return { deaths };
}
