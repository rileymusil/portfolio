"use client";

import {
  ArrowDownToLine,
  Frame,
  BringToFront,
  Copy,
  Download,
  FlipHorizontal2,
  Image as ImageIcon,
  Printer,
  Send,
  Layers,
  LayoutGrid,
  Redo2,
  SendToBack,
  Share2,
  Sparkles,
  Trash2,
  Type,
  Undo2,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { withBasePath } from "@/lib/project-links";
import { cn } from "@/lib/utils";
import { loadImage, paintBackground } from "@/lib/vision-board/backgrounds";
import { BOARD_FORMATS, type BoardFormat } from "@/lib/vision-board/config";
import { SUBMIT_EVENT, galleryEnabled } from "@/lib/vision-board/gallery";
import { switchFormat } from "@/lib/vision-board/layout";
import { buildCutoutPdf } from "@/lib/vision-board/print";
import { newId } from "@/lib/vision-board/random";
import {
  canvasBlob,
  renderBoard,
  renderPolaroid,
  renderThumbnail,
  type CutResult,
} from "@/lib/vision-board/render";
import type { PhotoResult } from "@/lib/vision-board/search";
import { STICKERS, stickerSrc } from "@/lib/vision-board/stickers";
import {
  currentBoardId,
  getBoard,
  putBoard,
  setCurrentBoardId,
} from "@/lib/vision-board/storage";
import {
  loadFonts,
  renderText,
  type FontFamilies,
} from "@/lib/vision-board/text";
import {
  itemHeight,
  type BoardItem,
  type BoardState,
  type PhotoItem,
  type TextSpec,
} from "@/lib/vision-board/types";
import {
  BackgroundPanel,
  BoardsPanel,
  StickersPanel,
  WordsPanel,
} from "./Panels";
import { Cutter } from "./Cutter";
import { PhotosPanel } from "./PhotosPanel";
import { ShareDialog } from "./ShareDialog";
import { SubmitBoard } from "./SubmitBoard";
import { abril, bebas, caveat, marker, typewriter } from "./fonts";

type NewItem = BoardItem extends infer T
  ? T extends BoardItem
    ? Omit<T, "x" | "y" | "rotation" | "flip" | "id">
    : never
  : never;

type Tab = "photos" | "words" | "stickers" | "background" | "boards";

const TABS: { id: Tab; label: string; icon: typeof ImageIcon }[] = [
  { id: "photos", label: "Photos", icon: ImageIcon },
  { id: "words", label: "Words", icon: Type },
  { id: "stickers", label: "Stickers", icon: Sparkles },
  { id: "background", label: "Board", icon: LayoutGrid },
  { id: "boards", label: "Saved", icon: Layers },
];

function emptyBoard(): BoardState {
  return { format: "landscape", background: "midnight", items: [] };
}

type Gesture =
  | {
      kind: "move";
      id: string;
      start: { x: number; y: number };
      x: number;
      y: number;
    }
  | {
      kind: "resize";
      id: string;
      cx: number;
      cy: number;
      d0: number;
      w0: number;
    }
  | {
      kind: "rotate";
      id: string;
      cx: number;
      cy: number;
      a0: number;
      r0: number;
    };

function cssVar(name: string, fallback: string): string {
  const value = getComputedStyle(document.documentElement)
    .getPropertyValue(name)
    .trim();
  return value || fallback;
}

function isTyping(target: EventTarget | null): boolean {
  const element = target as HTMLElement | null;
  return Boolean(
    element &&
    (element.tagName === "INPUT" ||
      element.tagName === "TEXTAREA" ||
      element.isContentEditable),
  );
}

function download(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 4000);
}

