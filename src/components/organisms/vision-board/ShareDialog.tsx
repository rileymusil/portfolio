"use client";

import {
  Clapperboard,
  Download,
  Image as ImageIcon,
  Share2,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { STORY_SIZE } from "@/lib/vision-board/config";
import {
  prepareReveal,
  recordReveal,
  videoType,
  type Reveal,
} from "@/lib/vision-board/reveal";
import {
  canvasBlob,
  renderBoard,
  renderStory,
} from "@/lib/vision-board/render";
import type { FontFamilies } from "@/lib/vision-board/text";
import type { BoardState } from "@/lib/vision-board/types";

type Kind = "photo" | "video";

interface ShareDialogProps {
  board: BoardState;
  families: FontFamilies;
  onSave: (blob: Blob, name: string) => void;
  onNotice: (text: string) => void;
  onClose: () => void;
  onSubmit?: () => void;
}

const PREVIEW_W = 216;
const PREVIEW_H = Math.round(
  (PREVIEW_W * STORY_SIZE.height) / STORY_SIZE.width,
);

interface Ready {
  blob: Blob;
  url: string;
  name: string;
  ext: string;
  kind: Kind;
}

function fileFor(ready: Ready) {
  return new File([ready.blob], ready.name, { type: ready.blob.type });
}

function canShareFile(file: File): boolean {
  try {
    return Boolean(navigator.canShare?.({ files: [file] }));
  } catch {
    return false;
  }
}

/* Pick a Story photo or a reveal video. Both previews are made from the
   visitor's own board, so they see exactly what they'll post. */
export function ShareDialog({
  board,
  families,
  onSave,
  onNotice,
  onClose,
  onSubmit,
}: ShareDialogProps) {
  const [kind, setKind] = useState<Kind>(() =>
    videoType() ? "video" : "photo",
  );
  const [story, setStory] = useState<HTMLCanvasElement | null>(null);
  const [reveal, setReveal] = useState<Reveal | null>(null);
  const [progress, setProgress] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);
  const [ready, setReady] = useState<Ready | null>(null);
  const [shareError, setShareError] = useState("");

  useEffect(
    () => () => {
      if (ready) URL.revokeObjectURL(ready.url);
    },
    [ready],
  );
  const [canRecord] = useState(() => videoType() !== null);
  const preview = useRef<HTMLCanvasElement>(null);
  const photoPreview = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    let live = true;
    (async () => {
      const boardCanvas = await renderBoard(board, { families });
      const [storyCanvas, revealPlan] = await Promise.all([
        renderStory(boardCanvas, families),
        prepareReveal(board, families),
      ]);
      if (live) {
        setStory(storyCanvas);
        setReveal(revealPlan);
      }
    })().catch(() => {
      if (live) setFailed(true);
    });
    return () => {
      live = false;
    };
  }, [board, families]);

  /* The video preview loops with a short pause on the finished board. */
  useEffect(() => {
    const canvas = preview.current;
    if (!reveal || !canvas) {
      return;
    }
    const ctx = canvas.getContext("2d")!;
    const loop = reveal.duration + 1;
    const started = performance.now();
    let frame = 0;
    const tick = () => {
      const time = ((performance.now() - started) / 1000) % loop;
      reveal.draw(ctx, Math.min(time, reveal.duration));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [reveal]);

  useEffect(() => {
    const canvas = photoPreview.current;
    if (!story || !canvas) {
      return;
    }
    canvas
      .getContext("2d")!
      .drawImage(story, 0, 0, canvas.width, canvas.height);
  }, [story]);

  /* Makes the file first. Sharing happens on a second tap, because phones
     only allow the share sheet right after a tap, and making the file
     (above all the video) takes longer than that window. */
  async function go() {
    try {
      let blob: Blob;
      let name: string;
      let ext: string;
      if (kind === "photo") {
        if (!story) return;
        blob = await canvasBlob(story);
        ext = "png";
        name = "my-2027-vision-board-story.png";
      } else {
        if (!reveal) return;
        setProgress(0);
        const recorded = await recordReveal(reveal, setProgress);
        blob = recorded.blob;
        ext = recorded.ext;
        name = `my-2027-vision-board.${ext}`;
        setProgress(null);
      }
      const next = { blob, name, ext, kind, url: URL.createObjectURL(blob) };
      const touch = window.matchMedia("(pointer: coarse)").matches;
      if (!touch && !canShareFile(fileFor(next))) {
        /* A computer: just save it, like before. */
        onSave(blob, name);
        URL.revokeObjectURL(next.url);
        onNotice(
          kind === "photo"
            ? "Saved a Story-sized image. On your phone, open Instagram, add to your Story, and pick it from your photos."
            : ext === "mp4"
              ? "Saved your reveal video. Post it to your Story or Reels from your photos."
              : "Saved your reveal video as WebM, which Instagram may not take. For an MP4, make it in Chrome, Edge or Safari.",
        );
        onClose();
        return;
      }
      setShareError("");
      setReady(next);
    } catch {
      setProgress(null);
      onNotice("Something went wrong making that. Try again.");
    }
  }

  async function share() {
    if (!ready) return;
    setShareError("");
    try {
      await navigator.share({
        files: [fileFor(ready)],
        title: "My 2027 vision board",
      });
      onClose();
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setShareError(
          "This browser wouldn't open the share menu. Use Save instead, then post it from your photos.",
        );
      }
    }
  }

  const options: {
    id: Kind;
    label: string;
    detail: string;
    icon: typeof ImageIcon;
    disabled?: boolean;
  }[] = [
    {
      id: "photo",
      label: "Photo",
      detail: "Your finished board, ready to post.",
      icon: ImageIcon,
    },
    {
      id: "video",
      label: "Reveal video",
      detail: canRecord
        ? "Pieces land one by one, in under 10 seconds."
        : "This browser can't record video.",
      icon: Clapperboard,
      disabled: !canRecord,
    },
  ];

  const recording = progress !== null;

  if (ready) {
    const shareable = canShareFile(fileFor(ready));
    return (
      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex justify-center rounded-md bg-[#0f1b2d] p-2">
          {ready.kind === "photo" ? (
            <img
              src={ready.url}
              alt="Your Story, ready to post"
              className="max-h-[38dvh] max-w-full rounded"
            />
          ) : (
            <video
              src={ready.url}
              controls
              autoPlay
              muted
              loop
              playsInline
              className="max-h-[38dvh] max-w-full rounded"
            />
          )}
        </div>
        <div className="text-sm">
          <p className="font-semibold">To post it to your Story:</p>
          <ol className="text-muted-foreground mt-1 list-decimal space-y-1 pl-5">
            <li>
              {shareable
                ? `Tap Share, then pick ${ready.kind === "photo" ? "Save Image" : "Save Video"} to put it in your photos.`
                : ready.kind === "photo"
                  ? "Press and hold the picture and pick Save to Photos, or tap Save."
                  : "Tap Save, then save it to your photos."}
            </li>
            <li>
              Open Instagram or Facebook, start a new Story, and pick it from
              your photos.
            </li>
          </ol>
          {shareable ? (
            <p className="text-muted-foreground mt-2">
              The Share menu can also send it straight to a post or a message.
            </p>
          ) : null}
        </div>
        {shareError ? (
          <p className="text-sm text-red-700">{shareError}</p>
        ) : null}
        <div className="flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={() => onSave(ready.blob, ready.name)}
            className={cn(
              "flex items-center gap-2 rounded-full px-5 py-2.5 font-semibold whitespace-nowrap",
              shareable
                ? "border-primary text-primary hover:bg-muted border"
                : "bg-primary text-white hover:opacity-90",
            )}
          >
            <Download className="size-4" aria-hidden="true" />
            Save
          </button>
          {shareable ? (
            <button
              type="button"
              onClick={() => void share()}
              className="bg-primary flex items-center gap-2 rounded-full px-6 py-2.5 font-semibold whitespace-nowrap text-white transition hover:opacity-90"
            >
              <Share2 className="size-4" aria-hidden="true" />
              Share
            </button>
          ) : null}
        </div>
      </div>
    );
  }
  const prepared = kind === "photo" ? Boolean(story) : Boolean(reveal);

  return (
    <div className="flex min-w-0 flex-col gap-5">
      <div
        role="radiogroup"
        aria-label="What to share"
        className="grid grid-cols-2 gap-3"
      >
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={kind === option.id}
            disabled={option.disabled || recording}
            onClick={() => setKind(option.id)}
            className={cn(
              "flex min-w-0 flex-col items-center gap-2 rounded-lg border-2 p-2 text-left transition disabled:opacity-50 sm:p-3",
              kind === option.id
                ? "border-primary bg-muted"
                : "hover:bg-muted border-transparent",
            )}
          >
            <div
              className="relative w-full max-w-[216px] overflow-hidden rounded-md bg-[#0f1b2d] shadow"
              style={{ aspectRatio: `${PREVIEW_W} / ${PREVIEW_H}` }}
            >
              <canvas
                ref={option.id === "photo" ? photoPreview : preview}
                width={PREVIEW_W * 2}
                height={PREVIEW_H * 2}
                aria-label={
                  option.id === "photo"
                    ? "Preview of the Story photo"
                    : "Preview of the reveal video"
                }
                className="absolute inset-0 size-full"
              />
              {(option.id === "photo" ? !story : !reveal) && !failed ? (
                <p className="absolute inset-0 flex items-center justify-center text-xs text-white/70">
                  Making preview...
                </p>
              ) : null}
            </div>
            <span className="flex items-center gap-1.5 self-start font-semibold">
              <option.icon className="size-4" aria-hidden="true" />
              {option.label}
            </span>
            <span className="text-muted-foreground self-start text-xs">
              {option.detail}
            </span>
          </button>
        ))}
      </div>

      {board.format !== "story" ? (
        <p className="text-muted-foreground text-xs">
          Tip: switch to the Phone board shape in the Board tab to fill the
          whole Story.
        </p>
      ) : null}

      {failed ? (
        <p className="text-sm text-red-700">
          Couldn&apos;t make the previews. Try again.
        </p>
      ) : null}

      {onSubmit && !recording ? (
        <p className="text-sm">
          Want it on rileymusil.com?{" "}
          <button
            type="button"
            onClick={onSubmit}
            className="text-primary font-semibold underline underline-offset-4"
          >
            Send it to Featured boards
          </button>
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-end gap-2">
        {recording ? (
          <p className="text-muted-foreground mr-auto text-sm">
            Recording, keep this tab open... {Math.round(progress * 100)}%
          </p>
        ) : null}
        <button
          type="button"
          onClick={onClose}
          disabled={recording}
          className="text-primary hover:bg-muted rounded-full px-5 py-2.5 font-semibold disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={() => void go()}
          disabled={!prepared || recording}
          className="bg-primary flex items-center gap-2 rounded-full px-6 py-2.5 font-semibold whitespace-nowrap text-white transition hover:opacity-90 disabled:opacity-50"
        >
          <Share2 className="size-4" aria-hidden="true" />
          {kind === "photo"
            ? "Share photo"
            : recording
              ? "Recording..."
              : "Make video"}
        </button>
      </div>
    </div>
  );
}
