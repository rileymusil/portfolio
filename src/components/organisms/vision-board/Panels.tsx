"use client";

import { Plus, Shuffle, Trash2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { withBasePath } from "@/lib/project-links";
import { cn } from "@/lib/utils";
import { BACKGROUNDS } from "@/lib/vision-board/backgrounds";
import { BOARD_FORMATS, type BoardFormat } from "@/lib/vision-board/config";
import { newSeed } from "@/lib/vision-board/random";
import {
  STICKERS,
  STICKER_COLORS,
  stickerSrc,
} from "@/lib/vision-board/stickers";
import { deleteBoard, listBoards } from "@/lib/vision-board/storage";
import {
  FONT_CHOICES,
  PAPER_COLORS,
  TEXT_COLORS,
  fontWeight,
  type FontFamilies,
} from "@/lib/vision-board/text";
import type {
  SavedBoard,
  StickerItem,
  TextItem,
  TextSpec,
  TextStyle,
} from "@/lib/vision-board/types";

function Heading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="text-primary mb-2 font-sans text-sm font-semibold tracking-normal">
      {children}
    </h3>
  );
}

function Swatches({
  colors,
  value,
  onChange,
  label,
}: {
  colors: string[];
  value: string;
  onChange: (color: string) => void;
  label: string;
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="flex flex-wrap gap-1.5"
    >
      {colors.map((color) => (
        <button
          key={color}
          type="button"
          role="radio"
          aria-checked={value === color}
          aria-label={color}
          onClick={() => onChange(color)}
          className={cn(
            "size-8 rounded-full border border-black/15 transition",
            value === color && "ring-primary ring-2 ring-offset-2",
          )}
          style={{ backgroundColor: color }}
        />
      ))}
      <label
        className="relative flex size-8 cursor-pointer items-center justify-center overflow-hidden rounded-full border border-black/15 bg-[conic-gradient(red,yellow,lime,cyan,blue,magenta,red)]"
        title="Pick any color"
      >
        <span className="sr-only">Pick any color</span>
        <input
          type="color"
          value={value.length === 7 ? value : "#000000"}
          onChange={(event) => onChange(event.target.value)}
          className="absolute inset-0 size-full cursor-pointer opacity-0"
        />
      </label>
    </div>
  );
}

const STYLES: { id: TextStyle; label: string }[] = [
  { id: "magazine", label: "Magazine letters" },
  { id: "label", label: "Label" },
  { id: "plain", label: "Plain" },
];

function defaultSpec(): TextSpec {
  return {
    text: "2027",
    font: "abril",
    color: "#1c2a3a",
    style: "magazine",
    paper: "#ffffff",
    seed: newSeed(),
  };
}

