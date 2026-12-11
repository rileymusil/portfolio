/* The booking menu: Square's appointment services reshaped into what the /book
   page renders. Pure functions only, so the same code runs in the edge function
   that holds the Square token and in the tests. */

export interface BookingInline {
  text: string;
  bold: boolean;
}

export type BookingBlock =
  | { type: "paragraph"; content: BookingInline[] }
  | { type: "list"; items: BookingInline[][] };

export interface BookingOption {
  id: string;
  /** Null when the service has a single unnamed option ("Regular"). */
  name: string | null;
  priceLabel: string;
  durationLabel: string | null;
}

export interface BookingService {
  id: string;
  name: string;
  description: BookingBlock[];
  imageUrl: string | null;
  options: BookingOption[];
}

export interface BookingCategory {
  id: string;
  name: string;
  services: BookingService[];
}

export interface BookingMenu {
  categories: BookingCategory[];
}

/* ---------------------------------------------------------------------------
   The slice of Square's catalog objects this reads. Everything is optional
   because the API omits empty fields rather than sending nulls. */

interface SquareMoney {
  amount?: number;
  currency?: string;
}

export interface SquareVariation {
  id: string;
  is_deleted?: boolean;
  item_variation_data?: {
    name?: string;
    ordinal?: number;
    pricing_type?: "FIXED_PRICING" | "VARIABLE_PRICING";
    price_money?: SquareMoney;
    price_description?: string;
    service_duration?: number;
    available_for_booking?: boolean;
  };
}

export interface SquareCatalogObject {
  type: string;
  id: string;
  is_deleted?: boolean;
  item_data?: {
    name?: string;
    description?: string;
    description_html?: string;
    description_plaintext?: string;
    product_type?: string;
    is_archived?: boolean;
    ecom_visibility?: string;
    image_ids?: string[];
    categories?: { id: string; ordinal?: number }[];
    variations?: SquareVariation[];
  };
  category_data?: {
    name?: string;
    parent_category?: { ordinal?: number };
  };
  image_data?: {
    url?: string;
  };
}

const UNCATEGORISED_ID = "uncategorised";
const UNCATEGORISED_NAME = "More services";

/* ---------------------------------------------------------------------------
   Description HTML → blocks. Square stores rich descriptions as a small HTML
   subset. Rather than inject that into the page, it is parsed into paragraphs,
   lists and bold runs, and anything else is dropped: the browser only ever
   receives text. */

const NAMED_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
};

