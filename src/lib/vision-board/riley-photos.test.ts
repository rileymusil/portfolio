import { describe, expect, it, vi } from "vitest";
import type { PhotoSession } from "@/lib/sanity/types";
import {
  matchRileyPhotos,
  toRileyPhotos,
} from "@/lib/vision-board/riley-photos";

vi.mock("@/lib/sanity/queries", () => ({ getPhotoSessions: vi.fn() }));

const url = (id: string) =>
  `https://cdn.sanity.io/images/b2rn9uez/production/${id}-100x100.jpg?w=2000`;

const session = {
  id: "s1",
  slug: "iowa-roadtrip",
  title: "Iowa Roadtrip",
  description: "Photos I shot and edited while on a Road-trip in Iowa.",
  category: "creative",
  client: "",
  cover: { alt: "", thumbUrl: "", coverUrl: "", fullUrl: "" },
  photos: [
    // The tractor photo, which has keywords.
    {
      alt: "",
      thumbUrl: "",
      coverUrl: "",
      fullUrl: url("ada2cb7bbeade51902b4bb151cdc71f67aac9001"),
    },
    // A photo with no keywords yet.
    {
      alt: "",
      thumbUrl: "",
      coverUrl: "",
      fullUrl: url("ffffffffffffffffffffffffffffffffffffffff"),
    },
  ],
} as PhotoSession;

describe("Riley's photos in search", () => {
  const photos = toRileyPhotos([session]);

  it("links each photo to its gallery and credits Riley", () => {
    expect(photos[0]).toMatchObject({
      mine: true,
      link: "/photography/creative/iowa-roadtrip/",
      credit: "Riley Musil, Iowa Roadtrip",
    });
    expect(photos[0].full).toContain("?w=1600");
  });

  it("matches keywords, plurals and the gallery title", () => {
    expect(matchRileyPhotos(photos, "tractors")).toHaveLength(1);
    expect(matchRileyPhotos(photos, "Iowa")).toHaveLength(2);
    expect(matchRileyPhotos(photos, "road trip")).toHaveLength(2);
  });

  it("needs every word to match and ignores filler", () => {
    expect(matchRileyPhotos(photos, "beach sunset")).toHaveLength(0);
    expect(matchRileyPhotos(photos, "photos")).toHaveLength(0);
  });
});
