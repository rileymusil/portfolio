import { beforeEach, describe, expect, it, vi } from "vitest";

const fetchMock = vi.fn();

/* queries.ts pulls groq in from next-sanity, which drags the whole Sanity
   client into jsdom and fails to load there. The tag only interpolates a
   string, so standing in for it keeps this test about the error handling. */
vi.mock("next-sanity", () => ({
  groq: (strings: TemplateStringsArray, ...values: unknown[]) =>
    String.raw({ raw: strings }, ...values),
}));

vi.mock("@/lib/sanity/client", () => ({
  get sanityClient() {
    return clientValue;
  },
}));

let clientValue: { fetch: typeof fetchMock } | null = { fetch: fetchMock };

const { getPhotoSessions, getVideoProjects } =
  await import("@/lib/sanity/queries");

beforeEach(() => {
  fetchMock.mockReset();
  clientValue = { fetch: fetchMock };
});

describe("when Sanity cannot be reached", () => {
  it.each([
    ["photo sessions", () => getPhotoSessions("event")],
    ["video projects", () => getVideoProjects("narrative")],
  ])("%s reject rather than looking empty", async (_label, call) => {
    fetchMock.mockRejectedValue(new Error("Failed to fetch"));
    /* The whole point: an unreachable Sanity must not render as "No photos
       yet", which is what sent us hunting for a content problem that did not
       exist. */
    await expect(call()).rejects.toThrow(/Failed to fetch/);
  });

  it("explains the causes that look identical from the page", async () => {
    fetchMock.mockRejectedValue(new Error("Load failed"));
    await expect(getPhotoSessions("event")).rejects.toThrow(/CORS/);
  });
});

describe("when the build has no Sanity project configured", () => {
  it.each([
    ["photo sessions", () => getPhotoSessions("event")],
    ["video projects", () => getVideoProjects("narrative")],
  ])("%s name the missing variable", async (_label, call) => {
    clientValue = null;
    await expect(call()).rejects.toThrow(/NEXT_PUBLIC_SANITY_PROJECT_ID/);
  });
});

describe("when Sanity answers", () => {
  it("an empty result still means nothing is published", async () => {
    /* Empty has to keep meaning empty, or the fix would just swap one
       misleading message for another. */
    fetchMock.mockResolvedValue([]);
    await expect(getPhotoSessions("event")).resolves.toEqual([]);
    await expect(getVideoProjects("narrative")).resolves.toEqual([]);
  });

  it("a non-array answer is treated as empty rather than throwing", async () => {
    fetchMock.mockResolvedValue(null);
    await expect(getPhotoSessions("event")).resolves.toEqual([]);
  });
});
