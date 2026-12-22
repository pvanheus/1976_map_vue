// Build-time content: deaths JSON + per-person Markdown biographies.
import matter from 'gray-matter';
import { marked } from 'marked';
import deathsJson from '../../content/1976_cape_deaths.json';
import { slugify, type Person } from './person';

export interface BioMeta {
	id: string;
	name: string;
	born?: string;
	died?: string;
	birth_place?: string;
	portrait?: string;
	sources?: string | string[];
}

export interface Bio {
	html: string;
	meta: BioMeta;
}

export interface LoadedContent {
	deaths: Person[];
	bios: Record<string, Bio>;
}

type RawRecord = Omit<Person, 'id' | 'hasBio'> & { id?: string };

const mdFiles = import.meta.glob('/content/people/*.md', {
	query: '?raw',
	import: 'default',
	eager: true,
});

let cached: LoadedContent | null = null;

export function loadContent(): LoadedContent {
	if (cached) return cached;

	const deaths: Person[] = (deathsJson as unknown as RawRecord[]).map((r) => ({
		...r,
		id: r.id ?? slugify(r.person),
	}));

	const idSet = new Set(deaths.map((d) => d.id));

	const bios: Record<string, Bio> = {};
	for (const [path, source] of Object.entries(mdFiles)) {
		const id = path.split('/').pop()!.replace(/\.md$/, '');
		if (!idSet.has(id)) continue; // skip README.md and stray files
		const { data, content } = matter(source);
		bios[id] = {
			html: marked.parse(content, { async: false }) as string,
			meta: {
				id: data.id ?? id,
				name: data.name ?? id,
				born: data.born,
				died: data.died,
				birth_place: data.birth_place,
				portrait: data.portrait,
				sources: data.sources,
			},
		};
	}

	for (const d of deaths) {
		d.hasBio = d.id in bios;
	}

	cached = { deaths, bios };
	return cached;
}
