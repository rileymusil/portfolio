import { loadImage } from "@/lib/vision-board/backgrounds";
import type { BoardFormat } from "@/lib/vision-board/config";
import { BOARD_FORMATS, visionBoardCopy } from "@/lib/vision-board/config";
import { itemHeight, type BoardState } from "@/lib/vision-board/types";

/* "Print cutouts": every piece on the board (photos, words and stickers, not
   the background) laid out on US Letter pages with a light cut line around
   each one, so people can build the board for real on poster board.

   Sizes keep the board's proportions on a real board of this width, in
   inches. A piece too big for a page shrinks to fit. Pieces print upright;
   people turn them as they glue them down. */
export const REAL_BOARD_WIDTH: Record<BoardFormat, number> = {
  landscape: 22,
  square: 20,
  story: 11,
};

export const PAGE = { width: 8.5, height: 11, margin: 0.4, gap: 0.2 };
const FOOTER = 0.35;
const DPI = 200;
/* Room for the cut line around a piece. */
const BLEED = 0.04;

export interface Piece {
  width: number;
  height: number;
}

export interface Placed {
  index: number;
  page: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

/* Fits a piece inside the printable area, keeping its shape. */
export function fitToPage(piece: Piece): Piece {
  const maxW = PAGE.width - PAGE.margin * 2;
  const maxH = PAGE.height - PAGE.margin * 2 - FOOTER;
  const scale = Math.min(1, maxW / piece.width, maxH / piece.height);
  return { width: piece.width * scale, height: piece.height * scale };
}

/* Shelf packing: tallest pieces first, left to right in rows. Each piece
   goes in the first row (on any page) with room for it, else a new row on
   the first page with space left, else a new page. Positions are inches
   from the page's top left. */
export function packPieces(pieces: Piece[]): Placed[] {
  const maxW = PAGE.width - PAGE.margin * 2;
  const maxH = PAGE.height - PAGE.margin * 2 - FOOTER;
  const order = pieces
    .map((piece, index) => ({ ...fitToPage(piece), index }))
    .sort((a, b) => b.height - a.height);
  type Shelf = { y: number; height: number; x: number };
  const pages: { used: number; shelves: Shelf[] }[] = [];
  const placed: Placed[] = [];
  const eps = 1e-6;
  for (const piece of order) {
    let spot: { page: number; shelf: Shelf } | null = null;
    pages.forEach((page, pageIndex) => {
      if (spot) return;
      const shelf = page.shelves.find(
        (row) =>
          piece.height <= row.height + eps && row.x + piece.width <= maxW + eps,
      );
      if (shelf) spot = { page: pageIndex, shelf };
    });
    if (!spot) {
      let pageIndex = pages.findIndex(
        (page) =>
          page.used + (page.shelves.length ? PAGE.gap : 0) + piece.height <=
          maxH + eps,
      );
      if (pageIndex < 0) {
        pages.push({ used: 0, shelves: [] });
        pageIndex = pages.length - 1;
      }
      const page = pages[pageIndex];
      const y = page.used + (page.shelves.length ? PAGE.gap : 0);
      const shelf = { y, height: piece.height, x: 0 };
      page.shelves.push(shelf);
      page.used = y + piece.height;
      spot = { page: pageIndex, shelf };
    }
    const { page, shelf } = spot as { page: number; shelf: Shelf };
    placed.push({
      index: piece.index,
      page,
      x: PAGE.margin + shelf.x,
      y: PAGE.margin + shelf.y,
      width: piece.width,
      height: piece.height,
    });
    shelf.x += piece.width + PAGE.gap;
  }
  return placed;
}

/* Draws a piece with a thin gray line traced around its edge, following
   the cut shape (a heart gets a heart-shaped line). */
function withCutLine(
  image: HTMLImageElement,
  widthIn: number,
  heightIn: number,
  flip: boolean,
): HTMLCanvasElement {
  const bleed = Math.round(BLEED * DPI);
  const w = Math.max(1, Math.round(widthIn * DPI));
  const h = Math.max(1, Math.round(heightIn * DPI));
  const art = document.createElement("canvas");
  art.width = w;
  art.height = h;
  const actx = art.getContext("2d")!;
  if (flip) {
    actx.translate(w, 0);
    actx.scale(-1, 1);
  }
  actx.drawImage(image, 0, 0, w, h);

  const outline = document.createElement("canvas");
  outline.width = w;
  outline.height = h;
  const octx = outline.getContext("2d")!;
  octx.drawImage(art, 0, 0);
  octx.globalCompositeOperation = "source-in";
  octx.fillStyle = "#9a9a9a";
  octx.fillRect(0, 0, w, h);

  const canvas = document.createElement("canvas");
  canvas.width = w + bleed * 2;
  canvas.height = h + bleed * 2;
  const ctx = canvas.getContext("2d")!;
  const radius = Math.max(2, Math.round(bleed * 0.6));
  for (let i = 0; i < 16; i += 1) {
    const angle = (i / 16) * Math.PI * 2;
    ctx.drawImage(
      outline,
      bleed + Math.cos(angle) * radius,
      bleed + Math.sin(angle) * radius,
    );
  }
  ctx.drawImage(art, bleed, bleed);
  return canvas;
}

function toPng(canvas: HTMLCanvasElement): Promise<Uint8Array> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (!blob) {
        reject(new Error("Could not draw a piece"));
        return;
      }
      void blob.arrayBuffer().then((buffer) => resolve(new Uint8Array(buffer)));
    }, "image/png");
  });
}

export async function buildCutoutPdf(state: BoardState): Promise<Blob> {
  const { PDFDocument, StandardFonts, rgb } = await import("pdf-lib");
  const format = BOARD_FORMATS[state.format];
  const inchesPerPixel = REAL_BOARD_WIDTH[state.format] / format.width;
  const pieces = state.items.map((item) => ({
    width: item.w * inchesPerPixel,
    height: itemHeight(item) * inchesPerPixel,
  }));
  const layout = packPieces(pieces);
  const pdf = await PDFDocument.create();
  pdf.setTitle("Vision board cutouts");
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const pages = Array.from(
    { length: Math.max(1, ...layout.map((p) => p.page + 1)) },
    () => pdf.addPage([PAGE.width * 72, PAGE.height * 72]),
  );
  for (const spot of layout) {
    const item = state.items[spot.index];
    const image = await loadImage(item.src);
    const png = await pdf.embedPng(
      await toPng(withCutLine(image, spot.width, spot.height, item.flip)),
    );
    const page = pages[spot.page];
    page.drawImage(png, {
      x: (spot.x - BLEED) * 72,
      y: (PAGE.height - spot.y - spot.height - BLEED) * 72,
      width: (spot.width + BLEED * 2) * 72,
      height: (spot.height + BLEED * 2) * 72,
    });
  }
  pages.forEach((page, index) => {
    const text = `Cut along the gray lines. Page ${index + 1} of ${pages.length}. Made at ${visionBoardCopy.shareUrl}`;
    const size = 8;
    page.drawText(text, {
      x: (PAGE.width * 72 - font.widthOfTextAtSize(text, size)) / 2,
      y: PAGE.margin * 72 * 0.8,
      size,
      font,
      color: rgb(0.45, 0.45, 0.45),
    });
  });
  const bytes = await pdf.save();
  return new Blob([bytes as BlobPart], { type: "application/pdf" });
}
