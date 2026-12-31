import { describe, expect, it } from "vitest";
import { mapGallery } from "@/lib/vision-board/gallery";

describe("mapGallery", () => {
  it("keeps valid boards and builds Drive image links", () => {
    const boards = mapGallery({
      ok: true,
      boards: [
        { id: "abc_123-XY", name: "Maya" },
        { id: "bad/id", name: "x" },
        { id: "def", name: "a".repeat(60) },
      ],
    });
    expect(boards.map((b) => b.id)).toEqual(["abc_123-XY", "def"]);
    expect(boards[0].src).toBe(
      "https://lh3.googleusercontent.com/d/abc_123-XY=w700",
    );
    expect(boards[1].name).toHaveLength(40);
  });

  it("returns nothing for an error response", () => {
    expect(mapGallery({ ok: false })).toEqual([]);
  });
});
