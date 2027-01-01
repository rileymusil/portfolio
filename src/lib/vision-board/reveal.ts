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

  const maxW = width - 64;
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

const AVC_CODECS = ["avc1.640028", "avc1.4d0028", "avc1.42002a"];

async function pickAvc(): Promise<string | null> {
  if (
    typeof VideoEncoder === "undefined" ||
    typeof VideoFrame === "undefined"
  ) {
    return null;
  }
  for (const codec of AVC_CODECS) {
    try {
      const { supported } = await VideoEncoder.isConfigSupported({
        codec,
        width: STORY_SIZE.width,
        height: STORY_SIZE.height,
        bitrate: 6_000_000,
        framerate: REVEAL_FPS,
      });
      if (supported) return codec;
    } catch {
      // Try the next one.
    }
  }
  return null;
}

/* Builds the MP4 frame by frame with WebCodecs. Every frame gets an exact
   timestamp, so the file always has the full length, and it doesn't depend
   on the phone keeping up in real time. */
async function encodeReveal(
  reveal: Reveal,
  codec: string,
  onProgress?: (fraction: number) => void,
): Promise<Blob> {
  const { Muxer, ArrayBufferTarget } = await import("mp4-muxer");
  const { width, height } = STORY_SIZE;
  const target = new ArrayBufferTarget();
  const muxer = new Muxer({
    target,
    video: { codec: "avc", width, height, frameRate: REVEAL_FPS },
    fastStart: "in-memory",
  });
  let failure: unknown = null;
  const encoder = new VideoEncoder({
    output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
    error: (err) => {
      failure = err;
    },
  });
  encoder.configure({
    codec,
    width,
    height,
    bitrate: 6_000_000,
    framerate: REVEAL_FPS,
  });
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  /* A short hold on the finished board at the end. */
  const total = Math.ceil((reveal.duration + 0.5) * REVEAL_FPS);
  const frameUs = 1_000_000 / REVEAL_FPS;
  for (let i = 0; i < total; i += 1) {
    if (failure) throw failure;
    reveal.draw(ctx, Math.min(i / REVEAL_FPS, reveal.duration));
    const frame = new VideoFrame(canvas, {
      timestamp: Math.round(i * frameUs),
      duration: Math.round(frameUs),
    });
    encoder.encode(frame, { keyFrame: i % (REVEAL_FPS * 2) === 0 });
    frame.close();
    onProgress?.(i / total);
    /* Lets the encoder catch up and the page stay responsive. */
    while (encoder.encodeQueueSize > 6) {
      await new Promise((resolve) => setTimeout(resolve, 8));
    }
    if (i % 10 === 0) {
      await new Promise((resolve) => setTimeout(resolve, 0));
    }
  }
  await encoder.flush();
  encoder.close();
  if (failure) throw failure;
  muxer.finalize();
  onProgress?.(1);
  return new Blob([target.buffer], { type: "video/mp4" });
}

/* Best format MediaRecorder can record. Instagram wants MP4. */
function recorderType(): { mime: string; ext: string } | null {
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

/* True when this browser can make the video one way or another. */
export function videoType(): boolean {
  return (
    (typeof VideoEncoder !== "undefined" &&
      typeof VideoFrame !== "undefined") ||
    recorderType() !== null
  );
}

export async function recordReveal(
  reveal: Reveal,
  onProgress?: (fraction: number) => void,
): Promise<{ blob: Blob; ext: string }> {
  const codec = await pickAvc();
  if (codec) {
    try {
      return {
        blob: await encodeReveal(reveal, codec, onProgress),
        ext: "mp4",
      };
    } catch {
      // Fall back to recording in real time below.
    }
  }
  return recordLive(reveal, onProgress);
}

/* Plays the reveal on a canvas in real time and records it. Used only where
   WebCodecs can't make an MP4. */
function recordLive(
  reveal: Reveal,
  onProgress?: (fraction: number) => void,
): Promise<{ blob: Blob; ext: string }> {
  const type = recorderType();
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
    /* No timeslice: Safari writes a broken, too-short file when the
       recording is split into pieces. */
    recorder.start();
    const started = performance.now();
    const tick = () => {
      const time = (performance.now() - started) / 1000;
      reveal.draw(ctx, Math.min(time, reveal.duration));
      onProgress?.(Math.min(1, time / reveal.duration));
      if (time < reveal.duration + 0.5) {
        requestAnimationFrame(tick);
      } else {
        recorder.stop();
      }
    };
    requestAnimationFrame(tick);
  });
}
