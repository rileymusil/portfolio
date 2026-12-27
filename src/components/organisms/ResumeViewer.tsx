"use client";

import { useEffect, useRef, useState } from "react";

interface ResumeViewerProps {
  /** URL of the resume PDF, base path included. */
  src: string;
  title: string;
}

/* Draws the resume PDF onto canvases with pdf.js, so it reads in the page on
   every browser, phones included, instead of only offering a download. */
export function ResumeViewer({ src, title }: ResumeViewerProps) {
  const holder = useRef<HTMLDivElement>(null);
  const [state, setState] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    let cancelled = false;
    const target = holder.current;
    if (!target) {
      return;
    }

    async function render(el: HTMLDivElement) {
      const pdfjs = await import("pdfjs-dist");
      pdfjs.GlobalWorkerOptions.workerSrc = new URL(
        "pdfjs-dist/build/pdf.worker.min.mjs",
        import.meta.url,
      ).toString();
      const doc = await pdfjs.getDocument({ url: src }).promise;
      const canvases: HTMLCanvasElement[] = [];
      for (let n = 1; n <= doc.numPages; n += 1) {
        const page = await doc.getPage(n);
        /* Render at the screen's pixel density, and at least twice the page's
           point size, so text stays sharp when zoomed on a phone. */
        const scale = Math.max(2, window.devicePixelRatio || 1) * 1.5;
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement("canvas");
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        canvas.className = "block h-auto w-full bg-white";
        canvas.setAttribute("role", "img");
        canvas.setAttribute("aria-label", `${title}, page ${n}`);
        await page.render({ canvas, viewport }).promise;
        canvases.push(canvas);
      }
      if (cancelled) {
        return;
      }
      el.replaceChildren(
        ...canvases.map((canvas) => {
          const frame = document.createElement("div");
          frame.className =
            "overflow-hidden rounded-[4px] shadow-[0_10px_40px_rgba(0,0,0,0.12)]";
          frame.append(canvas);
          return frame;
        }),
      );
      setState("ready");
    }

    render(target).catch(() => {
      if (!cancelled) {
        setState("error");
      }
    });
    return () => {
      cancelled = true;
    };
  }, [src, title]);

  return (
    <div className="mx-auto w-full max-w-[850px]">
      {state === "loading" ? (
        <p className="py-16 text-center text-[#6b6b6b]">Loading resume...</p>
      ) : null}
      {state === "error" ? (
        <p className="py-16 text-center text-[#6b6b6b]">
          The resume could not be shown here.{" "}
          <a href={src} className="text-primary underline">
            Open the PDF
          </a>
          .
        </p>
      ) : null}
      <div ref={holder} className="flex flex-col gap-8" />
    </div>
  );
}