export function decodeEntities(text: string): string {
  return text.replace(
    /&(#x[0-9a-f]+|#[0-9]+|[a-z]+);/gi,
    (match, entity: string) => {
      if (entity[0] === "#") {
        const code =
          entity[1] === "x" || entity[1] === "X"
            ? Number.parseInt(entity.slice(2), 16)
            : Number.parseInt(entity.slice(1), 10);
        return Number.isFinite(code) && code > 0 && code <= 0x10ffff
          ? String.fromCodePoint(code)
          : match;
      }
      return NAMED_ENTITIES[entity.toLowerCase()] ?? match;
    },
  );
}

function pushInline(
  target: BookingInline[],
  text: string,
  bold: boolean,
): void {
  if (!text) return;
  const last = target[target.length - 1];
  if (last && last.bold === bold) {
    last.text += text;
  } else {
    target.push({ text, bold });
  }
}

/** Collapses whitespace, trims the run's ends, and drops runs left empty. */
function tidyInlines(inlines: BookingInline[]): BookingInline[] {
  const collapsed = inlines.map((inline) => ({
    ...inline,
    text: inline.text.replace(/\s+/g, " "),
  }));
  if (collapsed.length > 0) {
    collapsed[0].text = collapsed[0].text.trimStart();
    const last = collapsed[collapsed.length - 1];
    last.text = last.text.trimEnd();
  }
  return collapsed.filter((inline) => inline.text.length > 0);
}

export function parseDescriptionHtml(html: string): BookingBlock[] {
  const blocks: BookingBlock[] = [];
  let paragraph: BookingInline[] | null = null;
  let list: BookingInline[][] | null = null;
  let item: BookingInline[] | null = null;
  let boldDepth = 0;

  const closeParagraph = () => {
    if (paragraph) {
      const content = tidyInlines(paragraph);
      if (content.length > 0) blocks.push({ type: "paragraph", content });
      paragraph = null;
    }
  };
  const closeItem = () => {
    if (item && list) {
      const content = tidyInlines(item);
      if (content.length > 0) list.push(content);
    }
    item = null;
  };
  const closeList = () => {
    closeItem();
    if (list && list.length > 0) blocks.push({ type: "list", items: list });
    list = null;
  };

  const token = /<\s*(\/?)\s*([a-z][a-z0-9]*)\b[^>]*>|([^<]+)|</gi;
  for (const match of html.matchAll(token)) {
    const [whole, closing, rawTag, rawText] = match;
    const tag = rawTag?.toLowerCase();

    if (tag === undefined) {
      // Text, or a stray "<" that opened no tag: either way, plain text.
      const text = decodeEntities(rawText ?? whole);
      const bold = boldDepth > 0;
      if (item) {
        pushInline(item, text, bold);
      } else if (!list) {
        paragraph ??= [];
        pushInline(paragraph, text, bold);
      }
      continue;
    }

    switch (tag) {
      case "strong":
      case "b":
        boldDepth = Math.max(0, boldDepth + (closing ? -1 : 1));
        break;
      case "p":
      case "div":
        if (!item) closeParagraph();
        break;
      case "br":
        if (item) pushInline(item, " ", boldDepth > 0);
        else if (paragraph) pushInline(paragraph, " ", boldDepth > 0);
        break;
      case "ul":
      case "ol":
        if (closing) {
          closeList();
        } else {
          closeParagraph();
          closeList();
          list = [];
        }
        break;
      case "li":
        if (!list) {
          closeParagraph();
          list = [];
        }
        closeItem();
        if (!closing) item = [];
        break;
      default:
        // Any other tag (em, span, a, script…) is dropped; its text is kept.
        break;
    }
  }

  closeParagraph();
  closeList();
  return blocks;
}

function plaintextBlocks(text: string): BookingBlock[] {
  return text
    .split(/\n\s*\n|\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => ({
      type: "paragraph",
      content: [{ text: line, bold: false }],
    }));
}

/* ---------------------------------------------------------------------------
   Prices and durations. */

export function formatPrice(money: SquareMoney | undefined): string | null {
  if (!money || typeof money.amount !== "number") return null;
  if (money.amount === 0) return "Free";
  const whole = money.amount % 100 === 0;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: money.currency ?? "USD",
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: whole ? 0 : 2,
  }).format(money.amount / 100);
}

