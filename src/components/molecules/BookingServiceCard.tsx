import Image from "next/image";
import type {
  BookingBlock,
  BookingInline,
  BookingService,
} from "@/lib/booking-services";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

function Inlines({ content }: { content: BookingInline[] }) {
  return (
    <>
      {content.map((inline, index) =>
        inline.bold ? (
          <strong key={index} className="text-brand-mid font-semibold">
            {inline.text}
          </strong>
        ) : (
          <span key={index}>{inline.text}</span>
        ),
      )}
    </>
  );
}

function Description({ blocks }: { blocks: BookingBlock[] }) {
  return (
    <div className="flex flex-col gap-3 text-[0.95rem] leading-relaxed text-[#555]">
      {blocks.map((block, index) =>
        block.type === "paragraph" ? (
          <p key={index} className="m-0">
            <Inlines content={block.content} />
          </p>
        ) : (
          <ul
            key={index}
            className="marker:text-brass m-0 list-disc space-y-1 pl-5"
          >
            {block.items.map((item, itemIndex) => (
              <li key={itemIndex}>
                <Inlines content={item} />
              </li>
            ))}
          </ul>
        ),
      )}
    </div>
  );
}

interface BookingServiceCardProps {
  service: BookingService;
  className?: string;
}

export function BookingServiceCard({
  service,
  className,
}: BookingServiceCardProps) {
  return (
    <article
      className={cn(
        "flex min-w-0 flex-col overflow-hidden rounded-[14px] bg-white shadow-[0_8px_32px_rgba(0,0,0,0.1)] transition-shadow duration-300 hover:shadow-[0_14px_44px_rgba(0,0,0,0.15)]",
        className,
      )}
    >
      {service.imageUrl ? (
        <div className="bg-brand-mid relative aspect-[3/2]">
          <Image
            src={service.imageUrl}
            alt={service.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, 50vw"
            unoptimized
          />
        </div>
      ) : null}

      <div className="flex flex-1 flex-col gap-5 px-7 py-7 max-[480px]:px-5">
        <h3 className="text-brand-mid m-0 font-serif text-[1.5rem] leading-tight font-bold tracking-normal">
          {service.name}
        </h3>

        {service.description.length > 0 ? (
          <Description blocks={service.description} />
        ) : null}

        <ul
          aria-label={`${service.name} options`}
          className="divide-border border-border m-0 mt-auto list-none divide-y rounded-lg border p-0"
        >
          {service.options.map((option) => (
            <li
              key={option.id}
              className="flex items-baseline justify-between gap-4 px-4 py-3 text-[0.95rem]"
            >
              <span className="min-w-0">
                {option.name ? (
                  <span className="font-semibold text-[#333]">
                    {option.name}
                  </span>
                ) : null}
                {option.durationLabel ? (
                  <span className={cn("text-[#888]", option.name && "ml-2")}>
                    {option.durationLabel}
                  </span>
                ) : null}
              </span>
              <span className="text-brand-mid shrink-0 font-serif text-[1.1rem] font-bold">
                {option.priceLabel}
              </span>
            </li>
          ))}
        </ul>

        <a
          href={site.squareBookingUrl}
          aria-label={`Pick a time for ${service.name}`}
          className="border-primary bg-primary text-primary-foreground hover:text-primary inline-flex items-center justify-center rounded-full border-2 px-7 py-3 font-semibold transition hover:-translate-y-0.5 hover:bg-white hover:shadow-lg"
        >
          Pick a time
        </a>
      </div>
    </article>
  );
}
