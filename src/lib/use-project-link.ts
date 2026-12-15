"use client";

import { useEffect, useRef } from "react";
import { withBasePath } from "@/lib/project-links";

/* Keeps the address bar in step with the project open in a pop-up: opening
   one shows its own link (so it can be copied or shared), closing goes back to
   the list. Arriving with ?p=<slug> opens that project, which is how a link to
   a project published since the last build still works. */
export function useProjectLink<T extends { slug: string }>(
  items: T[],
  openIndex: number | null,
  setOpenIndex: (index: number | null) => void,
  listPath: string,
  itemPath: (item: T) => string,
): void {
  const opened = useRef(false);

  useEffect(() => {
    if (opened.current || !items.length) {
      return;
    }
    opened.current = true;
    const wanted = new URLSearchParams(window.location.search).get("p");
    if (!wanted) {
      return;
    }
    const index = items.findIndex((item) => item.slug === wanted);
    if (index >= 0) {
      setOpenIndex(index);
    }
  }, [items, setOpenIndex]);

  useEffect(() => {
    if (!opened.current) {
      return;
    }
    const item = openIndex !== null ? items[openIndex] : undefined;
    const next = withBasePath(item ? itemPath(item) : listPath);
    if (window.location.pathname + window.location.search !== next) {
      window.history.replaceState(window.history.state, "", next);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openIndex, items]);
}