export function formatDuration(ms: number | undefined): string | null {
  if (typeof ms !== "number" || ms <= 0) return null;
  const totalMinutes = Math.round(ms / 60_000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return `${minutes} min`;
  if (minutes === 0) return `${hours} hr`;
  return `${hours} hr ${minutes} min`;
}

function priceLabel(
  data: NonNullable<SquareVariation["item_variation_data"]>,
): string {
  const description = data.price_description?.trim();
  if (data.pricing_type === "VARIABLE_PRICING") {
    return description || "Price varies";
  }
  return formatPrice(data.price_money) ?? description ?? "Price varies";
}

/* ---------------------------------------------------------------------------
   Catalog → menu. */

function isBookableService(object: SquareCatalogObject): boolean {
  const data = object.item_data;
  if (object.type !== "ITEM" || object.is_deleted || !data) return false;
  if (data.product_type !== "APPOINTMENTS_SERVICE") return false;
  if (data.is_archived) return false;
  if (
    data.ecom_visibility === "HIDDEN" ||
    data.ecom_visibility === "UNAVAILABLE"
  ) {
    return false;
  }
  return true;
}

function toOptions(variations: SquareVariation[] = []): BookingOption[] {
  const bookable = variations
    .filter(
      (v) =>
        !v.is_deleted && v.item_variation_data?.available_for_booking !== false,
    )
    .sort(
      (a, b) =>
        (a.item_variation_data?.ordinal ?? 0) -
        (b.item_variation_data?.ordinal ?? 0),
    );

  return bookable.map((variation) => {
    const data = variation.item_variation_data ?? {};
    const rawName = data.name?.trim() ?? "";
    const unnamed =
      bookable.length === 1 && (rawName === "" || rawName === "Regular");
    const name = unnamed ? null : rawName || null;
    /* "2 hours" already says how long; repeating "2 hr" beside it is noise. */
    const nameStatesLength =
      name !== null && /\b(min|mins|minutes?|hrs?|hours?)\b/i.test(name);
    return {
      id: variation.id,
      name,
      priceLabel: priceLabel(data),
      durationLabel: nameStatesLength
        ? null
        : formatDuration(data.service_duration),
    };
  });
}

function toDescription(
  data: NonNullable<SquareCatalogObject["item_data"]>,
): BookingBlock[] {
  if (data.description_html) {
    const blocks = parseDescriptionHtml(data.description_html);
    if (blocks.length > 0) return blocks;
  }
  const plain = data.description_plaintext ?? data.description ?? "";
  return plaintextBlocks(plain);
}

export function buildBookingMenu(
  objects: SquareCatalogObject[],
  relatedObjects: SquareCatalogObject[] = [],
): BookingMenu {
  const all = [...objects, ...relatedObjects];
  const images = new Map<string, string>();
  const categoryInfo = new Map<string, { name: string; ordinal: number }>();

  for (const object of all) {
    if (object.type === "IMAGE" && object.image_data?.url) {
      images.set(object.id, object.image_data.url);
    }
    if (
      object.type === "CATEGORY" &&
      !object.is_deleted &&
      object.category_data
    ) {
      categoryInfo.set(object.id, {
        name: object.category_data.name?.trim() || "Services",
        ordinal:
          object.category_data.parent_category?.ordinal ??
          Number.MAX_SAFE_INTEGER,
      });
    }
  }

  const buckets = new Map<
    string,
    { service: BookingService; ordinal: number }[]
  >();
  const addTo = (
    categoryId: string,
    service: BookingService,
    ordinal: number,
  ) => {
    const bucket = buckets.get(categoryId) ?? [];
    bucket.push({ service, ordinal });
    buckets.set(categoryId, bucket);
  };

  for (const object of objects) {
    if (!isBookableService(object)) continue;
    const data = object.item_data!;
    const options = toOptions(data.variations);
    if (options.length === 0) continue;

    const service: BookingService = {
      id: object.id,
      name: data.name?.trim() || "Service",
      description: toDescription(data),
      imageUrl:
        (data.image_ids ?? []).map((id) => images.get(id)).find(Boolean) ??
        null,
      options,
    };

    /* A service listed in two categories on Square (Event Coverage sits in
       Photography and Video) appears in both here too, as it does there. */
    const known = (data.categories ?? []).filter((entry) =>
      categoryInfo.has(entry.id),
    );
    if (known.length === 0) {
      addTo(UNCATEGORISED_ID, service, 0);
    }
    for (const entry of known) {
      addTo(entry.id, service, entry.ordinal ?? 0);
    }
  }

  const categories: (BookingCategory & { ordinal: number })[] = [];
  for (const [id, entries] of buckets) {
    const info =
      id === UNCATEGORISED_ID
        ? { name: UNCATEGORISED_NAME, ordinal: Number.MAX_SAFE_INTEGER }
        : categoryInfo.get(id)!;
    categories.push({
      id,
      name: info.name,
      ordinal: info.ordinal,
      services: entries
        .sort(
          (a, b) =>
            a.ordinal - b.ordinal ||
            a.service.name.localeCompare(b.service.name),
        )
        .map((entry) => entry.service),
    });
  }

  categories.sort(
    (a, b) => a.ordinal - b.ordinal || a.name.localeCompare(b.name),
  );
  return {
    categories: categories.map(({ id, name, services }) => ({
      id,
      name,
      services,
    })),
  };
}

/* ---------------------------------------------------------------------------
   The browser's side: check that what the endpoint sent has the shape the page
   renders, so a misconfigured URL shows the fallback instead of crashing. */

export function isBookingMenu(value: unknown): value is BookingMenu {
  if (typeof value !== "object" || value === null) return false;
  const categories = (value as { categories?: unknown }).categories;
  return (
    Array.isArray(categories) &&
    categories.every(
      (category) =>
        typeof category === "object" &&
        category !== null &&
        typeof category.name === "string" &&
        Array.isArray(category.services) &&
        category.services.every(
          (service: unknown) =>
            typeof service === "object" &&
            service !== null &&
            typeof (service as BookingService).name === "string" &&
            Array.isArray((service as BookingService).options) &&
            Array.isArray((service as BookingService).description),
        ),
    )
  );
}

export async function fetchBookingMenu(
  endpoint: string,
  fetchImpl: typeof fetch = fetch,
): Promise<BookingMenu> {
  const response = await fetchImpl(endpoint, {
    headers: { accept: "application/json" },
  });
  if (!response.ok) {
    throw new Error(`Booking services answered ${response.status}.`);
  }
  const body: unknown = await response.json();
  if (!isBookingMenu(body)) {
    throw new Error("Booking services sent an unexpected response.");
  }
  return body;
}
