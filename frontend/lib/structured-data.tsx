import { getStack } from '@/lib/content';
import { dictionaries, type Lang, LANGS, localePath } from '@/lib/i18n';
import { hasPortrait, person, portraitPath, SITE_URL } from '@/lib/site';

// Structured data (schema.org, JSON-LD) so search engines and AI tools read who the site
// is about without guessing from the HTML. Every page carries the WebSite and the Person;
// the home page adds a ProfilePage whose main entity is that Person. The nodes point to
// each other by @id, so they describe one person and one site across both languages.

const absolute = (path: string) => new URL(path, SITE_URL).href;

export const PERSON_ID = absolute('/#person');
export const WEBSITE_ID = absolute('/#website');

type Node = Record<string, unknown>;

export function personNode(lang: Lang): Node {
	return {
		'@type': 'Person',
		'@id': PERSON_ID,
		name: person.name,
		alternateName: 'Juan José Duque S.',
		jobTitle: person.role,
		description: dictionaries[lang].home.description,
		url: absolute('/'),
		...(hasPortrait ? { image: absolute(portraitPath) } : {}),
		sameAs: [person.linkedin],
		address: { '@type': 'PostalAddress', addressCountry: 'CO' },
		knowsLanguage: [...LANGS],
		// The same stack the home page lists, so the two never drift apart.
		knowsAbout: getStack('en').flatMap((group) => group.items),
	};
}

export function websiteNode(): Node {
	return {
		'@type': 'WebSite',
		'@id': WEBSITE_ID,
		url: absolute('/'),
		name: person.name,
		inLanguage: [...LANGS],
		author: { '@id': PERSON_ID },
	};
}

export function profilePageNode(lang: Lang): Node {
	const url = absolute(localePath(lang, '/'));
	return {
		'@type': 'ProfilePage',
		'@id': `${url}#profile`,
		url,
		name: `${person.name} · ${person.role}`,
		inLanguage: lang,
		isPartOf: { '@id': WEBSITE_ID },
		mainEntity: { '@id': PERSON_ID },
	};
}

export const siteGraph = (lang: Lang) => graph([websiteNode(), personNode(lang)]);
export const profilePageGraph = (lang: Lang) => graph([profilePageNode(lang)]);

function graph(nodes: Node[]) {
	return { '@context': 'https://schema.org', '@graph': nodes };
}

// JSON.stringify does not escape "<", so a value containing "</script>" could close the
// tag early. Escaping it as < keeps the JSON valid and the tag closed (Next.js guide).
export function JsonLd({ data }: { data: object }) {
	return (
		<script
			type="application/ld+json"
			dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
		/>
	);
}
