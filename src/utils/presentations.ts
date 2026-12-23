export interface VideoEmbed {
    src: string;
    title: string;
    width: number;
    height: number;
}

const youtubeRegex =
    /^(?:https?:\/\/)?(?:(?:www\.|m\.|music\.)?youtube\.com\/(?:watch\?(?:[^#\s]*&)?v=|(?:embed|shorts|live|v)\/)|(?:www\.)?youtube-nocookie\.com\/embed\/|youtu\.be\/)([\w-]{11})(?:[?&#/]\S*)?$/i;
const vimeoRegex =
    /^(?:https?:\/\/)?(?:(?:www\.)?vimeo\.com\/(?:channels\/[\w-]+\/|groups\/[\w-]+\/videos\/|(?:album|showcase)\/\d+\/video\/)?|player\.vimeo\.com\/video\/)(\d+)(?:\/([\da-f]+))?\/?(?:[?#]\S*)?$/i;

/**
 * Verifies if the following url is a valid Youtube or Vimeo URL
 */
export function isValidVideoUrl(url: string) {
    if (youtubeRegex.test(url) || vimeoRegex.test(url)) return true;
    return false;
}

/**
 * 
 * @param input A URL string for a Youtube or Vimeo 
 * @returns 
 */
export async function getEmbedUrl(input: string) {
    const url = input.trim();

    const endpoint = youtubeRegex.test(input)
        ? "https://www.youtube.com/oembed"
        : vimeoRegex.test(input)
            ? "https://vimeo.com/api/oembed.json"
            : undefined;
    if (!endpoint) return undefined;
    
    const fullUrl = /^https?:\/\//i.test(url) ? url : `https://${url}`;
    const params = new URLSearchParams({ format: "json", url: fullUrl });

    try {
        const res = await fetch(`${endpoint}?${params}`);
        if (!res.ok) throw new Error(`Response status: ${res.status}`);

        const data: {
            title: string
            width: number
            height: number
            html: string
            [propName: string]: unknown
        } = await res.json();
        const src = data.html?.match(/src="([^"]+)"/)?.[1];
        if (!src) return undefined;

        return { src, title: data.title, width: data.width, height: data.height };
    } catch (error) {
        console.error(`Error fetching oEmbed data for ${url}`, error);
        return undefined;
    }
}
