import { FadeIn } from "@/components/atoms/FadeIn";
import type { AboutClient } from "@/lib/sanity/types";

interface ClientListProps {
  clients: AboutClient[];
}

/* A row of logos for the organizations Riley has worked with. A client with no
   logo shows its name instead. */
export function ClientList({ clients }: ClientListProps) {
  if (!clients.length) {
    return null;
  }

  return (
    <FadeIn>
      <section
        aria-labelledby="clients"
        className="border-border border-y py-8 text-center md:py-10"
      >
        <h2 id="clients" className="text-[0.95rem] text-[#777]">
          Worked with
        </h2>
        <ul className="mx-auto mt-6 grid max-w-[960px] grid-cols-2 items-center justify-items-center gap-x-6 gap-y-8 sm:grid-cols-4">
          {clients.map((client) => (
            <li
              key={client.name}
              className="flex h-14 w-full items-center justify-center md:h-16"
            >
              {client.logo ? (
                <img
                  src={client.logo.url}
                  alt={client.logo.alt || client.name}
                  title={client.name}
                  loading="lazy"
                  decoding="async"
                  className="max-h-full w-auto max-w-[150px] object-contain"
                />
              ) : (
                <span className="text-primary font-serif text-[1rem] md:text-[1.1rem]">
                  {client.name}
                </span>
              )}
            </li>
          ))}
        </ul>
      </section>
    </FadeIn>
  );
}
