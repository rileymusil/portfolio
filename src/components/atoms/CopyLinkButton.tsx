"use client";

import { Check, Link as LinkIcon } from "lucide-react";
import { useState } from "react";
import { withBasePath } from "@/lib/project-links";
import { cn } from "@/lib/utils";

interface CopyLinkButtonProps {
  /** Site path of the page to link to, e.g. /video/commercial/my-project/. */
  path: string;
  className?: string;
}

export function CopyLinkButton({ path, className }: CopyLinkButtonProps) {
  const [copied, setCopied] = useState(false);

  async function copy(): Promise<void> {
    const url = `${window.location.origin}${withBasePath(path)}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy this link:", url);
    }
  }

  return (
    <button
      type="button"
      onClick={() => void copy()}
      className={cn(
        "inline-flex items-center gap-1.5 text-xs tracking-wide underline-offset-4 hover:underline",
        className,
      )}
    >
      {copied ? (
        <Check className="size-3.5" aria-hidden="true" />
      ) : (
        <LinkIcon className="size-3.5" aria-hidden="true" />
      )}
      {copied ? "Link copied" : "Copy link"}
    </button>
  );
}
