import { describe, expect, it } from "vitest";
import { PAGE, fitToPage, packPieces } from "@/lib/vision-board/print";

describe("packPieces", () => {
  it("keeps every piece inside the page margins without overlap", () => {
    const pieces = Array.from({ length: 14 }, (_, i) => ({
      width: 1.5 + (i % 4),
      height: 1 + (i % 3) * 1.2,
    }));
    const placed = packPieces(pieces);
    expect(placed).toHaveLength(14);
    for (const a of placed) {
      expect(a.x).toBeGreaterThanOrEqual(PAGE.margin - 1e-9);
      expect(a.x + a.width).toBeLessThanOrEqual(
        PAGE.width - PAGE.margin + 1e-6,
      );
      expect(a.y + a.height).toBeLessThanOrEqual(
        PAGE.height - PAGE.margin + 1e-6,
      );
      for (const b of placed) {
        if (a === b || a.page !== b.page) {
          continue;
        }
        const apart =
          a.x + a.width <= b.x + 1e-6 ||
          b.x + b.width <= a.x + 1e-6 ||
          a.y + a.height <= b.y + 1e-6 ||
          b.y + b.height <= a.y + 1e-6;
        expect(apart).toBe(true);
      }
    }
    expect(Math.max(...placed.map((p) => p.page))).toBeGreaterThan(0);
  });

  it("shrinks a piece bigger than a page and keeps its shape", () => {
    const fit = fitToPage({ width: 20, height: 10 });
    expect(fit.width).toBeCloseTo(PAGE.width - PAGE.margin * 2);
    expect(fit.width / fit.height).toBeCloseTo(2);
  });
});
