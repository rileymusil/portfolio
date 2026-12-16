import Image from "next/image";
import { GearIcon } from "@/components/atoms/GearIcon";
import type { GearItem } from "@/lib/sanity/types";

interface GearCardProps {
  item: GearItem;
  onOpen: () => void;
}

/* Same tile as a photo gallery cover (SessionCard), one per piece of gear. */
export function GearCard({ item, onOpen }: GearCardProps) {
  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`Open ${item.name}`}
      className="group focus-visible:ring-ring relative aspect-[4/5] cursor-pointer overflow-hidden rounded-[10px] bg-[#e8ecef] text-left shadow-[0_4px_16px_rgba(0,0,0,0.08)] transition hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(0,0,0,0.2)] focus-visible:ring-2"
    >
      {item.photo ? (
        <Image
          src={item.photo.thumbUrl}
          alt={item.photo.alt}
          fill
          decoding="async"
          className="object-cover transition duration-500 group-hover:scale-105"
          sizes="(max-width: 640px) 50vw, 25vw"
          unoptimized={
            !item.photo.thumbUrl.startsWith("https://cdn.sanity.io/")
          }
          placeholder={item.photo.lqip ? "blur" : "empty"}
          blurDataURL={item.photo.lqip}
        />
      ) : (
        <div className="bg-brand-mid flex h-full items-center justify-center pb-16">
          <GearIcon
            category={item.category}
            className="size-16 text-white/60"
          />
        </div>
      )}
      <div className="from-brand-dark/95 via-brand-dark/60 absolute inset-x-0 bottom-0 bg-linear-to-t to-transparent px-[1.1rem] pt-8 pb-[0.9rem] text-white">
        <h3 className="mb-1 font-serif text-[1.05rem] leading-snug font-bold">
          {item.name}
        </h3>
        <div className="text-accent flex items-center gap-2 font-sans text-[0.68rem] tracking-[1.5px] uppercase">
          <span
            className="bg-brass inline-block h-px w-[18px]"
            aria-hidden="true"
          />
          {item.category}
        </div>
      </div>
    </button>
  );
}
