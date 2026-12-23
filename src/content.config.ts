// Defining schemas for content
import { defineCollection } from "astro:content";
import { docsLoader } from "@astrojs/starlight/loaders";
import { docsSchema } from "@astrojs/starlight/schema";
import { locales } from "@i18n/ui";
import { file, glob } from "astro/loaders";
import { z } from "astro/zod";

const urlOrPath = z.string().refine(
	(value) => {
		if (/^\/(?!\/)\S*$/.test(value)) return true;

		try {
			const { protocol } = new URL(value);
			return protocol === "http:" || protocol === "https:";
		} catch {
			return false;
		}
	},
	{ message: 'Must be an http(s) URL or a local path starting with "/"' },
);

const tags = defineCollection({
	loader: file("src/content/tags.json"),
	schema: z
		.object({
			lang: z.array(z.string()),
			label: z.string(),
			id: z.uuid(),
			description: z.string(),
		})
		.and(
			z.partialRecord(
				z.enum(locales),
				z.object({
					label: z.string(),
					id: z.uuid(),
					description: z.string(),
				}),
			),
		),
});

const update = defineCollection({
	loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/updates" }),
	schema: z.object({
		title: z.string(),
		author: z.string(),
		date: z.coerce.date(),
		tagIds: z.array(z.string()).optional(),
		description: z.string(),
		showToc: z.boolean().optional().default(false),
		updatedDate: z.coerce.date().optional(),
	}),
});

const guideline = defineCollection({
	loader: glob({ pattern: "**/*.{md,mdx}", base: "./src/content/guidelines" }),
	schema: z.object({
		title: z.string(),
		lastUpdated: z.coerce.date(),
		version: z.string(),
		showToc: z.boolean().optional().default(true),
	}),
});

const presentation = defineCollection({
	loader: glob({ pattern: "**/*.json", base: "./src/content/presentations" }),
	schema: z.object({
		title: z.string(),
		thumbnail: z.url().optional().or(z.literal("")),
		date: z.coerce.date(),
		description: z.string().optional(),
		videos: z.array(
			z.discriminatedUnion("type", [
				z.object({
					type: z.literal("internal_video"),
					label: z.string(),
					video_file: z.url(),
					subtitles: z.url().optional().or(z.literal("")),
				}),
				z.object({
					type: z.literal("external_video"),
					label: z.string(),
					url: z.url(),
				}),
			]),).optional(),
		slides: z.array(
			z.object({
				label: z.string().optional(),
				file: z.url(),
			}),
		).optional(),
		transcripts: z.array(
			z.object({
				label: z.string().optional(),
				body: z.string(),
			}),
		).optional(),
	}),
});

const authors = defineCollection({
	loader: glob({ pattern: "**/*.json", base: "./src/content/authors" }),
	schema: z.object({
		name: z.string(),
		photo: z.string().optional(),
		bio: z.string().optional(),
	}),
});

const home = defineCollection({
	loader: glob({ pattern: "**/home.json", base: "./src/content/pages" }),
	schema: z.object({
		hero: z.object({
			heading: z.string(),
			subheading: z.string(),
		}),
		aboutHyperLayering: z.array(
			z.object({
				sectionTitle: z.string(),
				sectionBody: z.string(),
			}),
		),
		aboutCloser: z.string(),
	}),
});

const about = defineCollection({
	loader: glob({ pattern: "**/about.json", base: "./src/content/pages" }),
	schema: z.object({
		header: z.string(),
		about: z.string(),
	}),
});

const layerCollections = defineCollection({
	loader: glob({
		pattern: "**/layerCollections.json",
		base: "./src/content/pages",
	}),
	schema: z.object({
		header: z.string(),
		layerCollections: z.array(
			z.object({
				label: z.string(),
				url: urlOrPath,
				image: urlOrPath,
			}),
		),
	}),
});

const docs = defineCollection({
	loader: docsLoader(),
	schema: docsSchema(),
});

const header = defineCollection({
	loader: glob({ pattern: "**/header.json", base: "./src/content/navigation" }),
	schema: z.object({
		navLinks: z.array(
			z.object({
				link: urlOrPath,
				linkLabel: z.string(),
			}),
		),
	}),
});

const footer = defineCollection({
	loader: glob({ pattern: "**/footer.json", base: "./src/content/navigation" }),
	schema: z.object({
		navGroup: z.array(
			z.object({
				groupTitle: z.string(),
				navLinks: z.array(
					z.object({
						linkLabel: z.string(),
						isExternal: z.boolean().optional(),
						link: urlOrPath,
					}),
				),
			}),
		),
	}),
});

export const collections = {
	update,
	guideline,
	presentation,
	docs,
	authors,
	tags,
	home,
	about,
	layerCollections,
	header,
	footer,
};
