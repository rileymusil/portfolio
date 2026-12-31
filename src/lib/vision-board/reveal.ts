import { withBasePath } from "@/lib/project-links";
import { loadImage, paintBackground } from "@/lib/vision-board/backgrounds";
import {
  BOARD_FORMATS,
  STORY_SIZE,
  visionBoardCopy,
} from "@/lib/vision-board/config";
import { seeded } from "@/lib/vision-board/random";
import type { FontFamilies } from "@/lib/vision-board/text";
import { itemHeight, type BoardState } from "@/lib/vision-board/types";

/* The reveal video: an empty board fills up piece by piece, then the
   website line appears. Same layout as the Story photo. */
export const REVEAL_FPS = 30;
const INTRO = 0.7;
const LAND = 0.45;
const PIECES_MAX = 4.2;
const OUTRO = 2.2;

export interface Reveal {
  duration: number;
  draw: (ctx: CanvasRenderingContext2D, time: number) => void;
}

const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
/* Overshoots a touch and settles, like a piece being pressed down. */
const easeBack = (t: number) => {
  const c = 1.6;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};
const clamp01 = (t: number) => Math.max(0, Math.min(1, t));

export async function prepareReveal(
  state: BoardState,
  families: FontFamilies,
): Promise<Reveal> {
  const { width, height } = STORY_SIZE;
  const format = BOARD_FORMATS[state.format];

  const backdrop = document.createElement("canvas");
  backdrop.width = width;
  backdrop.height = height;
  await paintBackground(
    backdrop.getContext("2d")!,
    "midnight",
    width,
    height,
    withBasePath,
  );

  const maxW = width - 140;
  const scale = Math.min(maxW / format.width, 1300 / format.height);
  const w = format.width * scale;
  const h = format.height * scale;
  const titleSpace = 170;
  const footerSpace = 250;
  const top = Math.max(60, (height - (titleSpace + h + footerSpace)) / 2);
  const x = (width - w) / 2;
  const y = top + titleSpace;

  const boardBg = document.createElement("canvas");
  boardBg.width = Math.round(w);
  boardBg.height = Math.round(h);
  const bctx = boardBg.getContext("2d")!;
  bctx.scale(scale, scale);
  await paintBackground(
    bctx,
    state.background,
    format.width,
    format.height,
    withBasePath,
  );

  const images = await Promise.all(
    state.items.map((item) => loadImage(item.src).catch(() => null)),
  );
  const count = state.items.length;
  const stagger = count > 1 ? Math.min(0.5, PIECES_MAX / count) : 0;
  const piecesEnd = INTRO + (count ? stagger * (count - 1) + LAND : 0);
  const duration = piecesEnd + OUTRO;
  const random = seeded(count * 97 + 11);
  const tilt = state.items.map(() => (random() - 0.5) * 24);

  /* Gold sparks that pop around the board once it's full. */
  const sparks = Array.from({ length: 70 }, () => {
    const angle = random() * Math.PI * 2;
    return {
      angle,
      speed: 260 + random() * 520,
      size: 4 + random() * 7,
      color: ["#f6d77a", "#ffffff", "#f39bb5", "#8fc8ff"][
        Math.floor(random() * 4)
      ],
    };
  });

  function draw(ctx: CanvasRenderingContext2D, time: number) {
    ctx.save();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.drawImage(backdrop, 0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.scale(ctx.canvas.width / width, ctx.canvas.height / height);

    const intro = easeOut(clamp01(time / INTRO));
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.globalAlpha = intro;
    ctx.fillStyle = "#f6d77a";
    ctx.font = `400 92px ${families.abril}`;
    ctx.fillText(
      visionBoardCopy.shareTitle,
      width / 2,
      y - 70 + (1 - intro) * 30,
      width - 120,
    );

    const frame = 14;
    ctx.save();
    ctx.shadowColor = "rgba(0,0,0,0.5)";
    ctx.shadowBlur = 40;
    ctx.shadowOffsetY = 14;
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(x - frame, y - frame, w + frame * 2, h + frame * 2);
    ctx.restore();
    ctx.drawImage(boardBg, x, y, w, h);
    ctx.globalAlpha = 1;

    ctx.save();
    ctx.beginPath();
    ctx.rect(x - frame, y - frame, w + frame * 2, h + frame * 2);
    ctx.clip();
    state.items.forEach((item, index) => {
      const image = images[index];
      if (!image) {
        return;
      }
      const start = INTRO + index * stagger;
      const t = clamp01((time - start) / LAND);
      if (t <= 0) {
        return;
      }
      const grow = 1.45 - 0.45 * easeBack(t);
      const ih = itemHeight(item);
      ctx.save();
      ctx.globalAlpha = clamp01(t * 3);
      ctx.translate(x + item.x * scale, y + item.y * scale);
      ctx.rotate(
        ((item.rotation + tilt[index] * (1 - easeOut(t))) * Math.PI) / 180,
      );
      ctx.scale(scale * grow * (item.flip ? -1 : 1), scale * grow);
      if (item.shadow) {
        ctx.shadowColor = "rgba(0,0,0,0.32)";
        ctx.shadowBlur = 18 * scale * (1 + (1 - t) * 2);
        ctx.shadowOffsetY = 7 * scale * (1 + (1 - t) * 4);
      }
      ctx.drawImage(image, -item.w / 2, -ih / 2, item.w, ih);
      ctx.restore();
    });
    ctx.restore();

    const burst = (time - piecesEnd) / 1.1;
    if (burst > 0 && burst < 1) {
      const cx = width / 2;
      const cy = y + h / 2;
      sparks.forEach((spark) => {
        const d = easeOut(burst) * spark.speed;
        ctx.globalAlpha = 1 - burst;
        ctx.fillStyle = spark.color;
        ctx.beginPath();
        ctx.arc(
          cx + Math.cos(spark.angle) * (w / 2 + d * 0.4),
          cy + Math.sin(spark.angle) * (h / 2 + d * 0.4) + burst * burst * 80,
          spark.size * (1 - burst * 0.5),
          0,
          Math.PI * 2,
        );
        ctx.fill();
      });
    }

    const outro = easeOut(clamp01((time - piecesEnd - 0.15) / 0.6));
    ctx.globalAlpha = outro;
    ctx.fillStyle = "#ffffff";
    ctx.font = `400 46px ${families.poppins}`;
    ctx.fillText(
      visionBoardCopy.shareLine,
      width / 2,
      y + h + 130 + (1 - outro) * 24,
      width - 120,
    );
    ctx.fillStyle = "#f6d77a";
    ctx.font = `600 76px ${families.poppins}`;
    ctx.fillText(
      visionBoardCopy.shareUrl,
      width / 2,
      y + h + 220 + (1 - outro) * 24,
      width - 120,
    );
    ctx.restore();
  }

  return { duration, draw };
}

/* Best format this browser can record. Instagram wants MP4. */
export function videoType(): { mime: string; ext: string } | null {
  if (typeof MediaRecorder === "undefined") {
    return null;
  }
  for (const mime of [
    "video/mp4;codecs=avc1.640028",
    "video/mp4;codecs=avc1",
    "video/mp4",
    "video/webm;codecs=vp9",
    "video/webm",
  ]) {
    if (MediaRecorder.isTypeSupported(mime)) {
      return { mime, ext: mime.startsWith("video/mp4") ? "mp4" : "webm" };
    }
  }
  return null;
}

/* Plays the reveal on a canvas in real time and records it. */
export function recordReveal(
  reveal: Reveal,
  onProgress?: (fraction: number) => void,
): Promise<{ blob: Blob; ext: string }> {
  const type = videoType();
  if (!type) {
    return Promise.reject(new Error("Video recording isn't supported here"));
  }
  const canvas = document.createElement("canvas");
  canvas.width = STORY_SIZE.width;
  canvas.height = STORY_SIZE.height;
  const ctx = canvas.getContext("2d")!;
  reveal.draw(ctx, 0);
  const stream = canvas.captureStream(REVEAL_FPS);
  const recorder = new MediaRecorder(stream, {
    mimeType: type.mime,
    videoBitsPerSecond: 8_000_000,
  });
  const chunks: Blob[] = [];
  recorder.ondataavailable = (event) => {
    if (event.data.size) {
      chunks.push(event.data);
    }
  };
  return new Promise((resolve, reject) => {
    recorder.onerror = () => reject(new Error("Recording failed"));
    recorder.onstop = () => {
      stream.getTracks().forEach((track) => track.stop());
      resolve({
        blob: new Blob(chunks, { type: type.mime.split(";")[0] }),
        ext: type.ext,
      });
    };
    recorder.start(250);
    const started = performance.now();
    const tick = () => {
      const time = (performance.now() - started) / 1000;
      reveal.draw(ctx, Math.min(time, reveal.duration));
      onProgress?.(Math.min(1, time / reveal.duration));
      if (time < reveal.duration + 0.25) {
        requestAnimationFrame(tick);
      } else {
        recorder.stop();
      }
    };
    requestAnimationFrame(tick);
  });
}
