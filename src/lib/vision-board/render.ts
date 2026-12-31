import { withBasePath } from "@/lib/project-links";
import {
  BOARD_FORMATS,
  STORY_SIZE,
  visionBoardCopy,
} from "@/lib/vision-board/config";
import {
  drawCover,
  loadImage,
  paintBackground,
} from "@/lib/vision-board/backgrounds";
import {
  shapePath,
  type Box,
  type Point,
  type ShapeId,
} from "@/lib/vision-board/shapes";
import type { FontFamilies } from "@/lib/vision-board/text";
import { itemHeight, type BoardState } from "@/lib/vision-board/types";

/* Longest side of a cut piece. Big enough to stay sharp on a 1920px board,
   small enough that a board full of them saves quickly. */
const MAX_CUT = 1400;

export interface CutOptions {
  shape: ShapeId;
  box: Box;
  points?: Point[];
  seed?: number;
  /* A thin white paper edge around the piece, like a scissor cut. */
  edge: boolean;
  /* The source has its background removed: the paper edge traces the
     subject and empty margins are trimmed away. */
  subject?: boolean;
}

export interface CutResult {
  src: string;
  width: number;
  height: number;
}

/* Cuts from the original photo, or from a filtered copy the size of the
   photo's natural dimensions (or smaller, scaled up to fit). */
export function cutImage(
  image: CanvasImageSource,
  options: CutOptions,
  size?: { width: number; height: number },
): CutResult {
  const { box } = options;
  const scale = Math.min(1, MAX_CUT / Math.max(box.w, box.h));
  const edge = options.edge
    ? Math.max(4, Math.min(box.w, box.h) * scale * 0.018)
    : 0;
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(box.w * scale + edge * 2));
  canvas.height = Math.max(1, Math.round(box.h * scale + edge * 2));
  const ctx = canvas.getContext("2d")!;
  ctx.translate(edge - box.x * scale, edge - box.y * scale);
  ctx.scale(scale, scale);
  const path = new Path2D(
    shapePath(options.shape, box, {
      seed: options.seed,
      points: options.points,
    }),
  );
  if (edge && !options.subject) {
    ctx.fillStyle = "#fdfcf8";
    ctx.strokeStyle = "#fdfcf8";
    ctx.lineJoin = "round";
    ctx.lineWidth = (edge * 2) / scale;
    ctx.stroke(path);
    ctx.fill(path);
  }
  ctx.save();
  ctx.clip(path);
  if (size) {
    ctx.drawImage(image, 0, 0, size.width, size.height);
  } else {
    ctx.drawImage(image, 0, 0);
  }
  ctx.restore();
  if (!options.subject) {
    return { src: encode(canvas), width: canvas.width, height: canvas.height };
  }
  const traced = edge ? traceEdge(canvas, edge) : canvas;
  const trimmed = trim(traced);
  return { src: encode(trimmed), width: trimmed.width, height: trimmed.height };
}

/* White sticker edge that follows the subject's outline. */
function traceEdge(art: HTMLCanvasElement, edge: number): HTMLCanvasElement {
  const silhouette = document.createElement("canvas");
  silhouette.width = art.width;
  silhouette.height = art.height;
  const sctx = silhouette.getContext("2d")!;
  sctx.drawImage(art, 0, 0);
  sctx.globalCompositeOperation = "source-in";
  sctx.fillStyle = "#fdfcf8";
  sctx.fillRect(0, 0, art.width, art.height);
  const out = document.createElement("canvas");
  out.width = art.width;
  out.height = art.height;
  const ctx = out.getContext("2d")!;
  const steps = 24;
  for (let i = 0; i < steps; i += 1) {
    const angle = (i / steps) * Math.PI * 2;
    for (const r of [edge * 0.5, edge]) {
      ctx.drawImage(silhouette, Math.cos(angle) * r, Math.sin(angle) * r);
    }
  }
  ctx.drawImage(art, 0, 0);
  return out;
}

/* Crops away fully transparent margins. */
function trim(canvas: HTMLCanvasElement): HTMLCanvasElement {
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const { data, width, height } = ctx.getImageData(
    0,
    0,
    canvas.width,
    canvas.height,
  );
  let x0 = width;
  let y0 = height;
  let x1 = -1;
  let y1 = -1;
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      if (data[(y * width + x) * 4 + 3] > 12) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
        if (y > y1) y1 = y;
      }
    }
  }
  if (x1 < 0) {
    return canvas;
  }
  const pad = 2;
  x0 = Math.max(0, x0 - pad);
  y0 = Math.max(0, y0 - pad);
  x1 = Math.min(width - 1, x1 + pad);
  y1 = Math.min(height - 1, y1 + pad);
  const out = document.createElement("canvas");
  out.width = x1 - x0 + 1;
  out.height = y1 - y0 + 1;
  out
    .getContext("2d")!
    .drawImage(
      canvas,
      x0,
      y0,
      out.width,
      out.height,
      0,
      0,
      out.width,
      out.height,
    );
  return out;
}

/* WebP keeps the transparent edges and is far smaller than PNG; browsers that
   can't write WebP hand back PNG instead. */
function encode(canvas: HTMLCanvasElement): string {
  const webp = canvas.toDataURL("image/webp", 0.9);
  return webp.startsWith("data:image/webp")
    ? webp
    : canvas.toDataURL("image/png");
}

/* An instant-photo frame: even white sides and top, a deep bottom strip with
   a handwritten caption. */
