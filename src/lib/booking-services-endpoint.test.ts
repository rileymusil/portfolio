import { describe, expect, it, vi } from "vitest";
import { catalogObjects, relatedObjects } from "./booking-services.fixtures";
import {
  handleBookingServicesRequest,
  SQUARE_API_VERSION,
} from "./booking-services-endpoint";

const URL_ = "https://relay.example/api/booking-services";
const env = { SQUARE_ACCESS_TOKEN: "test-token" };

function squareOk(body: unknown): typeof fetch {
  return vi.fn(async () => Response.json(body)) as unknown as typeof fetch;
}

describe("handleBookingServicesRequest", () => {
  it("reads the catalog from Square and returns the menu", async () => {
    const fetchImpl = squareOk({
      objects: catalogObjects,
      related_objects: relatedObjects,
    });

    const response = await handleBookingServicesRequest(
      new Request(URL_),
      env,
      fetchImpl,
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("access-control-allow-origin")).toBe("*");
    expect(response.headers.get("cache-control")).toMatch(/s-maxage=300/);
    const body = await response.json();
    expect(body.categories.map((c: { name: string }) => c.name)).toEqual([
      "Photography",
      "Video",
      "Consults",
    ]);

    const [url, init] = vi.mocked(fetchImpl).mock.calls[0];
    expect(url).toBe("https://connect.squareup.com/v2/catalog/search");
    expect(init?.method).toBe("POST");
    const headers = init?.headers as Record<string, string>;
    expect(headers.authorization).toBe("Bearer test-token");
    expect(headers["square-version"]).toBe(SQUARE_API_VERSION);
    expect(JSON.parse(init?.body as string)).toEqual({
      object_types: ["ITEM"],
      include_related_objects: true,
    });
  });

  it("follows Square's cursor across pages", async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValueOnce(
        Response.json({
          objects: catalogObjects.slice(0, 1),
          related_objects: relatedObjects,
          cursor: "next",
        }),
      )
      .mockResolvedValueOnce(
        Response.json({
          objects: catalogObjects.slice(1),
          related_objects: relatedObjects,
        }),
      );

    const response = await handleBookingServicesRequest(
      new Request(URL_),
      env,
      fetchImpl,
    );
    const body = await response.json();

    expect(fetchImpl).toHaveBeenCalledTimes(2);
    expect(JSON.parse(fetchImpl.mock.calls[1][1].body).cursor).toBe("next");
    expect(
      body.categories[0].services.map((s: { name: string }) => s.name),
    ).toEqual(["Senior/Grad Session", "Event Coverage"]);
  });

  it("uses the sandbox host when asked", async () => {
    const fetchImpl = squareOk({});
    await handleBookingServicesRequest(
      new Request(URL_),
      { ...env, SQUARE_ENVIRONMENT: "sandbox" },
      fetchImpl,
    );
    expect(vi.mocked(fetchImpl).mock.calls[0][0]).toBe(
      "https://connect.squareupsandbox.com/v2/catalog/search",
    );
  });

  it("answers 503 without a token and never calls Square", async () => {
    const fetchImpl = vi.fn();
    const response = await handleBookingServicesRequest(
      new Request(URL_),
      {},
      fetchImpl,
    );
    expect(response.status).toBe(503);
    expect(fetchImpl).not.toHaveBeenCalled();
  });

  it("reports Square's status without echoing its body", async () => {
    const fetchImpl = vi.fn(async () =>
      Response.json({ errors: [{ detail: "secret detail" }] }, { status: 401 }),
    ) as unknown as typeof fetch;
    const response = await handleBookingServicesRequest(
      new Request(URL_),
      env,
      fetchImpl,
    );
    expect(response.status).toBe(502);
    const text = await response.text();
    expect(text).toContain("401");
    expect(text).not.toContain("secret detail");
    expect(text).not.toContain("test-token");
  });

  it("answers 502 when Square is unreachable", async () => {
    const fetchImpl = vi.fn(async () => {
      throw new TypeError("network");
    }) as unknown as typeof fetch;
    const response = await handleBookingServicesRequest(
      new Request(URL_),
      env,
      fetchImpl,
    );
    expect(response.status).toBe(502);
  });

  it("handles CORS preflight and refuses other methods", async () => {
    const preflight = await handleBookingServicesRequest(
      new Request(URL_, { method: "OPTIONS" }),
      env,
      vi.fn(),
    );
    expect(preflight.status).toBe(204);

    const post = await handleBookingServicesRequest(
      new Request(URL_, { method: "POST" }),
      env,
      vi.fn(),
    );
    expect(post.status).toBe(405);
  });
});
