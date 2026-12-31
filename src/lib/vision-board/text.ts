import { seeded } from "@/lib/vision-board/random";
import type { FontKey, TextSpec } from "@/lib/vision-board/types";

export type FontFamilies = Record<FontKey, string>;

export const FONT_CHOICES: { key: FontKey; label: string; weight: number }[] = [
  { key: "abril", label: "Headline", weight: 400 },
  { key: "bebas", label: "Poster", weight: 400 },
  { key: "caveat", label: "Handwritten", weight: 700 },
  { key: "marker", label: "Marker", weight: 400 },
  { key: "typewriter", label: "Typewriter", weight: 400 },
  { key: "lora", label: "Serif", weight: 700 },
  { key: "poppins", label: "Clean", weight: 600 },
];

export function fontWeight(key: FontKey): number {
  return FONT_CHOICES.find((f) => f.key === key)?.weight ?? 400;
}

export const TEXT_COLORS = [
  "#1c2a3a",
  "#ffffff",
  "#d4a83a",
  "#e0435a",
  "#e8608a",
  "#3f9b5a",
  "#4fb3d9",
  "#6c5ce7",
];

export const PAPER_COLORS = [
  "#ffffff",
  "#fdf3d6",
  "#1c2a3a",
  "#d4a83a",
  "#f7c6d0",
  "#cfe6d4",
  "#cfe0f3",
  "#e0435a",
];

/* Papers and inks for cut-out magazine letters. */
const MAGAZINE_PAPERS = [
  { paper: "#ffffff", ink: "#111111" },
  { paper: "#111111", ink: "#ffffff" },
  { paper: "#fdf3d6", ink: "#b3261e" },
  { paper: "#d4a83a", ink: "#111111" },
  { paper: "#e0435a", ink: "#ffffff" },
  { paper: "#f2efe8", ink: "#1c2a3a" },
  { paper: "#cfe0f3", ink: "#111111" },
  { paper: "#f7c6d0", ink: "#1c2a3a" },
  { paper: "#1c2a3a", ink: "#f6d77a" },
];
const MAGAZINE_FONTS: FontKey[] = [
  "abril",
  "bebas",
  "typewriter",
  "lora",
  "poppins",
  "marker",
];

const BASE = 120;

export async function loadFonts(families: FontFamilies): Promise<void> {
  if (typeof document === "undefined" || !document.fonts) {
    return;
  }
  await Promise.all(
    FONT_CHOICES.map((font) =>
      document.fonts
        .load(`${font.weight} ${BASE}px ${families[font.key]}`)
        .catch(() => []),
    ),
  );
}

function fontString(key: FontKey, size: number, families: FontFamilies) {
  return `${fontWeight(key)} ${Math.round(size)}px ${families[key]}`;
}

export interface RenderedText {
  src: string;
  width: number;
  height: number;
}

function lines(text: string): string[] {
  const parts = text.replace(/\r/g, "").split("\n");
  return parts.length ? parts : [""];
}

function finish(canvas: HTMLCanvasElement): RenderedText {
  return {
    src: canvas.toDataURL("image/png"),
    width: canvas.width,
    height: canvas.height,
  };
}

function renderPlain(spec: TextSpec, families: FontFamilies): RenderedText {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d")!;
  const label = spec.style === "label";
  const lineHeight = BASE * 1.18;
  const pad = label ? BASE * 0.38 : BASE * 0.12;
  ctx.font = fontString(spec.font, BASE, families);
  const rows = lines(spec.text);
  const textWidth = Math.max(
    BASE * 0.5,
    ...rows.map((row) => ctx.measureText(row).width),
  );
  canvas.width = Math.ceil(textWidth + pad * 2);
  canvas.height = Math.ceil(rows.length * lineHeight + pad * 2);
  if (label) {
    ctx.fillStyle = spec.paper;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.font = fontString(spec.font, BASE, families);
  ctx.fillStyle = spec.color;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  rows.forEach((row, index) => {
    ctx.fillText(row, canvas.width / 2, pad + lineHeight * (index + 0.5));
  });
  return finish(canvas);
}

interface Tile {
  char: string;
  font: FontKey;
  size: number;
  paper: string;
  ink: string;
  width: number;
  height: number;
  rotation: number;
  lift: number;
}

/* Each letter on its own scrap of paper, in a different font, like a note made
   from magazine cutouts. The seed keeps the mix the same between redraws. */
function renderMagazine(spec: TextSpec, families: FontFamilies): RenderedText {
  const random = seeded(spec.seed);
  const measure = document.createElement("canvas").getContext("2d")!;
  const gap = BASE * 0.06;
  const rows = lines(spec.text).map((row) =>
    Array.from(row).map((char): Tile | null => {
      if (char === " ") {
        return null;
      }
      const font = MAGAZINE_FONTS[Math.floor(random() * MAGAZINE_FONTS.length)];
      const size = BASE * (0.82 + random() * 0.32);
      const colors =
        MAGAZINE_PAPERS[Math.floor(random() * MAGAZINE_PAPERS.length)];
      measure.font = fontString(font, size, families);
      const glyph = Math.max(size * 0.3, measure.measureText(char).width);
      return {
        char,
        font,
        size,
        paper: colors.paper,
        ink: colors.ink,
        width: glyph + size * 0.24,
        height: size * 1.2,
        rotation: (random() - 0.5) * 0.18,
        lift: (random() - 0.5) * size * 0.14,
      };
    }),
  );
  const space = BASE * 0.36;
  const rowWidth = (row: (Tile | null)[]) =>
    row.reduce((sum, tile) => sum + (tile ? tile.width + gap : space), 0);
  const lineHeight = BASE * 1.5;
  const margin = BASE * 0.25;
  const width = Math.max(BASE, ...rows.map(rowWidth));
  const canvas = document.createElement("canvas");
  canvas.width = Math.ceil(width + margin * 2);
  canvas.height = Math.ceil(rows.length * lineHeight + margin * 2);
  const ctx = canvas.getContext("2d")!;
  rows.forEach((row, index) => {
    let x = margin + (width - rowWidth(row)) / 2;
    const cy = margin + lineHeight * (index + 0.5);
    for (const tile of row) {
      if (!tile) {
        x += space;
        continue;
      }
      ctx.save();
      ctx.translate(x + tile.width / 2, cy + tile.lift);
      ctx.rotate(tile.rotation);
      ctx.shadowColor = "rgba(0,0,0,0.25)";
      ctx.shadowBlur = 6;
      ctx.shadowOffsetY = 3;
      ctx.fillStyle = tile.paper;
      ctx.fillRect(-tile.width / 2, -tile.height / 2, tile.width, tile.height);
      ctx.shadowColor = "transparent";
      ctx.fillStyle = tile.ink;
      ctx.font = fontString(tile.font, tile.size, families);
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(tile.char, 0, tile.size * 0.04);
      ctx.restore();
      x += tile.width + gap;
    }
  });
  return finish(canvas);
}

export function renderText(
  spec: TextSpec,
  families: FontFamilies,
): RenderedText {
  return spec.style === "magazine"
    ? renderMagazine(spec, families)
    : renderPlain(spec, families);
}