export async function renderPolaroid(
  base: { src: string; width: number; height: number },
  caption: string,
  families: FontFamilies,
): Promise<CutResult> {
  const image = await loadImage(base.src);
  const pad = Math.round(Math.max(base.width, base.height) * 0.06);
  const bottom = Math.round(Math.max(base.width, base.height) * 0.22);
  const canvas = document.createElement("canvas");
  canvas.width = base.width + pad * 2;
  canvas.height = base.height + pad + bottom;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#fbfaf6";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = "#1b1b1b";
  ctx.fillRect(pad, pad, base.width, base.height);
  ctx.drawImage(image, pad, pad, base.width, base.height);
  ctx.strokeStyle = "rgba(0,0,0,0.08)";
  ctx.lineWidth = Math.max(1, pad / 20);
  ctx.strokeRect(pad, pad, base.width, base.height);
  const text = caption.trim();
  if (text) {
    ctx.fillStyle = "#2a2a2a";
    ctx.font = `700 ${Math.round(bottom * 0.45)}px ${families.caveat}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(
      text,
      canvas.width / 2,
      base.height + pad + bottom * 0.52,
      canvas.width - pad * 2,
    );
  }
  return { src: encode(canvas), width: canvas.width, height: canvas.height };
}

export async function renderBoard(
  state: BoardState,
  options: { scale?: number; tag?: boolean; families?: FontFamilies } = {},
): Promise<HTMLCanvasElement> {
  const format = BOARD_FORMATS[state.format];
  const scale = options.scale ?? 1;
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(format.width * scale);
  canvas.height = Math.round(format.height * scale);
  const ctx = canvas.getContext("2d")!;
  ctx.scale(scale, scale);
  await paintBackground(
    ctx,
    state.background,
    format.width,
    format.height,
    withBasePath,
  );
  const images = await Promise.all(
    state.items.map((item) => loadImage(item.src).catch(() => null)),
  );
  state.items.forEach((item, index) => {
    const image = images[index];
    if (!image) {
      return;
    }
    const h = itemHeight(item);
    ctx.save();
    ctx.translate(item.x, item.y);
    ctx.rotate((item.rotation * Math.PI) / 180);
    ctx.scale(item.flip ? -1 : 1, 1);
    if (item.shadow) {
      ctx.shadowColor = "rgba(0,0,0,0.32)";
      ctx.shadowBlur = 18 * scale;
      ctx.shadowOffsetY = 7 * scale;
    }
    ctx.drawImage(image, -item.w / 2, -h / 2, item.w, h);
    ctx.restore();
  });
  if (options.tag) {
    drawTag(ctx, format.width, format.height, options.families);
  }
  return canvas;
}

function drawTag(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  families?: FontFamilies,
) {
  const size = Math.round(Math.min(width, height) * 0.022);
  ctx.save();
  ctx.font = `600 ${size}px ${families?.poppins ?? "sans-serif"}`;
  const text = visionBoardCopy.downloadTag;
  const padX = size * 0.8;
  const w = ctx.measureText(text).width + padX * 2;
  const h = size * 2;
  const x = width - w - size;
  const y = height - h - size;
  ctx.fillStyle = "rgba(15,27,45,0.72)";
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, h / 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.textBaseline = "middle";
  ctx.fillText(text, x + padX, y + h / 2);
  ctx.restore();
}

/* A 1080 x 1920 image for Instagram Stories: the board in a frame, with a
   line telling people where to make their own. */
export async function renderStory(
  board: HTMLCanvasElement,
  families: FontFamilies,
): Promise<HTMLCanvasElement> {
  const { width, height } = STORY_SIZE;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  await paintBackground(ctx, "midnight", width, height, withBasePath);

  /* Title, board and footer sit together in the middle, whatever the
     board's shape. */
  const maxW = width - 140;
  const scale = Math.min(maxW / board.width, 1300 / board.height);
  const w = board.width * scale;
  const h = board.height * scale;
  const titleSpace = 170;
  const footerSpace = 250;
  const top = Math.max(60, (height - (titleSpace + h + footerSpace)) / 2);
  const x = (width - w) / 2;
  const y = top + titleSpace;

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#f6d77a";
  ctx.font = `400 92px ${families.abril}`;
  ctx.fillText(visionBoardCopy.shareTitle, width / 2, y - 70, width - 120);

  const frame = 14;
  ctx.save();
  ctx.shadowColor = "rgba(0,0,0,0.5)";
  ctx.shadowBlur = 40;
  ctx.shadowOffsetY = 14;
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(x - frame, y - frame, w + frame * 2, h + frame * 2);
  ctx.restore();
  ctx.drawImage(board, x, y, w, h);

  ctx.fillStyle = "#ffffff";
  ctx.font = `400 46px ${families.poppins}`;
  ctx.fillText(visionBoardCopy.shareLine, width / 2, y + h + 130, width - 120);
  ctx.fillStyle = "#f6d77a";
  ctx.font = `600 76px ${families.poppins}`;
  ctx.fillText(visionBoardCopy.shareUrl, width / 2, y + h + 220, width - 120);
  return canvas;
}

export function canvasBlob(canvas: HTMLCanvasElement, type = "image/png") {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) =>
        blob ? resolve(blob) : reject(new Error("Could not save image")),
      type,
      0.92,
    );
  });
}

/* Smaller copy of the board for the saved boards list. */
export async function renderThumbnail(state: BoardState): Promise<string> {
  const format = BOARD_FORMATS[state.format];
  const canvas = await renderBoard(state, {
    scale: 320 / Math.max(format.width, format.height),
  });
  return canvas.toDataURL("image/jpeg", 0.7);
}

export { drawCover };
