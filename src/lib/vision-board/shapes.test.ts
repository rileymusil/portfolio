import { describe, expect, it } from "vitest";
import {
  SHAPES,
  boundsOf,
  initialBox,
  shapePath,
  simplify,
} from "@/lib/vision-board/shapes";

const box = { x: 10, y: 20, w: 200, h: 100 };

describe("shapePath", () => {
  it("draws a closed path for every shape", () => {
    for (const shape of SHAPES) {
      const d = shapePath(shape.id, box, {
        seed: 3,
        points: [
          { x: 0, y: 0 },
          { x: 10, y: 0 },
          { x: 5, y: 8 },
        ],
      });
      expect(d.startsWith("M")).toBe(true);
      expect(d.trim().endsWith("Z")).toBe(true);
    }
  });

  it("tears the same edge for the same seed", () => {
    expect(shapePath("torn", box, { seed: 9 })).toBe(
      shapePath("torn", box, { seed: 9 }),
    );
    expect(shapePath("torn", box, { seed: 9 })).not.toBe(
      shapePath("torn", box, { seed: 10 }),
    );
  });

  it("keeps a freehand cut empty until there are points", () => {
    expect(shapePath("lasso", box)).toBe("");
  });
});

describe("initialBox", () => {
  it("starts even shapes as a centered square", () => {
    const start = initialBox("heart", 400, 200);
    expect(start.w).toBe(start.h);
    expect(start.x + start.w / 2).toBeCloseTo(200);
    expect(start.y + start.h / 2).toBeCloseTo(100);
  });

  it("starts other shapes covering most of the photo", () => {
    expect(initialBox("rect", 400, 200)).toEqual({
      x: 40,
      y: 20,
      w: 320,
      h: 160,
    });
  });
});

describe("simplify and boundsOf", () => {
  it("drops points closer than the gap and measures the rest", () => {
    const points = simplify(
      [
        { x: 0, y: 0 },
        { x: 1, y: 0 },
        { x: 10, y: 0 },
        { x: 10, y: 20 },
      ],
      5,
    );
    expect(points).toHaveLength(3);
    expect(boundsOf(points)).toEqual({ x: 0, y: 0, w: 10, h: 20 });
  });
});
