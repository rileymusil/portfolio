import { seeded } from "@/lib/vision-board/random";

/* One-tap photo looks, done pixel by pixel so they work the same in every
   browser (Safari's canvas ignores ctx.filter). */
export type FilterId =
  | "none"
  | "magazine"
  | "bw"
  | "faded"
  | "golden"
  | "pop"
  | "midnight";

export const FILTERS: { id: FilterId; label: string }[] = [
  { id: "none", label: "Original" },
  { id: "magazine", label: "Old magazine" },
  { id: "bw", label: "Black & white" },
  { id: "faded", label: "Faded film" },
  { id: "golden", label: "Golden hour" },
  { id: "pop", label: "Pop" },
  { id: "midnight", label: "Midnight" },
];

const clamp = (v: number) => (v < 0 ? 0 : v > 255 ? 255 : v);

function mix(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/* Changes the pixels in place. Alpha is left alone. */
export function applyFilter(data: Uint8ClampedArray, filter: FilterId) {
  if (filter === "none") {
    return;
  }
  const noise = seeded(2027);
  for (let i = 0; i < data.length; i += 4) {
    let r = data[i];
    let g = data[i + 1];
    let b = data[i + 2];
    const lum = 0.299 * r + 0.587 * g + 0.114 * b;
    switch (filter) {
      case "magazine": {
        /* Muted ink on cream paper with a little print grain. */
        r = mix(lum, r, 0.7);
        g = mix(lum, g, 0.7);
        b = mix(lum, b, 0.7);
        r = (r - 128) * 1.12 + 128;
        g = (g - 128) * 1.12 + 128;
        b = (b - 128) * 1.12 + 128;
        const grain = (noise() - 0.5) * 22;
        r = (r * 252) / 255 + grain + 6;
        g = (g * 240) / 255 + grain + 4;
        b = (b * 212) / 255 + grain;
        break;
      }
      case "bw": {
        const v = (lum - 128) * 1.18 + 128;
        r = g = b = v;
        break;
      }
      case "faded": {
        /* Lifted blacks, soft contrast, cool shadows and warm highlights. */
        r = mix(lum, r, 0.78);
        g = mix(lum, g, 0.78);
        b = mix(lum, b, 0.78);
        const t = lum / 255;
        r = 34 + r * 0.8 + t * 10;
        g = 30 + g * 0.8 + t * 4;
        b = 40 + b * 0.76 - t * 8;
        break;
      }
      case "golden": {
        r = r * 1.08 + 12;
        g = g * 1.02 + 4;
        b = b * 0.86;
        break;
      }
      case "pop": {
        r = mix(lum, r, 1.4);
        g = mix(lum, g, 1.4);
        b = mix(lum, b, 1.4);
        r = (r - 128) * 1.12 + 128;
        g = (g - 128) * 1.12 + 128;
        b = (b - 128) * 1.12 + 128;
        break;
      }
      case "midnight": {
        /* Navy shadows to gold highlights, the board's New Year colors. */
        const t = Math.min(1, Math.max(0, (lum - 20) / 215));
        r = mix(16, 246, t);
        g = mix(28, 206, t);
        b = mix(64, 120, t);
        break;
      }
    }
    data[i] = clamp(r);
    data[i + 1] = clamp(g);
    data[i + 2] = clamp(b);
  }
}
