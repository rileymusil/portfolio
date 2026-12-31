import { seeded } from "@/lib/vision-board/random";

/* Board backgrounds. Each is painted onto a canvas, both for the screen and
   for the download, so the two always match. Photo backgrounds are files in
   public/vision-board/backgrounds, from Pixabay (free to use, no credit
   needed). */

export interface BackgroundDef {
  id: string;
  label: string;
  /* A file in public/, drawn to cover the board. */
  image?: string;
  /* Picker preview: a CSS background, or a thumbnail path for photos. */
  swatch: string;
  paint?: (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
  ) => void;
  /* Drawn over the photo, like a frame around a pin board. */
  overlay?: (
    ctx: CanvasRenderingContext2D,
    width: number,
    height: number,
  ) => void;
}

function frame(outer: string, inner: string) {
  return (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    const size = Math.round(Math.min(width, height) * 0.03);
    const gradient = ctx.createLinearGradient(0, 0, width, height);
    gradient.addColorStop(0, inner);
    gradient.addColorStop(0.5, outer);
    gradient.addColorStop(1, inner);
    ctx.save();
    ctx.strokeStyle = gradient;
    ctx.lineWidth = size * 2;
    ctx.strokeRect(0, 0, width, height);
    ctx.strokeStyle = "rgba(0,0,0,0.25)";
    ctx.lineWidth = Math.max(1, size / 6);
    ctx.strokeRect(size, size, width - size * 2, height - size * 2);
    ctx.restore();
  };
}

function photo(
  id: string,
  label: string,
  overlay?: BackgroundDef["overlay"],
): BackgroundDef {
  return {
    id,
    label,
    image: `/vision-board/backgrounds/${id}.jpg`,
    swatch: `/vision-board/backgrounds/thumb-${id}.jpg`,
    overlay,
  };
}

function fill(color: string) {
  return (ctx: CanvasRenderingContext2D, width: number, height: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, width, height);
  };
}

const CONFETTI = ["#d4a83a", "#f6d77a", "#e8608a", "#4fb3d9", "#ffffff"];

