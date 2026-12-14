import { getCollection } from "astro:content";

const tags = await getCollection("tags");

/**
 * Returns a Tag object with the specified UUID if found
 * @param tagId A single Tag UUID
 */
export async function getTag(tagId: string | undefined) {
	const foundTag = tags.find((tag) => tag.id === tagId);
	return foundTag;
}

/**
 * Returns Tag objects for all Tag UUIDs that can be found
 * @param tagIds An array of Tag UUIDs
 */
export function getTags(tagIds?: string[]) {
    return (tagIds ?? []).flatMap((tagId) => {
        const tag = tags.find((tag) => tag.id === tagId);
        return tag ? [tag] : [];
    });
}
