import Link from "next/link";
import { FadeIn } from "@/components/atoms/FadeIn";
import type { AboutClient } from "@/lib/sanity/types";

interface ClientListProps {
  clients: AboutClient[];
}

/* A plain line of the organizations Riley has worked with. Names with a link
   go to related work on the site. */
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
        <ul className="mx-auto mt-4 flex max-w-[900px] flex-wrap justify-center gap-x-8 gap-y-2 md:gap-y-3">
          {clients.map((client) => (
            <li
              key={client.name}
              className="text-primary font-serif text-[1rem] md:text-[1.25rem]"
            >
              {client.href ? (
                /^https?:\/\//.test(client.href) ? (
                  <a
                    href={client.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-brass transition"
                  >
                    {client.name}
                  </a>
                ) : (
                  <Link
                    href={client.href}
                    className="hover:text-brass transition"
                  >
                    {client.name}
                  </Link>
                )
              ) : (
                client.name
              )}
            </li>
          ))}
        </ul>
      </section>
    </FadeIn>
  );
}
