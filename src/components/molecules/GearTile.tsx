import Image from "next/image";
import Link from "next/link";
import { GearIcon } from "@/components/atoms/GearIcon";
import type { AboutImage } from "@/lib/sanity/types";

interface GearTileProps {
  cover: AboutImage | null;
}

/* One gallery-style cover tile on the About page that opens /about/gear/. */
export function GearTile({ cover }: GearTileProps) {
  return (
    <Link
      href="/about/gear/"
      className="group focus-visible:ring-ring relative block aspect-[4/5] w-full max-w-[300px] overflow-hidden rounded-[10px] bg-[#e8ecef] shadow-[0_4px_16px_rgba(0,0,0,0.08)] transition hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(0,0,0,0.2)] focus-visible:ring-2"
    >
      {cover ? (
        <Image
          src={cover.url}
          alt={cover.alt}
          fill
          className="object-cover transition duration-500 group-hover:scale-105"
          sizes="300px"
          unoptimized={!cover.url.startsWith("https://cdn.sanity.io/")}
          placeholder={cover.lqip ? "blur" : "empty"}
          blurDataURL={cover.lqip}
        />
      ) : (
        <div className="bg-brand-mid flex h-full items-center justify-center pb-14">
          <GearIcon category="Cameras" className="size-16 text-white/60" />
        </div>
      )}
      <div className="from-brand-dark/95 via-brand-dark/60 absolute inset-x-0 bottom-0 bg-linear-to-t to-transparent px-[1.1rem] pt-8 pb-[0.9rem] text-white">
        <h3 className="font-serif text-[1.15rem] leading-snug font-bold">
          Gear collection
        </h3>
      </div>
    </Link>
  );
}
