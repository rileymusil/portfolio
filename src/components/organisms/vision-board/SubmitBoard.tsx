"use client";

import { Send } from "lucide-react";
import { useEffect, useState } from "react";
import { submitBoard, type SubmitResult } from "@/lib/vision-board/gallery";
import { renderBoard } from "@/lib/vision-board/render";
import type { FontFamilies } from "@/lib/vision-board/text";
import type { BoardState } from "@/lib/vision-board/types";

interface SubmitBoardProps {
  board: BoardState;
  families: FontFamilies;
  onClose: () => void;
}

const MESSAGES: Record<Exclude<SubmitResult, "ok">, string> = {
  busy: "Lots of boards are coming in right now. Try again in a little while.",
  size: "That board is too big to send. Try removing a few photos.",
  error: "Couldn't send your board. Check your connection and try again.",
};

/* Sends a JPEG of the board for Riley to look at. Nothing shows on the
   site until Riley approves it. */
export function SubmitBoard({ board, families, onClose }: SubmitBoardProps) {
  const [image, setImage] = useState("");
  const [name, setName] = useState("");
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    let live = true;
    void renderBoard(board, { families, scale: 0.75 }).then((canvas) => {
      if (live) setImage(canvas.toDataURL("image/jpeg", 0.85));
    });
    return () => {
      live = false;
    };
  }, [board, families]);

  async function send(event: React.FormEvent) {
    event.preventDefault();
    if (!consent || !image) return;
    setStatus("sending");
    setError("");
    try {
      const result = await submitBoard({ image, name, consent, website });
      if (result === "ok") {
        setStatus("sent");
        return;
      }
      setError(MESSAGES[result]);
    } catch {
      setError(MESSAGES.error);
    }
    setStatus("idle");
  }

  if (status === "sent") {
    return (
      <div className="flex flex-col gap-4">
        <p>
          Thanks for sending your board. Riley looks at every one, and if
          it&apos;s picked it&apos;ll show up in Featured boards on this page.
        </p>
        <button
          type="button"
          onClick={onClose}
          className="bg-primary self-end rounded-full px-6 py-2.5 font-semibold text-white"
        >
          Done
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={send} className="flex min-w-0 flex-col gap-4">
      <div className="flex justify-center rounded-md bg-[#f5f1e8] p-2">
        {image ? (
          <img
            src={image}
            alt="Your board"
            className="max-h-64 max-w-full rounded shadow"
          />
        ) : (
          <p className="text-muted-foreground py-16 text-sm">
            Getting your board ready...
          </p>
        )}
      </div>
      <label className="flex flex-col gap-1 text-sm font-semibold">
        First name (optional)
        <input
          type="text"
          value={name}
          maxLength={40}
          onChange={(event) => setName(event.target.value)}
          autoComplete="given-name"
          className="border-input focus:border-primary rounded-md border px-3 py-2 text-[16px] font-normal outline-none md:text-sm"
        />
      </label>
      {/* Hidden from people; bots fill it in. */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={website}
        onChange={(event) => setWebsite(event.target.value)}
        aria-hidden="true"
        className="absolute -left-[9999px] h-0 w-0 opacity-0"
      />
      <label className="flex items-start gap-2 text-sm">
        <input
          type="checkbox"
          checked={consent}
          onChange={(event) => setConsent(event.target.checked)}
          className="accent-primary mt-0.5 size-4 shrink-0"
        />
        <span>
          It&apos;s OK to show this board on rileymusil.com. Everyone in my
          photos is OK with it being shared.
        </span>
      </label>
      <p className="text-muted-foreground text-xs">
        Your board is sent to Riley, who looks at every one before anything
        shows up. Only boards Riley picks are shown.
      </p>
      {error ? <p className="text-sm text-red-700">{error}</p> : null}
      <div className="flex flex-wrap justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="text-primary hover:bg-muted rounded-full px-5 py-2.5 font-semibold"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={!consent || !image || status === "sending"}
          className="bg-primary flex items-center gap-2 rounded-full px-6 py-2.5 font-semibold text-white transition hover:opacity-90 disabled:opacity-50"
        >
          <Send className="size-4" aria-hidden="true" />
          {status === "sending" ? "Sending..." : "Send my board"}
        </button>
      </div>
    </form>
  );
}
