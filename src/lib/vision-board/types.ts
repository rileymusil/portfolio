import type { BoardFormat } from "@/lib/vision-board/config";

export type FontKey =
  | "abril"
  | "bebas"
  | "caveat"
  | "marker"
  | "typewriter"
  | "lora"
  | "poppins";

export type TextStyle = "plain" | "label" | "magazine";

export interface TextSpec {
  text: string;
  font: FontKey;
  color: string;
  style: TextStyle;
  /* Paper color behind a label. */
  paper: string;
  seed: number;
}

interface ItemBase {
  id: string;
  /* The image drawn for this item: a cut photo, a sticker or rendered text. */
  src: string;
  /* Pixel size of src, so the item keeps its shape when resized. */
  naturalWidth: number;
  naturalHeight: number;
  /* Center point and width in board pixels; height follows from the image. */
  x: number;
  y: number;
  w: number;
  rotation: number;
  flip: boolean;
  shadow: boolean;
}

export interface PolaroidFrame {
  caption: string;
  /* The cut photo without its frame, so the frame can be removed or
     recaptioned later. */
  base: string;
  baseWidth: number;
  baseHeight: number;
}

export interface PhotoItem extends ItemBase {
  kind: "photo";
  frame?: PolaroidFrame;
}

export interface StickerItem extends ItemBase {
  kind: "sticker";
  sticker: { id: string; color: string };
}

export interface TextItem extends ItemBase {
  kind: "text";
  text: TextSpec;
}

export type BoardItem = PhotoItem | StickerItem | TextItem;

export interface Placement {
  x: number;
  y: number;
  w: number;
  rotation: number;
}

export interface BoardState {
  format: BoardFormat;
  background: string;
  items: BoardItem[];
  /* Where each piece sat in the other board shapes, by item id, so switching
     shape and back returns everything to where it was. */
  layouts?: Partial<Record<BoardFormat, Record<string, Placement>>>;
}

export interface SavedBoard {
  id: string;
  name: string;
  updatedAt: number;
  /* Small preview for the list of saved boards. */
  thumbnail: string;
  state: BoardState;
}

export function itemHeight(item: BoardItem): number {
  return (item.w * item.naturalHeight) / Math.max(1, item.naturalWidth);
}