function confetti(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  colors: string[],
  density: number,
) {
  const random = seeded(2027);
  const unit = Math.max(width, height) / 1000;
  const count = Math.round((width * height * density) / 1_000_000);
  for (let i = 0; i < count; i += 1) {
    const x = random() * width;
    const y = random() * height;
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(random() * Math.PI);
    ctx.globalAlpha = 0.35 + random() * 0.5;
    ctx.fillStyle = colors[Math.floor(random() * colors.length)];
    if (random() > 0.5) {
      ctx.fillRect(-4 * unit, -1.6 * unit, 8 * unit, 3.2 * unit);
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, 2 * unit, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.globalAlpha = 1;
}

export const BACKGROUNDS: BackgroundDef[] = [
  {
    id: "midnight",
    label: "Midnight",
    swatch:
      "radial-gradient(circle at 30% 30%, #d4a83a 0 2px, transparent 3px), radial-gradient(circle at 70% 60%, #e8608a 0 2px, transparent 3px), linear-gradient(160deg, #0b1426, #1f2f52)",
    paint(ctx, width, height) {
      const gradient = ctx.createLinearGradient(0, 0, width * 0.4, height);
      gradient.addColorStop(0, "#0b1426");
      gradient.addColorStop(1, "#1f2f52");
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
      confetti(ctx, width, height, CONFETTI, 160);
    },
  },
  {
    id: "champagne",
    label: "Champagne",
    swatch:
      "radial-gradient(circle at 30% 40%, #d4a83a 0 2px, transparent 3px), radial-gradient(circle at 70% 70%, #d4a83a 0 1.5px, transparent 2.5px), #f6ecd6",
    paint(ctx, width, height) {
      fill("#f6ecd6")(ctx, width, height);
      confetti(ctx, width, height, ["#d4a83a", "#e9c96b", "#ffffff"], 110);
    },
  },
  photo("cork", "Pin board", frame("#c89a62", "#8a6236")),
  photo("cardboard", "Cardboard"),
  photo("whiteboard", "Whiteboard", frame("#e9edf0", "#9aa3ab")),
  photo("chalkboard", "Chalkboard", frame("#b98a55", "#7a5530")),
  photo("gold-confetti", "Gold confetti"),
  photo("fireworks", "Fireworks"),
  photo("night-sky", "Night sky"),
  photo("crumpled-kraft", "Kraft paper"),
  photo("wood", "Wood"),
  photo("white-brick", "White brick"),
  photo("linen", "Linen"),
  photo("pink-paper", "Pink paper"),
  photo("concrete", "Concrete"),
  {
    id: "grid",
    label: "Graph paper",
    swatch:
      "linear-gradient(#bcd4ea 1px, transparent 1px) 0 0 / 8px 8px, linear-gradient(90deg, #bcd4ea 1px, transparent 1px) 0 0 / 8px 8px, #fbfbf8",
    paint(ctx, width, height) {
      fill("#fbfbf8")(ctx, width, height);
      const step = Math.round(Math.max(width, height) / 40);
      ctx.strokeStyle = "#c6dbee";
      ctx.lineWidth = Math.max(1, step / 30);
      for (let x = 0; x <= width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y <= height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }
    },
  },
  {
    id: "dots",
    label: "Dot paper",
    swatch:
      "radial-gradient(#c9b99a 1px, transparent 1.5px) 0 0 / 8px 8px, #fbf7ee",
    paint(ctx, width, height) {
      fill("#fbf7ee")(ctx, width, height);
      const step = Math.round(Math.max(width, height) / 40);
      ctx.fillStyle = "#cdbd9d";
      for (let x = step / 2; x < width; x += step) {
        for (let y = step / 2; y < height; y += step) {
          ctx.beginPath();
          ctx.arc(x, y, step / 14, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    },
  },
  { id: "white", label: "White", swatch: "#ffffff", paint: fill("#ffffff") },
  { id: "black", label: "Black", swatch: "#141414", paint: fill("#141414") },
  { id: "blush", label: "Blush", swatch: "#f6dde0", paint: fill("#f6dde0") },
  { id: "sage", label: "Sage", swatch: "#dde6d6", paint: fill("#dde6d6") },
  { id: "sky", label: "Sky", swatch: "#d9e7f3", paint: fill("#d9e7f3") },
  { id: "butter", label: "Butter", swatch: "#f8edc4", paint: fill("#f8edc4") },
];

export function findBackground(id: string): BackgroundDef {
  return BACKGROUNDS.find((bg) => bg.id === id) ?? BACKGROUNDS[0];
}

const imageCache = new Map<string, Promise<HTMLImageElement>>();

export function loadImage(src: string, crossOrigin = false) {
  const key = `${crossOrigin ? "cors:" : ""}${src}`;
  let pending = imageCache.get(key);
  if (!pending) {
    pending = new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image();
      if (crossOrigin) {
        image.crossOrigin = "anonymous";
      }
      image.decoding = "async";
      image.onload = () => resolve(image);
      image.onerror = () => {
        imageCache.delete(key);
        reject(new Error(`Could not load ${src.slice(0, 80)}`));
      };
      image.src = src;
    });
    imageCache.set(key, pending);
  }
  return pending;
}

export function drawCover(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  width: number,
  height: number,
) {
  const scale = Math.max(
    width / image.naturalWidth,
    height / image.naturalHeight,
  );
  const w = image.naturalWidth * scale;
  const h = image.naturalHeight * scale;
  ctx.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
}

export async function paintBackground(
  ctx: CanvasRenderingContext2D,
  id: string,
  width: number,
  height: number,
  resolve: (path: string) => string,
): Promise<void> {
  const background = findBackground(id);
  if (background.image) {
    try {
      const image = await loadImage(resolve(background.image));
      drawCover(ctx, image, width, height);
      background.overlay?.(ctx, width, height);
      return;
    } catch {
      /* Fall through to a plain fill if the file fails. */
    }
  }
  (background.paint ?? fill("#ffffff"))(ctx, width, height);
}
