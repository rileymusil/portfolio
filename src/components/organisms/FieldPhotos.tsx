import Image from "next/image";
import { EditorialHeading } from "@/components/atoms/EditorialHeading";
import { FadeIn } from "@/components/atoms/FadeIn";
import type { AboutImage } from "@/lib/sanity/types";
import { cn } from "@/lib/utils";

interface FieldPhotosProps {
  photos: AboutImage[];
}

/* First photo large, the next two stacked beside it. Any extra photos fall into
   a row of three underneath. */
export function FieldPhotos({ photos }: FieldPhotosProps) {
  if (!photos.length) {
    return null;
  }

  return (
    <FadeIn>
      <section aria-labelledby="in-the-field">
        <EditorialHeading
          id="in-the-field"
          eyebrow="In the Field"
          title="Where the work happens"
        />
        <div className="grid gap-4 md:grid-cols-3 md:grid-rows-2">
          {photos.map((photo, index) => (
            <div
              key={photo.url}
              className={cn(
                "relative overflow-hidden rounded-[6px] bg-[#e8ecef]",
                index === 0 && photos.length > 1
                  ? "aspect-[5/4] md:col-span-2 md:row-span-2 md:aspect-auto md:min-h-[460px]"
                  : "aspect-[5/4]",
              )}
            >
              <Image
                src={photo.url}
                alt={photo.alt}
                fill
                className="object-cover transition duration-500 hover:scale-[1.03]"
                sizes={
                  index === 0
                    ? "(max-width: 768px) 100vw, 66vw"
                    : "(max-width: 768px) 100vw, 33vw"
                }
                {...(photo.lqip
                  ? { placeholder: "blur" as const, blurDataURL: photo.lqip }
                  : {})}
              />
            </div>
          ))}
        </div>
      </section>
    </FadeIn>
  );
}
