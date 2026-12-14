"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Image from "next/image";
import { useRef } from "react";
import { Eyebrow } from "@/components/atoms/Eyebrow";
import type { AboutImage } from "@/lib/sanity/types";
import { site } from "@/lib/site";

gsap.registerPlugin(useGSAP);

interface AboutHeroProps {
  eyebrow: string;
  subtitle: string;
  role: string;
  heroImage: AboutImage | null;
  headshot: AboutImage;
}

function blur(image: AboutImage) {
  return image.lqip
    ? { placeholder: "blur" as const, blurDataURL: image.lqip }
    : {};
}

/* Magazine-cover opening. With a wide hero photo uploaded, it runs full width
   behind the name. Without one, the headshot stands as a tall portrait beside
   the name, so the page never stretches a small photo across the screen. */
export function AboutHero({
  eyebrow,
  subtitle,
  role,
  heroImage,
  headshot,
}: AboutHeroProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!ref.current) {
        return;
      }
      gsap.fromTo(
        ref.current.querySelectorAll("[data-hero-item]"),
        { opacity: 0, y: 24 },
        { opacity: 1, y: 0, duration: 0.8, stagger: 0.12, ease: "power2.out" },
      );
    },
    { scope: ref },
  );

  /* The live subtitle often already names the role; don't say it twice. */
  const showRole =
    Boolean(role) && !subtitle.toLowerCase().includes(role.toLowerCase());

  const text = (
    <div className="relative z-10 max-w-[640px]">
      <div data-hero-item>
        <Eyebrow tone="light">{eyebrow}</Eyebrow>
      </div>
      <h1
        data-hero-item
        className="font-serif text-[3.2rem] leading-[0.95] font-bold tracking-tight text-white sm:text-[4.5rem] lg:text-[5.75rem]"
      >
        {site.name}
      </h1>
      {showRole ? (
        <p
          data-hero-item
          className="mt-6 text-[0.8rem] font-semibold tracking-[0.2em] text-[#d9c39b] uppercase"
        >
          {role}
        </p>
      ) : null}
      {subtitle ? (
        <p
          data-hero-item
          className="mt-3 font-serif text-[1.15rem] text-white/80 italic md:text-[1.3rem]"
        >
          {subtitle}
        </p>
      ) : null}
    </div>
  );

  if (heroImage) {
    return (
      <section
        ref={ref}
        className="bg-brand-navy relative flex min-h-[78vh] items-end overflow-hidden px-[5%] pt-32 pb-16 md:pb-20"
      >
        <Image
          src={heroImage.url}
          alt={heroImage.alt}
          fill
          priority
          className="object-cover"
          sizes="100vw"
          {...blur(heroImage)}
        />
        <div
          className="from-brand-navy via-brand-navy/55 to-brand-navy/10 absolute inset-0 bg-gradient-to-t"
          aria-hidden="true"
        />
        <div className="mx-auto w-full max-w-[1100px]">{text}</div>
      </section>
    );
  }

  return (
    <section ref={ref} className="bg-brand-navy relative overflow-hidden">
      <div className="mx-auto grid max-w-[1200px] items-end gap-10 px-[5%] pt-16 md:grid-cols-[1.25fr_1fr] md:pt-20">
        <div className="pb-4 md:pb-20">{text}</div>
        <div
          data-hero-item
          className="bg-brand-mid relative mx-auto aspect-[4/5] w-full max-w-[420px] overflow-hidden rounded-t-[200px] md:max-w-none"
        >
          <Image
            src={headshot.url}
            alt={headshot.alt || site.name}
            fill
            priority
            className="object-cover object-top"
            sizes="(max-width: 768px) 90vw, 480px"
            {...blur(headshot)}
          />
        </div>
      </div>
      <span
        className="pointer-events-none absolute top-10 right-[4%] hidden font-serif text-[9rem] leading-none font-bold text-white/[0.04] lg:block"
        aria-hidden="true"
      >
        RM
      </span>
    </section>
  );
}
