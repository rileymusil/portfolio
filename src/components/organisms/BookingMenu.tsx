import { BookingServiceCard } from "@/components/molecules/BookingServiceCard";
import type { BookingMenu as BookingMenuData } from "@/lib/booking-services";
import { site } from "@/lib/site";

interface BookingMenuProps {
  menu: BookingMenuData;
}

export function BookingMenu({ menu }: BookingMenuProps) {
  return (
    <div className="flex flex-col gap-16">
      {menu.categories.map((category) => (
        <section key={category.id} aria-labelledby={`book-${category.id}`}>
          <h2
            id={`book-${category.id}`}
            className="border-brass text-brand-mid mb-6 border-b-2 pb-2 font-serif text-[1.9rem] leading-tight font-bold tracking-normal"
          >
            {category.name}
          </h2>
          <div className="grid gap-8 md:grid-cols-2">
            {category.services.map((service) => (
              <BookingServiceCard
                key={`${category.id}-${service.id}`}
                service={service}
              />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

/** Shown when the live menu cannot be loaded: Square's own page still works. */
export function BookingMenuFallback({ message }: { message?: string }) {
  return (
    <div className="mx-auto max-w-[640px] rounded-[14px] bg-white px-8 py-10 text-center shadow-[0_8px_32px_rgba(0,0,0,0.1)]">
      {message ? (
        <p role="alert" className="mb-3 text-[0.95rem] text-[#888]">
          {message}
        </p>
      ) : null}
      <p className="text-brand-mid mb-6 font-serif text-[1.3rem]">
        See every service and pick a time on my booking page.
      </p>
      <a
        href={site.squareBookingUrl}
        className="border-primary bg-primary text-primary-foreground hover:text-primary inline-flex items-center justify-center rounded-full border-2 px-7 py-3 font-semibold transition hover:-translate-y-0.5 hover:bg-white hover:shadow-lg"
      >
        Open booking
      </a>
      <p className="mt-6 mb-0 text-[0.9rem] text-[#888]">
        Or reach me at{" "}
        <a href={site.phoneHref} className="text-brand-mid underline">
          {site.phoneDisplay}
        </a>{" "}
        /{" "}
        <a href={`mailto:${site.email}`} className="text-brand-mid underline">
          {site.email}
        </a>
      </p>
    </div>
  );
}
