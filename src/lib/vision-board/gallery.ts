/* Featured boards. Submissions go to a Google Apps Script web app on
   Riley's account (scripts/vision-board-gallery.gs), which saves them to a
   private Drive folder. Only boards Riley moves into "Approved" are listed.
   With no URL set, the gallery and the submit option stay hidden. */
export const GALLERY_URL = (
  process.env.NEXT_PUBLIC_VISION_GALLERY_URL ||
  "https://script.google.com/macros/s/AKfycbwyw9L7O7Gh85k9a8QDHw0AaQY-KZ2cIHx-2se_qhiNamf58YS53mofgBYoLBjMH3oM/exec"
).trim();

export const SUBMIT_EVENT = "vision-board:submit";

export interface GalleryBoard {
  id: string;
  name: string;
  src: string;
  full: string;
}

interface ListResponse {
  ok: boolean;
  boards?: { id: string; name?: string }[];
}

export function galleryEnabled(): boolean {
  return GALLERY_URL.startsWith("https://");
}

export function driveImage(id: string, width: number): string {
  return `https://lh3.googleusercontent.com/d/${encodeURIComponent(id)}=w${width}`;
}

export function mapGallery(data: ListResponse): GalleryBoard[] {
  if (!data?.ok || !Array.isArray(data.boards)) {
    return [];
  }
  return data.boards
    .filter(
      (board) => typeof board.id === "string" && /^[\w-]+$/.test(board.id),
    )
    .map((board) => ({
      id: board.id,
      name: typeof board.name === "string" ? board.name.slice(0, 40) : "",
      src: driveImage(board.id, 700),
      full: driveImage(board.id, 1800),
    }));
}

export async function loadGallery(): Promise<GalleryBoard[]> {
  if (!galleryEnabled()) {
    return [];
  }
  const response = await fetch(GALLERY_URL);
  if (!response.ok) {
    throw new Error(`Gallery ${response.status}`);
  }
  return mapGallery((await response.json()) as ListResponse);
}

export type SubmitResult = "ok" | "busy" | "size" | "error";

/* text/plain keeps this a simple request, which Apps Script accepts from
   another site without a preflight. */
export async function submitBoard(payload: {
  image: string;
  name: string;
  consent: boolean;
  website: string;
}): Promise<SubmitResult> {
  const response = await fetch(GALLERY_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=utf-8" },
    body: JSON.stringify(payload),
  });
  const data = (await response.json().catch(() => null)) as {
    ok?: boolean;
    error?: string;
  } | null;
  if (data?.ok) return "ok";
  if (data?.error === "busy") return "busy";
  if (data?.error === "size") return "size";
  return "error";
}
