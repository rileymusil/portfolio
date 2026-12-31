"use client";

import { RefreshCw, Scissors } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { cutImage, type CutResult } from "@/lib/vision-board/render";
import { newSeed } from "@/lib/vision-board/random";
import {
  SHAPES,
  boundsOf,
  initialBox,
  shapePath,
  simplify,
  type Box,
  type Point,
  type ShapeId,
} from "@/lib/vision-board/shapes";
import { cn } from "@/lib/utils";

interface CutterProps {
  image: HTMLImageElement;
  onCancel: () => void;
  onDone: (result: CutResult, polaroid: { caption: string } | null) => void;
}

type Drag =
  | { kind: "move"; start: Point; box: Box }
  | { kind: "corner"; corner: number; anchor: Point; ratio: number }
  | { kind: "lasso" };

const ICON_BOX: Box = { x: 2, y: 2, w: 20, h: 20 };

export function ShapeIcon({ shape }: { shape: ShapeId }) {
  if (shape === "lasso") {
    return (
      <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
        <path
          d="M5 14 C3 8 9 3 14 4 C20 5 22 11 18 15 C15 18 10 19 7 17 C5 16 4 18 6 20"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeDasharray="2.5 2"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
      <path d={shapePath(shape, ICON_BOX, { seed: 7 })} fill="currentColor" />
    </svg>
  );
}

/* Pick a shape, place it over the photo, and cut. Works like scissors on a
   magazine page: everything outside the shape is dropped. */
export function Cutter({ image, onCancel, onDone }: CutterProps) {
  const width = image.naturalWidth;
  const height = image.naturalHeight;
  const [shape, setShape] = useState<ShapeId>("rect");
  const [box, setBox] = useState<Box>(() => initialBox("rect", width, height));
  const [points, setPoints] = useState<Point[]>([]);
  const [even, setEven] = useState(false);
  const [edge, setEdge] = useState(true);
  const [polaroid, setPolaroid] = useState(false);
  const [caption, setCaption] = useState("");
  const [seed, setSeed] = useState(() => newSeed());
  const [busy, setBusy] = useState(false);
  const stage = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);
  const [stageSize, setStageSize] = useState({ w: 0, h: 0 });

  /* Fit the photo inside the dialog at whatever size the screen allows. */
  useEffect(() => {
    const element = stage.current?.parentElement;
    if (!element) {
      return;
    }
    const fit = () => {
      const maxW = element.clientWidth;
      const maxH = Math.min(window.innerHeight * 0.55, 560);
      const scale = Math.min(maxW / width, maxH / height);
      setStageSize({ w: width * scale, h: height * scale });
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(element);
    return () => observer.disconnect();
  }, [width, height]);

  const scale = stageSize.w ? stageSize.w / width : 1;
  const handle = 14 / scale;

  function choose(next: ShapeId) {
    setShape(next);
    const def = SHAPES.find((s) => s.id === next);
    setEven(def?.even ?? false);
    if (next === "lasso") {
      setPoints([]);
      return;
    }
    if (def?.even && Math.abs(box.w - box.h) > 1) {
      const size = Math.min(box.w, box.h);
      setBox({
        x: box.x + (box.w - size) / 2,
        y: box.y + (box.h - size) / 2,
        w: size,
        h: size,
      });
    }
  }

  function toImage(event: React.PointerEvent): Point {
    const rect = stage.current!.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * width,
      y: ((event.clientY - rect.top) / rect.height) * height,
    };
  }

  function onStageDown(event: React.PointerEvent) {
    if (shape !== "lasso") {
      return;
    }
    event.preventDefault();
    (event.target as Element).setPointerCapture?.(event.pointerId);
    drag.current = { kind: "lasso" };
    setPoints([toImage(event)]);
  }

  function onShapeDown(event: React.PointerEvent) {
    if (shape === "lasso") {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    stage.current?.setPointerCapture(event.pointerId);
    drag.current = { kind: "move", start: toImage(event), box };
  }

  function onCornerDown(event: React.PointerEvent, corner: number) {
    event.preventDefault();
    event.stopPropagation();
    stage.current?.setPointerCapture(event.pointerId);
    /* The opposite corner stays where it is. */
    const anchor = {
      x: corner === 0 || corner === 3 ? box.x + box.w : box.x,
      y: corner === 0 || corner === 1 ? box.y + box.h : box.y,
    };
    drag.current = { kind: "corner", corner, anchor, ratio: box.w / box.h };
  }

  function onMove(event: React.PointerEvent) {
    const current = drag.current;
    if (!current) {
      return;
    }
    const point = toImage(event);
    if (current.kind === "lasso") {
      setPoints((list) => [...list, point]);
      return;
    }
    if (current.kind === "move") {
      setBox({
        ...current.box,
        x: current.box.x + point.x - current.start.x,
        y: current.box.y + point.y - current.start.y,
      });
      return;
    }
    const min = Math.min(width, height) * 0.05;
    let w = Math.max(min, Math.abs(point.x - current.anchor.x));
    let h = Math.max(min, Math.abs(point.y - current.anchor.y));
    /* Locked: the cut keeps the width-to-height it had when the drag began. */
    if (even) {
      if (w / h > current.ratio) {
        h = w / current.ratio;
      } else {
        w = h * current.ratio;
      }
    }
    const left = point.x < current.anchor.x;
    const up = point.y < current.anchor.y;
    setBox({
      x: left ? current.anchor.x - w : current.anchor.x,
      y: up ? current.anchor.y - h : current.anchor.y,
      w,
      h,
    });
  }

  function onUp() {
    if (drag.current?.kind === "lasso") {
      setPoints((list) => {
        const kept = simplify(list, Math.max(width, height) / 300);
        return kept.length >= 3 ? kept : [];
      });
    }
    drag.current = null;
  }

  const ready = shape !== "lasso" || points.length >= 3;
  const outline = useMemo(
    () =>
      shape === "lasso"
        ? shapePath("lasso", boundsOf(points), { points })
        : shapePath(shape, box, { seed }),
    [shape, box, seed, points],
  );

  function cut() {
    if (!ready) {
      return;
    }
    setBusy(true);
    /* Lets the button show its busy state before the canvas work starts. */
    window.setTimeout(() => {
      try {
        const lassoBox = boundsOf(points);
        onDone(
          cutImage(image, {
            shape,
            box: shape === "lasso" ? lassoBox : box,
            points,
            seed,
            edge: edge && !polaroid,
          }),
          polaroid ? { caption } : null,
        );
      } finally {
        setBusy(false);
      }
    }, 30);
  }

  function useWhole() {
    setBusy(true);
    window.setTimeout(() => {
      onDone(
        cutImage(image, {
          shape: "rect",
          box: { x: 0, y: 0, w: width, h: height },
          edge: edge && !polaroid,
        }),
        polaroid ? { caption } : null,
      );
      setBusy(false);
    }, 30);
  }

  const corners =
    shape === "lasso"
      ? []
      : [
          { x: box.x, y: box.y, cursor: "nwse-resize" },
          { x: box.x + box.w, y: box.y, cursor: "nesw-resize" },
          { x: box.x + box.w, y: box.y + box.h, cursor: "nwse-resize" },
          { x: box.x, y: box.y + box.h, cursor: "nesw-resize" },
        ];

  return (
    <div className="flex min-w-0 flex-col gap-4">
      <div
        role="radiogroup"
        aria-label="Cutout shape"
        className="-mx-1 flex [scrollbar-width:thin] gap-1.5 overflow-x-auto px-1 pb-1"
      >
        {SHAPES.map((def) => (
          <button
            key={def.id}
            type="button"
            role="radio"
            aria-checked={shape === def.id}
            onClick={() => choose(def.id)}
            className={cn(
              "flex min-w-[68px] shrink-0 flex-col items-center gap-1 rounded-md border px-2 py-2 text-[0.72rem] transition",
              shape === def.id
                ? "border-primary bg-primary text-white"
                : "text-primary hover:bg-muted bg-white",
            )}
          >
            <ShapeIcon shape={def.id} />
            {def.label}
          </button>
        ))}
      </div>

      <div className="flex w-full min-w-0 justify-center overflow-hidden">
        <div
          ref={stage}
          className={cn(
            "relative touch-none select-none",
            shape === "lasso" && "cursor-crosshair",
          )}
          style={{ width: stageSize.w, height: stageSize.h }}
          onPointerDown={onStageDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
        >
          <img
            src={image.src}
            alt=""
            draggable={false}
            className="pointer-events-none absolute inset-0 size-full"
          />
          <svg
            viewBox={`0 0 ${width} ${height}`}
            className="absolute inset-0 size-full overflow-visible"
            aria-hidden="true"
          >
            {ready ? (
              <path
                d={`M0 0 H${width} V${height} H0 Z ${outline}`}
                fillRule="evenodd"
                fill="rgba(10,16,28,0.62)"
                pointerEvents="none"
              />
            ) : null}
            {ready || shape === "lasso" ? (
              <path
                d={outline}
                fill="transparent"
                stroke="#fff"
                strokeWidth={2}
                strokeDasharray="7 5"
                vectorEffect="non-scaling-stroke"
                className={shape === "lasso" ? "" : "cursor-move"}
                onPointerDown={onShapeDown}
              />
            ) : null}
            {corners.map((corner, index) => (
              <rect
                key={index}
                x={corner.x - handle / 2}
                y={corner.y - handle / 2}
                width={handle}
                height={handle}
                rx={handle / 4}
                fill="#fff"
                stroke="#1c2a3a"
                strokeWidth={1.5}
                vectorEffect="non-scaling-stroke"
                style={{ cursor: corner.cursor }}
                onPointerDown={(event) => onCornerDown(event, index)}
              />
            ))}
          </svg>
          {shape === "lasso" && !points.length ? (
            <p className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2 px-4 text-center text-sm font-semibold text-white [text-shadow:0_1px_4px_rgba(0,0,0,0.8)]">
              Draw around the part you want to keep
            </p>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={polaroid}
            onChange={(event) => setPolaroid(event.target.checked)}
            className="accent-primary size-4"
          />
          Polaroid frame
        </label>
        {polaroid ? (
          <input
            type="text"
            value={caption}
            maxLength={40}
            onChange={(event) => setCaption(event.target.value)}
            placeholder="Caption (optional)"
            aria-label="Polaroid caption"
            className="border-input focus:border-primary min-w-0 flex-1 basis-40 rounded-md border px-3 py-1.5 text-[16px] outline-none md:text-sm"
          />
        ) : (
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={edge}
              onChange={(event) => setEdge(event.target.checked)}
              className="accent-primary size-4"
            />
            White paper edge
          </label>
        )}
        {shape !== "lasso" && shape !== "circle" ? (
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={even}
              onChange={(event) => setEven(event.target.checked)}
              className="accent-primary size-4"
            />
            Lock proportions
          </label>
        ) : null}
        {shape === "circle" ? (
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={!even}
              onChange={(event) => setEven(!event.target.checked)}
              className="accent-primary size-4"
            />
            Oval
          </label>
        ) : null}
        {shape === "torn" ? (
          <button
            type="button"
            onClick={() => setSeed(newSeed())}
            className="text-primary flex items-center gap-1.5 font-semibold underline-offset-4 hover:underline"
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Tear again
          </button>
        ) : null}
        {shape === "lasso" && points.length ? (
          <button
            type="button"
            onClick={() => setPoints([])}
            className="text-primary flex items-center gap-1.5 font-semibold underline-offset-4 hover:underline"
          >
            <RefreshCw className="size-4" aria-hidden="true" />
            Start over
          </button>
        ) : null}
      </div>

      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="text-primary hover:bg-muted rounded-full px-5 py-2.5 font-semibold"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={useWhole}
          disabled={busy}
          className="border-primary text-primary hover:bg-muted rounded-full border px-5 py-2.5 font-semibold"
        >
          Use whole photo
        </button>
        <button
          type="button"
          onClick={cut}
          disabled={!ready || busy}
          className="bg-primary flex items-center gap-2 rounded-full px-6 py-2.5 font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
        >
          <Scissors className="size-4" aria-hidden="true" />
          {busy ? "Cutting..." : "Cut and add"}
        </button>
      </div>
    </div>
  );
}
