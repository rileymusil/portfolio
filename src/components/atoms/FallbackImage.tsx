"use client";

import Image, { type ImageProps } from "next/image";
import { useState } from "react";

/* YouTube only has a maxresdefault thumbnail for videos uploaded in HD, so a
   failed one drops to hqdefault, which every video has. */
function fallbackFor(src: string): string | null {
  return src.includes("/maxresdefault.jpg")
    ? src.replace("/maxresdefault.jpg", "/hqdefault.jpg")
    : null;
}

export function FallbackImage({ src, ...props }: ImageProps & { src: string }) {
  const [current, setCurrent] = useState(src);
  return (
    <Image
      {...props}
      src={current}
      onError={() => {
        const next = fallbackFor(current);
        if (next) {
          setCurrent(next);
        }
      }}
    />
  );
}