export function VisionBoard() {
  const [board, setBoard] = useState<BoardState>(emptyBoard);
  const [boardId, setBoardId] = useState<string>("");
  const [boardName, setBoardName] = useState("My 2027 board");
  const [ready, setReady] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [tab, setTab] = useState<Tab>("photos");
  const [cutQueue, setCutQueue] = useState<HTMLImageElement[]>([]);
  const [pickingId, setPickingId] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [working, setWorking] = useState<"" | "download" | "print">("");
  const [sharing, setSharing] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const open = () => {
      setSelected(null);
      setSubmitting(true);
    };
    window.addEventListener(SUBMIT_EVENT, open);
    return () => window.removeEventListener(SUBMIT_EVENT, open);
  }, []);
  const [backgroundUrl, setBackgroundUrl] = useState("");
  const [families, setFamilies] = useState<FontFamilies | null>(null);
  const [savedTick, setSavedTick] = useState(0);
  const past = useRef<BoardState[]>([]);
  const future = useRef<BoardState[]>([]);
  const [history, setHistory] = useState({ undo: 0, redo: 0 });
  const boardRef = useRef(board);
  useEffect(() => {
    boardRef.current = board;
  }, [board]);
  const syncHistory = useCallback(() => {
    setHistory({ undo: past.current.length, redo: future.current.length });
  }, []);

  const format = BOARD_FORMATS[board.format];
  const wrap = useRef<HTMLDivElement>(null);
  const surface = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const gesture = useRef<Gesture | null>(null);

  /* Fonts: the site's two come from CSS variables, the rest from next/font. */
  useEffect(() => {
    const next: FontFamilies = {
      abril: abril.style.fontFamily,
      bebas: bebas.style.fontFamily,
      caveat: caveat.style.fontFamily,
      marker: marker.style.fontFamily,
      typewriter: typewriter.style.fontFamily,
      lora: cssVar("--font-lora", "Georgia, serif"),
      poppins: cssVar("--font-poppins", "sans-serif"),
    };
    void loadFonts(next).then(() => setFamilies(next));
  }, []);

  /* Open the board this visitor was last working on. */
  useEffect(() => {
    const id = currentBoardId();
    const fresh = () => {
      const created = newId();
      setBoardId(created);
      setCurrentBoardId(created);
      setReady(true);
    };
    if (!id || typeof indexedDB === "undefined") {
      fresh();
      return;
    }
    getBoard(id)
      .then((saved) => {
        if (saved) {
          setBoardId(saved.id);
          setBoardName(saved.name);
          setBoard(saved.state);
          setReady(true);
        } else {
          fresh();
        }
      })
      .catch(fresh);
  }, []);

  /* Saves a moment after the last change. */
  useEffect(() => {
    if (!ready || !boardId) {
      return;
    }
    const id = window.setTimeout(() => {
      const state = boardRef.current;
      void renderThumbnail(state)
        .then((thumbnail) =>
          putBoard({
            id: boardId,
            name: boardName,
            updatedAt: Date.now(),
            thumbnail,
            state,
          }),
        )
        .then(() => setSavedTick((n) => n + 1))
        .catch(() =>
          setNotice(
            "This browser won't save boards. Download yours to keep it.",
          ),
        );
    }, 900);
    return () => window.clearTimeout(id);
  }, [board, boardName, boardId, ready]);

  /* Paints the background once per change; items sit on top as images. */
  useEffect(() => {
    let cancelled = false;
    const canvas = document.createElement("canvas");
    const s = Math.min(1, 1400 / Math.max(format.width, format.height));
    canvas.width = Math.round(format.width * s);
    canvas.height = Math.round(format.height * s);
    const ctx = canvas.getContext("2d")!;
    ctx.scale(s, s);
    void paintBackground(
      ctx,
      board.background,
      format.width,
      format.height,
      withBasePath,
    ).then(() => {
      if (!cancelled) {
        setBackgroundUrl(canvas.toDataURL("image/jpeg", 0.85));
      }
    });
    return () => {
      cancelled = true;
    };
  }, [board.background, format.width, format.height]);

  /* Fit the board in the space it has. */
  useEffect(() => {
    const element = wrap.current;
    if (!element) {
      return;
    }
    const fit = () => {
      const wide = window.innerWidth >= 1024;
      const maxH = wide
        ? Math.max(360, window.innerHeight - 190)
        : Math.max(300, window.innerHeight * 0.62);
      setScale(
        Math.min(element.clientWidth / format.width, maxH / format.height),
      );
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(element);
    window.addEventListener("resize", fit);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, [format.width, format.height]);

  const record = useCallback(() => {
    past.current.push(boardRef.current);
    if (past.current.length > 60) {
      past.current.shift();
    }
    future.current = [];
    syncHistory();
  }, [syncHistory]);

  const change = useCallback(
    (next: (prev: BoardState) => BoardState, remember = true) => {
      if (remember) {
        record();
      }
      setBoard((prev) => next(prev));
    },
    [record],
  );

  function undo() {
    const previous = past.current.pop();
    if (!previous) {
      return;
    }
    future.current.push(boardRef.current);
    setBoard(previous);
    syncHistory();
  }

  function redo() {
    const next = future.current.pop();
    if (!next) {
      return;
    }
    past.current.push(boardRef.current);
    setBoard(next);
    syncHistory();
  }

  const updateItem = useCallback(
    (id: string, patch: (item: BoardItem) => BoardItem, remember = false) => {
      change(
        (prev) => ({
          ...prev,
          items: prev.items.map((item) =>
            item.id === id ? patch(item) : item,
          ),
        }),
        remember,
      );
    },
    [change],
  );

  /* New pieces land near the middle, a little scattered so they don't stack
     exactly on top of each other. */
  /* Drops a new piece in the emptiest part of the board, so pieces spread
     out instead of piling up in the middle. */
  function place(item: NewItem): { x: number; y: number } {
    const w = item.w;
    const h = (item.w * item.naturalHeight) / Math.max(1, item.naturalWidth);
    const cols = 8;
    const rows = Math.max(5, Math.round((cols * format.height) / format.width));
    let best = { x: format.width / 2, y: format.height / 2 };
    let bestScore = Infinity;
    for (let r = 0; r < rows; r += 1) {
      for (let c = 0; c < cols; c += 1) {
        const x = Math.min(
          format.width - w / 2,
          Math.max(w / 2, (format.width * (c + 0.5)) / cols),
        );
        const y = Math.min(
          format.height - h / 2,
          Math.max(h / 2, (format.height * (r + 0.5)) / rows),
        );
        let overlap = 0;
        for (const other of board.items) {
          const oh = itemHeight(other);
          const dx =
            Math.min(x + w / 2, other.x + other.w / 2) -
            Math.max(x - w / 2, other.x - other.w / 2);
          const dy =
            Math.min(y + h / 2, other.y + oh / 2) -
            Math.max(y - h / 2, other.y - oh / 2);
          if (dx > 0 && dy > 0) overlap += dx * dy;
        }
        /* A little randomness and a pull toward the middle break ties. */
        const centre =
          Math.hypot(x - format.width / 2, y - format.height / 2) /
          Math.hypot(format.width, format.height);
        const score = overlap + (centre * 0.15 + Math.random() * 0.05) * w * h;
        if (score < bestScore) {
          bestScore = score;
          best = { x, y };
        }
      }
    }
    return best;
  }

  function addItem(item: NewItem) {
    const at = place(item);
    const full = {
      ...item,
      ...at,
      id: newId(),
      rotation: Math.round((Math.random() - 0.5) * 8),
      flip: false,
    } as BoardItem;
    change((prev) => ({ ...prev, items: [...prev.items, full] }));
    setSelected(full.id);
  }

  async function addCut(
    result: CutResult,
    polaroid: { caption: string } | null,
  ) {
    setCutQueue((queue) => queue.slice(1));
    let piece = result;
    let frame: PhotoItem["frame"];
    if (polaroid && families) {
      piece = await renderPolaroid(result, polaroid.caption, families);
      frame = {
        caption: polaroid.caption,
        base: result.src,
        baseWidth: result.width,
        baseHeight: result.height,
      };
    }
    const base = Math.min(format.width, format.height) * 0.42;
    const aspect = piece.width / piece.height;
    const w = aspect >= 1 ? base : base * aspect;
    addItem({
      kind: "photo",
      src: piece.src,
      naturalWidth: piece.width,
      naturalHeight: piece.height,
      w,
      shadow: true,
      frame,
    });
  }

  /* Adds, recaptions or (with null) removes a Polaroid frame, keeping the
     photo itself the same size on the board. */
  const frameJob = useRef(0);
  async function setFrame(
    id: string,
    caption: string | null,
    remember: boolean,
  ) {
    const item = boardRef.current.items.find((i) => i.id === id);
    if (!item || item.kind !== "photo" || !families) {
      return;
    }
    const job = ++frameJob.current;
    const base = item.frame
      ? {
          src: item.frame.base,
          width: item.frame.baseWidth,
          height: item.frame.baseHeight,
        }
      : { src: item.src, width: item.naturalWidth, height: item.naturalHeight };
    /* Frame pixels match photo pixels, so one scale fits both. */
    const scale = item.w / item.naturalWidth;
    if (caption === null) {
      updateItem(
        id,
        (current) =>
          current.kind === "photo"
            ? {
                ...current,
                src: base.src,
                naturalWidth: base.width,
                naturalHeight: base.height,
                w: base.width * scale,
                frame: undefined,
              }
            : current,
        remember,
      );
      return;
    }
    const framed = await renderPolaroid(base, caption, families);
    if (job !== frameJob.current) {
      return;
    }
    updateItem(
      id,
      (current) =>
        current.kind === "photo"
          ? {
              ...current,
              src: framed.src,
              naturalWidth: framed.width,
              naturalHeight: framed.height,
              w: framed.width * scale,
              frame: {
                caption,
                base: base.src,
                baseWidth: base.width,
                baseHeight: base.height,
              },
            }
          : current,
      remember,
    );
  }

  function addSticker(id: string, color: string) {
    const sticker = STICKERS.find((s) => s.id === id);
    if (!sticker) {
      return;
    }
    const longest =
      Math.min(format.width, format.height) *
      (sticker.width > 150 ? 0.3 : 0.15);
    addItem({
      kind: "sticker",
      sticker: { id, color },
      src: stickerSrc(sticker, color),
      naturalWidth: sticker.width,
      naturalHeight: sticker.height,
      w: (longest * sticker.width) / Math.max(sticker.width, sticker.height),
      shadow:
        !id.startsWith("tape") &&
        id !== "underline" &&
        id !== "circle-mark" &&
        id !== "arrow",
    });
  }

  function addText(spec: TextSpec) {
    if (!families || !spec.text.trim()) {
      return;
    }
    const rendered = renderText(spec, families);
    const w = Math.min(
      format.width * 0.6,
      rendered.width * (format.width / 2400),
    );
    addItem({
      kind: "text",
      text: spec,
      src: rendered.src,
      naturalWidth: rendered.width,
      naturalHeight: rendered.height,
      w,
      shadow: spec.style !== "plain",
    });
  }

  /* Re-draws a text item after an edit, keeping its letter size. */
  function editText(id: string, spec: TextSpec) {
    if (!families) {
      return;
    }
    const rendered = renderText(spec, families);
    updateItem(id, (item) => {
      if (item.kind !== "text") {
        return item;
      }
      const perPixel = item.w / item.naturalWidth;
      return {
        ...item,
        text: spec,
        src: rendered.src,
        naturalWidth: rendered.width,
        naturalHeight: rendered.height,
        w: rendered.width * perPixel,
        shadow: spec.style !== "plain",
      };
    });
  }

  function recolorSticker(id: string, color: string) {
    updateItem(
      id,
      (item) => {
        if (item.kind !== "sticker") {
          return item;
        }
        const def = STICKERS.find((s) => s.id === item.sticker.id);
        return def
          ? {
              ...item,
              sticker: { ...item.sticker, color },
              src: stickerSrc(def, color),
            }
          : item;
      },
      true,
    );
  }

  async function openImageFiles(files: File[]) {
    const images: HTMLImageElement[] = [];
    for (const file of files.filter((f) => f.type.startsWith("image/"))) {
      try {
        images.push(await loadImage(URL.createObjectURL(file)));
      } catch {
        setNotice(
          `${file.name || "That file"} couldn't be opened. Try a JPG or PNG.`,
        );
      }
    }
    if (images.length) {
      setCutQueue((queue) => [...queue, ...images]);
    }
  }

  async function pasteFromClipboard() {
    try {
      const items = await navigator.clipboard.read();
      const files: File[] = [];
      for (const item of items) {
        const type = item.types.find((t) => t.startsWith("image/"));
        if (type) {
          const blob = await item.getType(type);
          files.push(new File([blob], "pasted", { type }));
        }
      }
      if (files.length) {
        await openImageFiles(files);
      } else {
        setNotice("There's no picture on your clipboard. Copy an image first.");
      }
    } catch {
      setNotice(
        "Your browser blocked the paste button. Press Ctrl+V (or Cmd+V) instead.",
      );
    }
  }

  async function pickPhoto(photo: PhotoResult) {
    setPickingId(photo.id);
    try {
      const image = await loadImage(photo.full, true);
      setCutQueue((queue) => [...queue, image]);
    } catch {
      setNotice("That photo wouldn't load. Pick another one.");
    } finally {
      setPickingId(null);
    }
  }

  /* Ctrl+V anywhere on the page adds a copied picture. */
  useEffect(() => {
    function onPaste(event: ClipboardEvent) {
      if (isTyping(event.target)) {
        return;
      }
      const files = Array.from(event.clipboardData?.files ?? []).filter((f) =>
        f.type.startsWith("image/"),
      );
      if (files.length) {
        event.preventDefault();
        void openImageFiles(files);
      }
    }
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  });

  const selectedItem = board.items.find((item) => item.id === selected) ?? null;

  function removeSelected() {
    if (!selected) {
      return;
    }
    change((prev) => ({
      ...prev,
      items: prev.items.filter((i) => i.id !== selected),
    }));
    setSelected(null);
  }

  function duplicateSelected() {
    if (!selectedItem) {
      return;
    }
    const copy = {
      ...selectedItem,
      id: newId(),
      x: selectedItem.x + 40,
      y: selectedItem.y + 40,
    };
    change((prev) => ({ ...prev, items: [...prev.items, copy] }));
    setSelected(copy.id);
  }

  function restack(direction: "front" | "back") {
    if (!selected) {
      return;
    }
    change((prev) => {
      const item = prev.items.find((i) => i.id === selected);
      if (!item) {
        return prev;
      }
      const rest = prev.items.filter((i) => i.id !== selected);
      return {
        ...prev,
        items: direction === "front" ? [...rest, item] : [item, ...rest],
      };
    });
  }

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (isTyping(event.target) || cutQueue.length) {
        return;
      }
      const mod = event.metaKey || event.ctrlKey;
      if (mod && event.key.toLowerCase() === "z") {
        event.preventDefault();
        if (event.shiftKey) {
          redo();
        } else {
          undo();
        }
      } else if (mod && event.key.toLowerCase() === "y") {
        event.preventDefault();
        redo();
      } else if (mod && event.key.toLowerCase() === "d" && selected) {
        event.preventDefault();
        duplicateSelected();
      } else if (
        (event.key === "Delete" || event.key === "Backspace") &&
        selected
      ) {
        event.preventDefault();
        removeSelected();
      } else if (event.key === "Escape") {
        setSelected(null);
      } else if (selected && event.key.startsWith("Arrow")) {
        event.preventDefault();
        const step = event.shiftKey ? 40 : 8;
        const dx =
          event.key === "ArrowLeft"
            ? -step
            : event.key === "ArrowRight"
              ? step
              : 0;
        const dy =
          event.key === "ArrowUp"
            ? -step
            : event.key === "ArrowDown"
              ? step
              : 0;
        updateItem(
          selected,
          (item) => ({ ...item, x: item.x + dx, y: item.y + dy }),
          true,
        );
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function toBoard(event: React.PointerEvent | PointerEvent) {
    const rect = surface.current!.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * format.width,
      y: ((event.clientY - rect.top) / rect.height) * format.height,
    };
  }

  function startGesture(event: React.PointerEvent, next: Gesture) {
    event.preventDefault();
    event.stopPropagation();
    surface.current?.setPointerCapture(event.pointerId);
    record();
    gesture.current = next;
  }

  function onItemDown(event: React.PointerEvent, item: BoardItem) {
    setSelected(item.id);
    startGesture(event, {
      kind: "move",
      id: item.id,
      start: toBoard(event),
      x: item.x,
      y: item.y,
    });
  }

  function onResizeDown(event: React.PointerEvent, item: BoardItem) {
    const p = toBoard(event);
    startGesture(event, {
      kind: "resize",
      id: item.id,
      cx: item.x,
      cy: item.y,
      d0: Math.max(1, Math.hypot(p.x - item.x, p.y - item.y)),
      w0: item.w,
    });
  }

  function onRotateDown(event: React.PointerEvent, item: BoardItem) {
    const p = toBoard(event);
    startGesture(event, {
      kind: "rotate",
      id: item.id,
      cx: item.x,
      cy: item.y,
      a0: Math.atan2(p.y - item.y, p.x - item.x),
      r0: item.rotation,
    });
  }

  function onSurfaceMove(event: React.PointerEvent) {
    const g = gesture.current;
    if (!g) {
      return;
    }
    const p = toBoard(event);
    if (g.kind === "move") {
      updateItem(g.id, (item) => ({
        ...item,
        x: Math.min(format.width, Math.max(0, g.x + p.x - g.start.x)),
        y: Math.min(format.height, Math.max(0, g.y + p.y - g.start.y)),
      }));
    } else if (g.kind === "resize") {
      const d = Math.hypot(p.x - g.cx, p.y - g.cy);
      const w = Math.max(40, Math.min(format.width * 2, (g.w0 * d) / g.d0));
      updateItem(g.id, (item) => ({ ...item, w }));
    } else {
      const angle = Math.atan2(p.y - g.cy, p.x - g.cx);
      let rotation = g.r0 + ((angle - g.a0) * 180) / Math.PI;
      rotation = ((rotation + 540) % 360) - 180;
      if (Math.abs(rotation) < 3) {
        rotation = 0;
      }
      updateItem(g.id, (item) => ({
        ...item,
        rotation: Math.round(rotation * 10) / 10,
      }));
    }
  }

  function onSurfaceUp() {
    gesture.current = null;
  }

  function changeFormat(next: BoardFormat) {
    if (next !== board.format) {
      change((prev) => switchFormat(prev, next));
    }
  }

  async function onDownload() {
    setWorking("download");
    setSelected(null);
    try {
      const canvas = await renderBoard(board, {
        tag: true,
        families: families ?? undefined,
      });
      download(await canvasBlob(canvas), "my-2027-vision-board.png");
    } catch {
      setNotice("Something went wrong saving the image. Try again.");
    } finally {
      setWorking("");
    }
  }

  async function onPrint() {
    if (!board.items.length) {
      setNotice("Add some photos, words or stickers first.");
      return;
    }
    setWorking("print");
    setSelected(null);
    try {
      download(await buildCutoutPdf(board), "vision-board-cutouts.pdf");
      setNotice(
        "Saved vision-board-cutouts.pdf. Print it at 100% (actual size), then cut along the gray lines.",
      );
    } catch {
      setNotice("Something went wrong making the cutouts. Try again.");
    } finally {
      setWorking("");
    }
  }

  function onShare() {
    if (!families) {
      return;
    }
    setSelected(null);
    setSharing(true);
  }

  function newBoard() {
    const id = newId();
    past.current = [];
    future.current = [];
    syncHistory();
    setBoardId(id);
    setCurrentBoardId(id);
    setBoardName("My 2027 board");
    setBoard(emptyBoard());
    setSelected(null);
    setTab("photos");
  }

  function openBoard(id: string) {
    void getBoard(id).then((saved) => {
      if (!saved) {
        return;
      }
      past.current = [];
      future.current = [];
      syncHistory();
      setBoardId(saved.id);
      setCurrentBoardId(saved.id);
      setBoardName(saved.name);
      setBoard(saved.state);
      setSelected(null);
    });
  }

  useEffect(() => {
    if (!notice) {
      return;
    }
    const id = window.setTimeout(() => setNotice(""), 6500);
    return () => window.clearTimeout(id);
  }, [notice]);

  const handle = scale ? 30 / scale : 30;
  const line = scale ? 2 / scale : 2;

  const panel = useMemo(() => {
    switch (tab) {
      case "photos":
        return (
          <PhotosPanel
            onFiles={(files) => void openImageFiles(files)}
            onPasteClick={() => void pasteFromClipboard()}
            onPick={(photo) => void pickPhoto(photo)}
            pickingId={pickingId}
          />
        );
      case "words":
        return (
          <WordsPanel
            key={selectedItem?.kind === "text" ? selectedItem.id : "new"}
            families={families}
            selected={selectedItem?.kind === "text" ? selectedItem : null}
            onAdd={addText}
            onEdit={editText}
            onCommit={record}
          />
        );
      case "stickers":
        return (
          <StickersPanel
            selected={selectedItem?.kind === "sticker" ? selectedItem : null}
            onAdd={addSticker}
            onRecolor={recolorSticker}
          />
        );
      case "background":
        return (
          <BackgroundPanel
            format={board.format}
            background={board.background}
            onFormat={changeFormat}
            onBackground={(id) =>
              change((prev) => ({ ...prev, background: id }))
            }
          />
        );
      case "boards":
        return (
          <BoardsPanel
            currentId={boardId}
            name={boardName}
            refresh={savedTick}
            onRename={setBoardName}
            onOpen={openBoard}
            onNew={newBoard}
            onDeletedCurrent={newBoard}
          />
        );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    tab,
    pickingId,
    families,
    selectedItem,
    board.format,
    board.background,
    boardId,
    boardName,
    savedTick,
  ]);

  const toolButton =
    "text-primary hover:bg-muted flex items-center gap-1.5 rounded-md px-2.5 py-2 text-sm font-semibold transition disabled:opacity-40 disabled:hover:bg-transparent";

  return (
    <div className="mx-auto grid max-w-[1500px] grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-6">
      <aside className="order-2 lg:order-1">
        <div
          role="tablist"
          aria-label="Add to your board"
          className="sticky top-0 z-10 grid grid-cols-5 gap-1 rounded-lg border bg-white p-1 shadow-sm"
        >
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              onClick={() => setTab(id)}
              className={cn(
                "flex flex-col items-center gap-0.5 rounded-md px-1 py-2 text-[0.72rem] font-semibold transition",
                tab === id
                  ? "bg-primary text-white"
                  : "text-primary hover:bg-muted",
              )}
            >
              <Icon className="size-[18px]" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
        <div className="mt-3 rounded-lg border bg-white p-4 lg:max-h-[calc(100vh-170px)] lg:overflow-y-auto">
          {panel}
        </div>
      </aside>

      <section className="order-1 min-w-0 lg:order-2" aria-label="Your board">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={undo}
              disabled={!history.undo}
              className={toolButton}
              aria-label="Undo"
              title="Undo"
            >
              <Undo2 className="size-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={!history.redo}
              className={toolButton}
              aria-label="Redo"
              title="Redo"
            >
              <Redo2 className="size-4" aria-hidden="true" />
            </button>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => void onPrint()}
              disabled={Boolean(working)}
              title="Print every piece on letter paper to cut out and make the board for real"
              className="border-primary text-primary hover:bg-muted flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold whitespace-nowrap transition disabled:opacity-60"
            >
              <Printer className="size-4" aria-hidden="true" />
              {working === "print" ? (
                "Making..."
              ) : (
                <>
                  <span className="sm:hidden">Print</span>
                  <span className="hidden sm:inline">Print cutouts</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => void onDownload()}
              disabled={Boolean(working)}
              className="border-primary text-primary hover:bg-muted flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold whitespace-nowrap transition disabled:opacity-60"
            >
              <Download className="size-4" aria-hidden="true" />
              {working === "download" ? (
                "Saving..."
              ) : (
                <>
                  <span className="sm:hidden">Save</span>
                  <span className="hidden sm:inline">Download</span>
                </>
              )}
            </button>
            {galleryEnabled() ? (
              <button
                type="button"
                onClick={() => {
                  setSelected(null);
                  setSubmitting(true);
                }}
                disabled={Boolean(working) || !families}
                title="Send your board to Featured boards on rileymusil.com"
                className="border-primary text-primary hover:bg-muted flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold whitespace-nowrap transition disabled:opacity-60"
              >
                <Send className="size-4" aria-hidden="true" />
                <span className="sm:hidden">Submit</span>
                <span className="hidden sm:inline">Submit to gallery</span>
              </button>
            ) : null}
            <button
              type="button"
              onClick={onShare}
              disabled={Boolean(working) || !families}
              className="bg-primary flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold whitespace-nowrap text-white transition hover:opacity-90 disabled:opacity-60"
            >
              <Share2 className="size-4" aria-hidden="true" />
              <span className="sm:hidden">Story</span>
              <span className="hidden sm:inline">Share to Story</span>
            </button>
          </div>
        </div>

        <div
          className={cn(
            "mb-2 flex min-h-11 flex-wrap items-center gap-1 rounded-lg border bg-white px-1.5 py-1",
            !selectedItem && "text-muted-foreground px-3 text-[0.82rem]",
          )}
        >
          {selectedItem ? (
            <>
              <button
                type="button"
                onClick={() => restack("front")}
                className={toolButton}
                title="Bring to front"
              >
                <BringToFront className="size-4" aria-hidden="true" />
                <span className="hidden sm:inline">Front</span>
              </button>
              <button
                type="button"
                onClick={() => restack("back")}
                className={toolButton}
                title="Send to back"
              >
                <SendToBack className="size-4" aria-hidden="true" />
                <span className="hidden sm:inline">Back</span>
              </button>
              <button
                type="button"
                onClick={duplicateSelected}
                className={toolButton}
                title="Duplicate"
              >
                <Copy className="size-4" aria-hidden="true" />
                <span className="hidden sm:inline">Copy</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  updateItem(
                    selectedItem.id,
                    (item) => ({ ...item, flip: !item.flip }),
                    true,
                  )
                }
                className={toolButton}
                title="Flip"
              >
                <FlipHorizontal2 className="size-4" aria-hidden="true" />
                <span className="hidden sm:inline">Flip</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  updateItem(
                    selectedItem.id,
                    (item) => ({ ...item, shadow: !item.shadow }),
                    true,
                  )
                }
                className={cn(toolButton, selectedItem.shadow && "bg-muted")}
                title="Shadow"
                aria-pressed={selectedItem.shadow}
              >
                <ArrowDownToLine className="size-4" aria-hidden="true" />
                <span className="hidden sm:inline">Shadow</span>
              </button>
              {selectedItem.kind === "photo" ? (
                <button
                  type="button"
                  onClick={() =>
                    void setFrame(
                      selectedItem.id,
                      selectedItem.frame ? null : "",
                      true,
                    )
                  }
                  className={cn(toolButton, selectedItem.frame && "bg-muted")}
                  title="Polaroid frame"
                  aria-pressed={Boolean(selectedItem.frame)}
                >
                  <Frame className="size-4" aria-hidden="true" />
                  <span className="hidden sm:inline">Polaroid</span>
                </button>
              ) : null}
              {selectedItem.kind === "photo" && selectedItem.frame ? (
                <input
                  key={selectedItem.id}
                  type="text"
                  defaultValue={selectedItem.frame.caption}
                  maxLength={40}
                  placeholder="Caption"
                  aria-label="Polaroid caption"
                  onFocus={record}
                  onChange={(event) =>
                    void setFrame(selectedItem.id, event.target.value, false)
                  }
                  className="border-input focus:border-primary w-32 min-w-0 rounded-md border px-2 py-1.5 text-[16px] outline-none sm:w-40 md:text-sm"
                />
              ) : null}
              {selectedItem.kind !== "photo" ? (
                <button
                  type="button"
                  onClick={() =>
                    setTab(selectedItem.kind === "text" ? "words" : "stickers")
                  }
                  className={toolButton}
                >
                  Edit
                </button>
              ) : null}
              <button
                type="button"
                onClick={removeSelected}
                className={cn(toolButton, "ml-auto text-[#b3261e]")}
                title="Delete"
              >
                <Trash2 className="size-4" aria-hidden="true" />
                <span className="hidden sm:inline">Delete</span>
              </button>
            </>
          ) : (
            <span>
              Tap a piece to move it. Drag the corner dot to resize and the top
              dot to turn it.
            </span>
          )}
        </div>

        <div ref={wrap} className="flex w-full justify-center">
          <div
            ref={surface}
            className="relative touch-none overflow-hidden rounded-md shadow-[0_10px_40px_rgba(15,27,45,0.25)] select-none"
            style={{
              width: format.width * scale,
              height: format.height * scale,
              backgroundImage: backgroundUrl
                ? `url(${backgroundUrl})`
                : undefined,
              backgroundSize: "cover",
              backgroundColor: "#0b1426",
            }}
            onPointerDown={() => setSelected(null)}
            onPointerMove={onSurfaceMove}
            onPointerUp={onSurfaceUp}
            onPointerCancel={onSurfaceUp}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => {
              event.preventDefault();
              void openImageFiles(Array.from(event.dataTransfer.files));
            }}
          >
            <div
              className="absolute top-0 left-0 origin-top-left"
              style={{
                width: format.width,
                height: format.height,
                transform: `scale(${scale})`,
              }}
            >
              {board.items.map((item) => {
                const h = itemHeight(item);
                return (
                  <div
                    key={item.id}
                    className="absolute cursor-grab active:cursor-grabbing"
                    style={{
                      left: item.x - item.w / 2,
                      top: item.y - h / 2,
                      width: item.w,
                      height: h,
                      transform: `rotate(${item.rotation}deg) scaleX(${item.flip ? -1 : 1})`,
                      filter: item.shadow
                        ? "drop-shadow(0 7px 9px rgba(0,0,0,0.32))"
                        : undefined,
                    }}
                    onPointerDown={(event) => onItemDown(event, item)}
                  >
                    <img
                      src={item.src}
                      alt=""
                      draggable={false}
                      className="pointer-events-none size-full"
                    />
                  </div>
                );
              })}

              {selectedItem ? (
                <div
                  className="pointer-events-none absolute"
                  style={{
                    left: selectedItem.x - selectedItem.w / 2,
                    top: selectedItem.y - itemHeight(selectedItem) / 2,
                    width: selectedItem.w,
                    height: itemHeight(selectedItem),
                    transform: `rotate(${selectedItem.rotation}deg)`,
                    outline: `${line}px dashed #ffffff`,
                    boxShadow: `0 0 0 ${line}px rgba(15,27,45,0.6)`,
                  }}
                >
                  <div
                    className="pointer-events-auto absolute left-1/2 -translate-x-1/2 cursor-grab rounded-full border-[#1c2a3a] bg-white"
                    style={{
                      width: handle,
                      height: handle,
                      top: -handle * 2,
                      borderWidth: line,
                    }}
                    onPointerDown={(event) => onRotateDown(event, selectedItem)}
                    title="Turn"
                  />
                  <div
                    className="absolute left-1/2 bg-white"
                    style={{
                      width: line,
                      height: handle,
                      top: -handle,
                      marginLeft: -line / 2,
                    }}
                  />
                  <div
                    className="pointer-events-auto absolute cursor-nwse-resize rounded-full border-[#1c2a3a] bg-white"
                    style={{
                      width: handle,
                      height: handle,
                      right: -handle / 2,
                      bottom: -handle / 2,
                      borderWidth: line,
                    }}
                    onPointerDown={(event) => onResizeDown(event, selectedItem)}
                    title="Resize"
                  />
                </div>
              ) : null}
            </div>

            {ready && !board.items.length ? (
              <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-6">
                <p className="max-w-[420px] rounded-lg bg-white/90 px-5 py-4 text-center text-[0.95rem] text-[#1c2a3a] shadow">
                  Add photos, words and stickers to start your board. Everything
                  saves on this device as you go.
                </p>
              </div>
            ) : null}
          </div>
        </div>

        <p
          className="text-muted-foreground mt-2 text-center text-[0.78rem]"
          aria-live="polite"
        >
          {savedTick ? "Saved on this device" : "\u00a0"}
        </p>
      </section>

      {notice ? (
        <div
          role="status"
          className="fixed inset-x-4 bottom-4 z-50 mx-auto max-w-md rounded-lg bg-[#1c2a3a] px-4 py-3 text-center text-sm text-white shadow-lg"
        >
          {notice}
        </div>
      ) : null}

      <Dialog
        open={cutQueue.length > 0}
        onOpenChange={(open) => {
          if (!open) {
            setCutQueue((queue) => queue.slice(1));
          }
        }}
      >
        <DialogContent
          overlayClassName="z-[1200]"
          className="z-[1201] max-h-[96dvh] w-[calc(100vw-1.5rem)] max-w-3xl grid-cols-[minmax(0,1fr)] overflow-y-auto p-4 sm:max-w-3xl sm:p-6"
        >
          <DialogTitle className="font-serif text-xl">Cut it out</DialogTitle>
          <DialogDescription>
            Pick a shape, then drag it over the part you want. Drag a corner to
            resize.
          </DialogDescription>
          {cutQueue[0] ? (
            <Cutter
              key={cutQueue[0].src}
              image={cutQueue[0]}
              onCancel={() => setCutQueue((queue) => queue.slice(1))}
              onDone={addCut}
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={sharing} onOpenChange={setSharing}>
        <DialogContent
          overlayClassName="z-[1200]"
          className="z-[1201] max-h-[96dvh] w-[calc(100vw-1.5rem)] max-w-xl grid-cols-[minmax(0,1fr)] overflow-y-auto p-4 sm:max-w-xl sm:p-6"
        >
          <DialogTitle className="font-serif text-xl">
            Share to your Story
          </DialogTitle>
          <DialogDescription>
            Pick a photo of your board or a short video of it coming together.
          </DialogDescription>
          {sharing && families ? (
            <ShareDialog
              board={board}
              families={families}
              onSave={download}
              onNotice={setNotice}
              onClose={() => setSharing(false)}
              onSubmit={
                galleryEnabled()
                  ? () => {
                      setSharing(false);
                      setSubmitting(true);
                    }
                  : undefined
              }
            />
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={submitting} onOpenChange={setSubmitting}>
        <DialogContent
          overlayClassName="z-[1200]"
          className="z-[1201] max-h-[96dvh] w-[calc(100vw-1.5rem)] max-w-lg grid-cols-[minmax(0,1fr)] overflow-y-auto p-4 sm:max-w-lg sm:p-6"
        >
          <DialogTitle className="font-serif text-xl">
            Send your board to Featured boards
          </DialogTitle>
          <DialogDescription>
            Riley picks a few boards to show on this page.
          </DialogDescription>
          {submitting && families ? (
            <SubmitBoard
              board={board}
              families={families}
              onClose={() => setSubmitting(false)}
            />
          ) : null}
        </DialogContent>
      </Dialog>
    </div>
  );
}
