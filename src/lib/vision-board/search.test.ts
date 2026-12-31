import { describe, expect, it } from "vitest";
import { mapCommons, mapPixabay } from "@/lib/vision-board/search";

describe("mapPixabay", () => {
  it("maps hits and knows when more pages exist", () => {
    const page = mapPixabay(
      {
        totalHits: 30,
        hits: [
          {
            id: 1,
            previewURL: "p",
            webformatURL: "w",
            largeImageURL: "l",
            imageWidth: 1920,
            imageHeight: 1280,
            user: "sam",
            pageURL: "https://pixabay.com/photos/1",
          },
        ],
      },
      1,
      24,
    );
    expect(page.hasMore).toBe(true);
    expect(page.results[0]).toMatchObject({
      id: "pixabay-1",
      thumb: "w",
      full: "l",
      credit: "sam on Pixabay",
    });
  });
});

describe("mapCommons", () => {
  it("keeps photos in search order and skips other file types", () => {
    const page = mapCommons({
      continue: { gsroffset: 24 },
      query: {
        pages: {
          "2": {
            pageid: 2,
            title: "File:b.jpg",
            index: 2,
            imageinfo: [
              {
                url: "u2",
                thumburl: "https://up/1200px-b.jpg",
                descriptionurl: "d2",
                mime: "image/jpeg",
                extmetadata: { Artist: { value: "<a>Ana</a>" } },
              },
            ],
          },
          "1": {
            pageid: 1,
            title: "File:a.svg",
            index: 1,
            imageinfo: [
              {
                url: "u1",
                thumburl: "t1",
                descriptionurl: "d1",
                mime: "image/svg+xml",
              },
            ],
          },
        } as never,
      },
    });
    expect(page.hasMore).toBe(true);
    expect(page.results).toHaveLength(1);
    expect(page.results[0].thumb).toBe("https://up/400px-b.jpg");
    expect(page.results[0].credit).toBe("Ana on Wikimedia Commons");
  });
});
