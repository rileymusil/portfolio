import { site } from "@/lib/site";

interface ClosingCtaProps {
  headline: string;
  text: string;
}

export function ClosingCta({ headline, text }: ClosingCtaProps) {
  return (
    <section
      aria-labelledby="work-together"
      className="bg-brand-navy px-[5%] py-20 text-center text-white md:py-28"
    >
      <p className="mb-4 text-[0.72rem] font-semibold tracking-[0.25em] text-[#d9c39b] uppercase">
        Now booking
      </p>
      <h2
        id="work-together"
        className="font-serif text-[2.4rem] leading-tight font-bold md:text-[3.4rem]"
      >
        {headline}
      </h2>
      {text ? (
        <p className="mx-auto mt-4 max-w-[560px] text-[1.02rem] leading-[1.7] text-white/75">
          {text}
        </p>
      ) : null}
      <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
        <a
          href={site.bookNowUrl}
          className="text-primary inline-flex items-center justify-center rounded-full bg-white px-8 py-3 font-semibold transition hover:-translate-y-0.5 hover:bg-[#f4f1ea] hover:shadow-lg"
        >
          Book Now
        </a>
        <a
          href={`mailto:${site.email}`}
          className="hover:text-primary inline-flex items-center justify-center rounded-full border-2 border-white/70 px-8 py-3 font-semibold text-white transition hover:bg-white"
        >
          Email me
        </a>
        <a
          href={site.resumeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="px-4 py-3 font-semibold text-white/80 underline-offset-4 hover:text-white hover:underline"
        >
          View resume
        </a>
      </div>
    </section>
  );
}