export function WordsPanel({
  families,
  selected,
  onAdd,
  onEdit,
  onCommit,
}: {
  families: FontFamilies | null;
  selected: TextItem | null;
  onAdd: (spec: TextSpec) => void;
  onEdit: (id: string, spec: TextSpec) => void;
  onCommit: () => void;
}) {
  const [spec, setSpec] = useState<TextSpec>(
    () => selected?.text ?? defaultSpec(),
  );
  const editing = useRef<string | null>(null);

  function update(patch: Partial<TextSpec>) {
    const next = { ...spec, ...patch };
    setSpec(next);
    if (selected && next.text.trim()) {
      if (editing.current !== selected.id) {
        onCommit();
        editing.current = selected.id;
      }
      onEdit(selected.id, next);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <label
          htmlFor="vb-words"
          className="text-primary mb-2 block text-sm font-semibold"
        >
          {selected ? "Edit your words" : "Your words"}
        </label>
        <textarea
          id="vb-words"
          value={spec.text}
          rows={2}
          maxLength={120}
          onChange={(event) => update({ text: event.target.value })}
          placeholder="Dream big, Travel more, Run a 5K..."
          className="border-input focus:border-primary w-full resize-none rounded-md border px-3 py-2 text-[16px] outline-none md:text-sm"
        />
      </div>

      <div>
        <Heading>Style</Heading>
        <div className="grid grid-cols-3 gap-1.5">
          {STYLES.map((style) => (
            <button
              key={style.id}
              type="button"
              aria-pressed={spec.style === style.id}
              onClick={() => update({ style: style.id })}
              className={cn(
                "rounded-md border px-2 py-2 text-[0.78rem] font-semibold transition",
                spec.style === style.id
                  ? "bg-primary border-primary text-white"
                  : "text-primary hover:bg-muted",
              )}
            >
              {style.label}
            </button>
          ))}
        </div>
      </div>

      {spec.style === "magazine" ? (
        <button
          type="button"
          onClick={() => update({ seed: newSeed() })}
          className="text-primary hover:bg-muted flex items-center justify-center gap-2 rounded-md border py-2 text-sm font-semibold"
        >
          <Shuffle className="size-4" aria-hidden="true" />
          Shuffle the letters
        </button>
      ) : (
        <>
          <div>
            <Heading>Font</Heading>
            <div className="grid grid-cols-2 gap-1.5">
              {FONT_CHOICES.map((font) => (
                <button
                  key={font.key}
                  type="button"
                  aria-pressed={spec.font === font.key}
                  onClick={() => update({ font: font.key })}
                  className={cn(
                    "truncate rounded-md border px-2 py-2 text-[1.05rem] transition",
                    spec.font === font.key
                      ? "border-primary bg-muted ring-primary ring-1"
                      : "hover:bg-muted",
                  )}
                  style={{
                    fontFamily: families?.[font.key],
                    fontWeight: fontWeight(font.key),
                  }}
                >
                  {font.label}
                </button>
              ))}
            </div>
          </div>
          <div>
            <Heading>Color</Heading>
            <Swatches
              colors={TEXT_COLORS}
              value={spec.color}
              onChange={(color) => update({ color })}
              label="Text color"
            />
          </div>
          {spec.style === "label" ? (
            <div>
              <Heading>Paper</Heading>
              <Swatches
                colors={PAPER_COLORS}
                value={spec.paper}
                onChange={(paper) => update({ paper })}
                label="Paper color"
              />
            </div>
          ) : null}
        </>
      )}

      <button
        type="button"
        disabled={!families || !spec.text.trim()}
        onClick={() =>
          onAdd({
            ...spec,
            seed: spec.style === "magazine" && selected ? newSeed() : spec.seed,
          })
        }
        className="bg-primary flex items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
      >
        <Plus className="size-4" aria-hidden="true" />
        {selected ? "Add as new words" : "Add to board"}
      </button>
    </div>
  );
}

export function StickersPanel({
  selected,
  onAdd,
  onRecolor,
}: {
  selected: StickerItem | null;
  onAdd: (id: string, color: string) => void;
  onRecolor: (id: string, color: string) => void;
}) {
  const [color, setColor] = useState<string | null>(null);

  return (
    <div className="flex flex-col gap-4">
      <div>
        <Heading>{selected ? "Change this sticker's color" : "Color"}</Heading>
        <Swatches
          colors={STICKER_COLORS}
          value={selected?.sticker.color ?? color ?? ""}
          onChange={(next) => {
            setColor(next);
            if (selected) {
              onRecolor(selected.id, next);
            }
          }}
          label="Sticker color"
        />
        {color && !selected ? (
          <button
            type="button"
            onClick={() => setColor(null)}
            className="text-muted-foreground mt-2 text-[0.78rem] underline underline-offset-2"
          >
            Use each sticker&apos;s own color
          </button>
        ) : null}
      </div>
      {(
        [
          ["New Year", STICKERS.filter((sticker) => !sticker.pack)],
          [
            "Camera gear",
            STICKERS.filter((sticker) => sticker.pack === "gear"),
          ],
        ] as const
      ).map(([title, group]) => (
        <div key={title}>
          <Heading>{title}</Heading>
          <div className="grid grid-cols-4 gap-1.5">
            {group.map((sticker) => {
              const shown = color ?? sticker.color;
              return (
                <button
                  key={sticker.id}
                  type="button"
                  onClick={() => onAdd(sticker.id, shown)}
                  title={sticker.label}
                  className="hover:bg-muted flex aspect-square items-center justify-center rounded-md border bg-[#f5f1e8] p-2 transition"
                >
                  <img
                    src={stickerSrc(sticker, shown)}
                    alt=""
                    className="max-h-full max-w-full"
                  />
                  <span className="sr-only">Add {sticker.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}

export function BackgroundPanel({
  format,
  background,
  onFormat,
  onBackground,
}: {
  format: BoardFormat;
  background: string;
  onFormat: (format: BoardFormat) => void;
  onBackground: (id: string) => void;
}) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <Heading>Shape</Heading>
        <div className="grid grid-cols-3 gap-1.5">
          {(Object.keys(BOARD_FORMATS) as BoardFormat[]).map((key) => {
            const def = BOARD_FORMATS[key];
            return (
              <button
                key={key}
                type="button"
                aria-pressed={format === key}
                onClick={() => onFormat(key)}
                className={cn(
                  "flex flex-col items-center gap-1.5 rounded-md border px-2 py-2 text-[0.78rem] font-semibold transition",
                  format === key
                    ? "bg-primary border-primary text-white"
                    : "text-primary hover:bg-muted",
                )}
              >
                <span
                  className={cn(
                    "block rounded-[2px] border-2",
                    format === key ? "border-white" : "border-primary",
                  )}
                  style={{
                    width: (def.width / def.height) * 22,
                    height: 22,
                    maxWidth: 36,
                  }}
                  aria-hidden="true"
                />
                {def.label}
              </button>
            );
          })}
        </div>
      </div>
      <div>
        <Heading>Background</Heading>
        <div className="grid grid-cols-3 gap-2">
          {BACKGROUNDS.map((bg) => (
            <button
              key={bg.id}
              type="button"
              aria-pressed={background === bg.id}
              onClick={() => onBackground(bg.id)}
              className="group flex flex-col gap-1 text-left"
            >
              <span
                className={cn(
                  "block aspect-[4/3] w-full rounded-md border border-black/10 bg-cover bg-center transition group-hover:opacity-90",
                  background === bg.id && "ring-primary ring-2 ring-offset-2",
                )}
                style={{
                  background: bg.image
                    ? `center / cover url(${withBasePath(bg.swatch)})`
                    : bg.swatch,
                }}
              />
              <span className="text-primary truncate text-[0.74rem]">
                {bg.label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export function BoardsPanel({
  currentId,
  name,
  refresh,
  onRename,
  onOpen,
  onNew,
  onDeletedCurrent,
}: {
  currentId: string;
  name: string;
  refresh: number;
  onRename: (name: string) => void;
  onOpen: (id: string) => void;
  onNew: () => void;
  onDeletedCurrent: () => void;
}) {
  const [boards, setBoards] = useState<SavedBoard[]>([]);
  const [confirm, setConfirm] = useState<string | null>(null);

  useEffect(() => {
    listBoards()
      .then(setBoards)
      .catch(() => setBoards([]));
  }, [refresh, currentId]);

  async function remove(id: string) {
    await deleteBoard(id);
    setConfirm(null);
    setBoards((list) => list.filter((b) => b.id !== id));
    if (id === currentId) {
      onDeletedCurrent();
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div>
        <label
          htmlFor="vb-name"
          className="text-primary mb-2 block text-sm font-semibold"
        >
          Board name
        </label>
        <input
          id="vb-name"
          value={name}
          maxLength={60}
          onChange={(event) => onRename(event.target.value)}
          className="border-input focus:border-primary w-full rounded-md border px-3 py-2 text-[16px] outline-none md:text-sm"
        />
      </div>
      <button
        type="button"
        onClick={onNew}
        className="bg-primary flex items-center justify-center gap-2 rounded-full py-2.5 text-sm font-semibold text-white transition hover:opacity-90"
      >
        <Plus className="size-4" aria-hidden="true" />
        Start a new board
      </button>
      <div>
        <Heading>Saved on this device</Heading>
        {boards.length ? (
          <ul className="flex flex-col gap-2">
            {boards.map((board) => (
              <li
                key={board.id}
                className={cn(
                  "flex items-center gap-3 rounded-md border p-2",
                  board.id === currentId && "border-primary bg-muted",
                )}
              >
                <button
                  type="button"
                  onClick={() => onOpen(board.id)}
                  className="flex min-w-0 flex-1 items-center gap-3 text-left"
                >
                  <img
                    src={board.thumbnail}
                    alt=""
                    className="h-12 w-16 shrink-0 rounded object-cover"
                  />
                  <span className="min-w-0">
                    <span className="text-primary block truncate text-sm font-semibold">
                      {board.name}
                    </span>
                    <span className="text-muted-foreground block text-[0.74rem]">
                      {board.id === currentId
                        ? "Open now"
                        : new Date(board.updatedAt).toLocaleDateString(
                            undefined,
                            {
                              month: "short",
                              day: "numeric",
                            },
                          )}
                    </span>
                  </span>
                </button>
                {confirm === board.id ? (
                  <button
                    type="button"
                    onClick={() => void remove(board.id)}
                    className="rounded-md bg-[#b3261e] px-2.5 py-1.5 text-[0.74rem] font-semibold text-white"
                  >
                    Delete
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirm(board.id)}
                    aria-label={`Delete ${board.name}`}
                    className="text-muted-foreground p-1.5 hover:text-[#b3261e]"
                  >
                    <Trash2 className="size-4" aria-hidden="true" />
                  </button>
                )}
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-muted-foreground text-sm">
            Your boards will show up here.
          </p>
        )}
      </div>
      <p className="text-muted-foreground text-[0.78rem] leading-snug">
        Boards are saved in this browser only. Download yours to keep a copy
        anywhere.
      </p>
    </div>
  );
}
