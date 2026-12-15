"use client";

import { useEffect } from "react";
import { projectFallback, withBasePath } from "@/lib/project-links";

/* On the 404 page: a link to a project published after the last build has no
   page yet, so send the visitor to its category, which opens it. */
export function ProjectRedirect() {
  useEffect(() => {
    const target = projectFallback(window.location.pathname);
    if (target && target.slug !== "none") {
      window.location.replace(
        `${withBasePath(target.categoryPath)}?p=${encodeURIComponent(target.slug)}`,
      );
    }
  }, []);
  return null;
}
