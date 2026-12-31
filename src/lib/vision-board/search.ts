/* Photo search for the board: Pixabay, falling back to Wikimedia Commons
   (no key needed) if Pixabay fails. Both serve images that a canvas may cut,
   because they allow cross-origin use. */

export interface PhotoResult {
  id: string;
  thumb: string;
  /* The image that gets cut, at a size good for a board. */
  full: string;
  width: number;
  height: number;
  credit: string;
  link: string;
  /* One of Riley's own photos. */
  mine?: boolean;
}

export interface SearchPage {
  results: PhotoResult[];
  hasMore: boolean;
  source: "Pixabay" | "Wikimedia Commons";
}

/* Riley's free Pixabay key. Pixabay's free keys are meant for browser use,
   so it ships in the page either way. NEXT_PUBLIC_PIXABAY_KEY overrides it. */
export const PIXABAY_KEY =
  process.env.NEXT_PUBLIC_PIXABAY_KEY || "57242852-fd83be8d02f2a4a2cbc179b07";

interface PixabayHit {
  id: number;
  previewURL: string;
  webformatURL: string;
  largeImageURL: string;
  imageWidth: number;
  imageHeight: number;
  user: string;
  pageURL: string;
}

export function mapPixabay(
  data: { totalHits?: number; hits?: PixabayHit[] },
  page: number,
  perPage: number,
): SearchPage {
  const hits = data.hits ?? [];
  return {
    source: "Pixabay",
    hasMore: page * perPage < (data.totalHits ?? 0),
    results: hits.map((hit) => ({
      id: `pixabay-${hit.id}`,
      /* The small preview comes from Pixabay's CDN, which is meant for
         showing search results; the bigger file is only fetched on pick. */
      thumb: hit.previewURL || hit.webformatURL,
      full: hit.largeImageURL || hit.webformatURL,
      width: hit.imageWidth,
      height: hit.imageHeight,
      credit: `${hit.user} on Pixabay`,
      link: hit.pageURL,
    })),
  };
}

interface CommonsPage {
  pageid: number;
  title: string;
  imageinfo?: {
    url: string;
    thumburl?: string;
    thumbwidth?: number;
    thumbheight?: number;
    descriptionurl: string;
    mime?: string;
    extmetadata?: { Artist?: { value?: string } };
  }[];
}

function stripTags(html: string): string {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function mapCommons(data: {
  continue?: { gsroffset?: number };
  query?: { pages?: Record<string, CommonsPage> | CommonsPage[] };
}): SearchPage {
  const raw = data.query?.pages ?? [];
  const pages = (Array.isArray(raw) ? raw : Object.values(raw)).sort(
    (a, b) =>
      ((a as { index?: number }).index ?? 0) -
      ((b as { index?: number }).index ?? 0),
  );
  return {
    source: "Wikimedia Commons",
    hasMore: Boolean(data.continue),
    results: pages.flatMap((page) => {
      const info = page.imageinfo?.[0];
      if (
        !info?.thumburl ||
        !/^image\/(jpeg|png|webp)$/.test(info.mime ?? "")
      ) {
        return [];
      }
      const artist = stripTags(info.extmetadata?.Artist?.value ?? "");
      return [
        {
          id: `commons-${page.pageid}`,
          thumb: info.thumburl.replace(/\/\d+px-/, "/400px-"),
          full: info.thumburl,
          width: info.thumbwidth ?? 1200,
          height: info.thumbheight ?? 800,
          credit: artist
            ? `${artist} on Wikimedia Commons`
            : "Wikimedia Commons",
          link: info.descriptionurl,
        },
      ];
    }),
  };
}

const PER_PAGE = 24;

export async function searchPhotos(
  query: string,
  page: number,
  signal?: AbortSignal,
): Promise<SearchPage> {
  if (PIXABAY_KEY) {
    try {
      return await searchPixabay(query, page, signal);
    } catch (error) {
      if ((error as Error).name === "AbortError") {
        throw error;
      }
    }
  }
  return searchCommons(query, page, signal);
}

async function searchPixabay(
  query: string,
  page: number,
  signal?: AbortSignal,
): Promise<SearchPage> {
  {
    const params = new URLSearchParams({
      key: PIXABAY_KEY,
      q: query.slice(0, 100),
      image_type: "photo",
      safesearch: "true",
      per_page: String(PER_PAGE),
      page: String(page),
    });
    const response = await fetch(`https://pixabay.com/api/?${params}`, {
      signal,
    });
    if (!response.ok) {
      throw new Error(`Search failed (${response.status})`);
    }
    return mapPixabay(await response.json(), page, PER_PAGE);
  }
}

async function searchCommons(
  query: string,
  page: number,
  signal?: AbortSignal,
): Promise<SearchPage> {
  const params = new URLSearchParams({
    action: "query",
    format: "json",
    origin: "*",
    generator: "search",
    gsrsearch: `${query} filetype:bitmap`,
    gsrnamespace: "6",
    gsrlimit: String(PER_PAGE),
    gsroffset: String((page - 1) * PER_PAGE),
    prop: "imageinfo",
    iiprop: "url|mime|extmetadata",
    iiextmetadatafilter: "Artist",
    iiurlwidth: "1200",
  });
  const response = await fetch(
    `https://commons.wikimedia.org/w/api.php?${params}`,
    {
      signal,
    },
  );
  if (!response.ok) {
    throw new Error(`Search failed (${response.status})`);
  }
  return mapCommons(await response.json());
}
