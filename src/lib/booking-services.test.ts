import { describe, expect, it, vi } from "vitest";
import {
  buildBookingMenu,
  fetchBookingMenu,
  formatDuration,
  formatPrice,
  isBookingMenu,
  parseDescriptionHtml,
  type SquareCatalogObject,
} from "./booking-services";
import {
  catalogObjects,
  relatedObjects,
  variation,
} from "./booking-services.fixtures";

describe("buildBookingMenu", () => {
  const menu = buildBookingMenu(catalogObjects, relatedObjects);

  it("orders categories as Square does", () => {
    expect(menu.categories.map((category) => category.name)).toEqual([
      "Photography",
      "Video",
      "Consults",
    ]);
  });

  it("drops archived services and non-appointment items", () => {
    const names = menu.categories.flatMap((c) => c.services.map((s) => s.name));
    expect(names).not.toContain("Promo Video");
    expect(names).not.toContain("T-shirt");
  });

  it("lists a service under each of its categories", () => {
    const [photography, video] = menu.categories;
    expect(photography.services.map((s) => s.name)).toEqual([
      "Senior/Grad Session",
      "Event Coverage",
    ]);
    expect(video.services.map((s) => s.name)).toEqual(["Event Coverage"]);
  });

  it("keeps Square's option order with formatted prices and lengths", () => {
    const senior = menu.categories[0].services[0];
    expect(senior.options).toEqual([
      {
        id: "SENIOR_STANDARD",
        name: "Standard",
        priceLabel: "$120",
        durationLabel: "1 hr 30 min",
      },
      {
        id: "SENIOR_MINI",
        name: "Mini",
        priceLabel: "$75",
        durationLabel: "45 min",
      },
    ]);
  });

  it("hides the name of a lone 'Regular' option and uses the price label", () => {
    const call = menu.categories[2].services[0];
    expect(call.options).toEqual([
      { id: "CALL_V", name: null, priceLabel: "Free", durationLabel: "30 min" },
    ]);
  });

  it("leaves out the length when the option name already gives it", () => {
    const event = menu.categories[0].services[1];
    expect(event.options[0]).toMatchObject({
      name: "2 hours",
      durationLabel: null,
      priceLabel: "$100",
    });
  });

  it("uses the first image that resolves", () => {
    expect(menu.categories[0].services[0].imageUrl).toBe(
      "https://items-images-production.s3.amazonaws.com/senior.jpeg",
    );
    expect(menu.categories[0].services[1].imageUrl).toBeNull();
  });

  it("falls back to the plaintext description", () => {
    expect(menu.categories[0].services[1].description).toEqual([
      {
        type: "paragraph",
        content: [{ text: "Full photo and video coverage.", bold: false }],
      },
    ]);
  });

  it("puts services with no known category last", () => {
    const orphan: SquareCatalogObject = {
      type: "ITEM",
      id: "ORPHAN",
      item_data: {
        name: "Orphan",
        product_type: "APPOINTMENTS_SERVICE",
        variations: [
          variation("O", "Regular", 0, { price_money: { amount: 500 } }),
        ],
      },
    };
    const withOrphan = buildBookingMenu(
      [...catalogObjects, orphan],
      relatedObjects,
    );
    const last = withOrphan.categories[withOrphan.categories.length - 1];
    expect(last.name).toBe("More services");
    expect(last.services[0].options[0].priceLabel).toBe("$5");
  });

  it("produces something the browser-side check accepts", () => {
    expect(isBookingMenu(JSON.parse(JSON.stringify(menu)))).toBe(true);
  });
});

describe("parseDescriptionHtml", () => {
  it("turns Square's HTML into paragraphs, lists and bold runs", () => {
    const html = catalogObjects[0].item_data!.description_html!;
    expect(parseDescriptionHtml(html)).toEqual([
      {
        type: "paragraph",
        content: [
          { text: "Capture your milestone in the ", bold: false },
          { text: "Greater Houston area", bold: true },
          { text: ".", bold: false },
        ],
      },
      { type: "paragraph", content: [{ text: "What's included", bold: true }] },
      {
        type: "list",
        items: [
          [
            { text: "Mini", bold: true },
            { text: " (45 min): about 20 images", bold: false },
          ],
          [
            { text: "Standard", bold: true },
            { text: " (90 min): 30–50 images", bold: false },
          ],
        ],
      },
    ]);
  });

  it("keeps only text from tags it does not know, including scripts and links", () => {
    const blocks = parseDescriptionHtml(
      '<p>Hi <a href="javascript:alert(1)" onclick="x()">there</a><img src=x onerror=alert(1)></p><script>alert(1)</script>',
    );
    expect(JSON.stringify(blocks)).not.toMatch(/href|onclick|onerror|<|>/);
    expect(blocks[0]).toEqual({
      type: "paragraph",
      content: [{ text: "Hi there", bold: false }],
    });
  });

  it("decodes entities into text rather than markup", () => {
    expect(
      parseDescriptionHtml("<p>&lt;b&gt;not bold&lt;/b&gt; &amp; &#x2014;</p>"),
    ).toEqual([
      {
        type: "paragraph",
        content: [{ text: "<b>not bold</b> & —", bold: false }],
      },
    ]);
  });
});

describe("formatting", () => {
  it("formats prices", () => {
    expect(formatPrice({ amount: 12000, currency: "USD" })).toBe("$120");
    expect(formatPrice({ amount: 12550, currency: "USD" })).toBe("$125.50");
    expect(formatPrice({ amount: 0, currency: "USD" })).toBe("Free");
    expect(formatPrice(undefined)).toBeNull();
  });

  it("formats durations", () => {
    expect(formatDuration(2_700_000)).toBe("45 min");
    expect(formatDuration(7_200_000)).toBe("2 hr");
    expect(formatDuration(9_000_000)).toBe("2 hr 30 min");
    expect(formatDuration(undefined)).toBeNull();
  });
});

describe("fetchBookingMenu", () => {
  it("returns a valid menu", async () => {
    const menu = buildBookingMenu(catalogObjects, relatedObjects);
    const fetchImpl = vi.fn(async () => Response.json(menu));
    await expect(
      fetchBookingMenu("https://relay.example/api", fetchImpl),
    ).resolves.toEqual(menu);
  });

  it("rejects an error status or an unexpected body", async () => {
    await expect(
      fetchBookingMenu(
        "https://relay.example/api",
        async () => new Response("", { status: 503 }),
      ),
    ).rejects.toThrow(/503/);
    await expect(
      fetchBookingMenu("https://relay.example/api", async () =>
        Response.json({ hello: 1 }),
      ),
    ).rejects.toThrow(/unexpected/);
  });
});
