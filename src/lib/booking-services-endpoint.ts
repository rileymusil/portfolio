import { buildBookingMenu, type SquareCatalogObject } from "./booking-services";

/* Web-standard request handler for the /book page's service menu, so the same
   code runs on a Vercel Edge Function or a Cloudflare Worker. It is the only
   place the Square access token is used: the site itself is static files, so
   the token cannot live there. */

const CORS_HEADERS = {
  /* The response is the public service menu, the same prices and descriptions
     the Square booking site shows anyone, and the site calls it from a
     different origin (GitHub Pages), so it is open. The token never leaves
     this function, and this function only ever reads the catalog. */
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, OPTIONS",
  "access-control-allow-headers": "content-type",
};

const SQUARE_API_BASE = {
  production: "https://connect.squareup.com",
  sandbox: "https://connect.squareupsandbox.com",
} as const;

/* Pinned so a change on Square's side cannot alter the response shape. */
export const SQUARE_API_VERSION = "2025-01-23";

/* A solo seller's catalog is one page; this only bounds a runaway cursor. */
const MAX_PAGES = 5;

export interface BookingServicesEnv {
  SQUARE_ACCESS_TOKEN?: string;
  /** "sandbox" to read a Square sandbox account; production otherwise. */
  SQUARE_ENVIRONMENT?: string;
}

interface SearchResponse {
  objects?: SquareCatalogObject[];
  related_objects?: SquareCatalogObject[];
  cursor?: string;
}

function json(
  body: unknown,
  status: number,
  extraHeaders: Record<string, string> = {},
): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      ...CORS_HEADERS,
      ...extraHeaders,
    },
  });
}

export async function handleBookingServicesRequest(
  request: Request,
  env: BookingServicesEnv,
  fetchImpl: typeof fetch = fetch,
): Promise<Response> {
  if (request.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: CORS_HEADERS });
  }
  if (request.method !== "GET") {
    return json({ error: "Use GET." }, 405);
  }

  const token = env.SQUARE_ACCESS_TOKEN?.trim();
  if (!token) {
    return json({ error: "Booking services are not configured." }, 503);
  }

  const base =
    env.SQUARE_ENVIRONMENT === "sandbox"
      ? SQUARE_API_BASE.sandbox
      : SQUARE_API_BASE.production;

  const objects: SquareCatalogObject[] = [];
  const related: SquareCatalogObject[] = [];
  let cursor: string | undefined;

  for (let page = 0; page < MAX_PAGES; page += 1) {
    let response: Response;
    try {
      response = await fetchImpl(`${base}/v2/catalog/search`, {
        method: "POST",
        headers: {
          authorization: `Bearer ${token}`,
          "square-version": SQUARE_API_VERSION,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          object_types: ["ITEM"],
          include_related_objects: true,
          ...(cursor ? { cursor } : {}),
        }),
      });
    } catch {
      return json({ error: "Could not reach Square." }, 502);
    }

    if (!response.ok) {
      /* Square's status says enough to debug (401 = bad token) without echoing
         its body, which could quote the request. */
      return json({ error: `Square answered ${response.status}.` }, 502);
    }

    const body = (await response.json()) as SearchResponse;
    objects.push(...(body.objects ?? []));
    related.push(...(body.related_objects ?? []));
    cursor = body.cursor;
    if (!cursor) break;
  }

  /* Prices change rarely, so a five-minute edge cache keeps Square's rate limit
     out of reach while an edit in Square still shows up within minutes. */
  return json(buildBookingMenu(objects, related), 200, {
    "cache-control":
      "public, max-age=60, s-maxage=300, stale-while-revalidate=3600",
  });
}
