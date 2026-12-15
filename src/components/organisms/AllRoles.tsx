import Link from "next/link";
import type { AboutExperienceItem } from "@/lib/sanity/types";

interface AllRolesProps {
  roles: AboutExperienceItem[];
}

/* Every media role, kept closed so the chapter cards above stay the story. */
export function AllRoles({ roles }: AllRolesProps) {
  if (!roles.length) {
    return null;
  }

  return (
    <details className="group border-border border-y">
      <summary className="text-primary flex cursor-pointer list-none items-center justify-between py-5 font-semibold [&::-webkit-details-marker]:hidden">
        <span className="group-open:hidden">View all roles</span>
        <span className="hidden group-open:inline">Hide roles</span>
        <span
          className="text-xl leading-none transition group-open:rotate-45"
          aria-hidden="true"
        >
          +
        </span>
      </summary>
      <ul className="divide-border divide-y pb-4">
        {roles.map((item) => (
          <li
            key={`${item.role}-${item.organization}`}
            className="grid gap-2 py-5 md:grid-cols-[1fr_2fr] md:gap-8"
          >
            <div>
              <p className="text-primary font-serif text-[1.1rem]">
                {item.role}
              </p>
              <p className="text-[0.88rem] text-[#555]">{item.organization}</p>
              <p className="text-[0.82rem] text-[#888]">{item.dates}</p>
            </div>
            <div>
              {item.bullets.length ? (
                <ul className="list-disc space-y-1 pl-4">
                  {item.bullets.map((bullet) => (
                    <li
                      key={bullet}
                      className="text-[0.92rem] leading-[1.7] text-[#555]"
                    >
                      {bullet}
                    </li>
                  ))}
                </ul>
              ) : null}
              {item.links.length ? (
                <p className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-[0.88rem] font-semibold">
                  {item.links.map((link) => (
                    <Link
                      key={link.href + link.label}
                      href={link.href}
                      className="text-primary hover:text-brass underline underline-offset-4"
                    >
                      {link.label}
                    </Link>
                  ))}
                </p>
              ) : null}
            </div>
          </li>
        ))}
      </ul>
    </details>
  );
}
