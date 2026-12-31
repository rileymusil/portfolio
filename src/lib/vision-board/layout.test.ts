import { describe, expect, it } from "vitest";
import { switchFormat } from "@/lib/vision-board/layout";
import type { BoardItem, BoardState } from "@/lib/vision-board/types";

const piece = (id: string, x: number, y: number): BoardItem => ({
  id,
  kind: "photo",
  src: "data:,",
  naturalWidth: 100,
  naturalHeight: 100,
  x,
  y,
  w: 400,
  rotation: 5,
  flip: false,
  shadow: true,
});

describe("switchFormat", () => {
  it("puts every piece back where it was after a round trip", () => {
    const start: BoardState = {
      format: "landscape",
      background: "cork",
      items: [piece("a", 300, 200), piece("b", 1600, 1000)],
    };
    const phone = switchFormat(start, "story");
    const moved = {
      ...phone,
      items: phone.items.map((item) =>
        item.id === "a" ? { ...item, x: 540, y: 1500, rotation: -20 } : item,
      ),
    };
    const back = switchFormat(moved, "landscape");
    expect(
      back.items.map(({ x, y, w, rotation }) => ({ x, y, w, rotation })),
    ).toEqual(
      start.items.map(({ x, y, w, rotation }) => ({ x, y, w, rotation })),
    );
    const phoneAgain = switchFormat(back, "story");
    expect(phoneAgain.items[0]).toMatchObject({
      x: 540,
      y: 1500,
      rotation: -20,
    });
  });

  it("scales a piece that was never placed in the new shape", () => {
    const start: BoardState = {
      format: "landscape",
      background: "cork",
      items: [piece("a", 960, 600)],
    };
    const square = switchFormat(start, "square");
    expect(square.items[0].x).toBeCloseTo(800);
    expect(square.items[0].y).toBeCloseTo(800);
    const phone = switchFormat(start, "story");
    /* Smaller than before, but not shrunk all the way to the narrow side. */
    expect(phone.items[0].w).toBeLessThan(start.items[0].w);
    expect(phone.items[0].w).toBeGreaterThan(start.items[0].w * 0.5625);
  });
});
