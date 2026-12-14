"use client";

import { useEffect, useState } from "react";
import { AboutHero } from "@/components/organisms/AboutHero";
import { AboutIntro } from "@/components/organisms/AboutIntro";
import { AboutTimeline } from "@/components/organisms/AboutTimeline";
import { ClosingCta } from "@/components/organisms/ClosingCta";
import { ExhibitSpotlight } from "@/components/organisms/ExhibitSpotlight";
import { FeaturedStrip } from "@/components/organisms/FeaturedStrip";
import { FieldPhotos } from "@/components/organisms/FieldPhotos";
import { PressRecognition } from "@/components/organisms/PressRecognition";
import { SkillsGrid } from "@/components/organisms/SkillsGrid";
import { StatsRow } from "@/components/organisms/StatsRow";
import { buildTimeline } from "@/lib/about-timeline";
import { getAboutPage } from "@/lib/sanity/queries";
import type { AboutPage } from "@/lib/sanity/types";

const SPOTLIGHT_ID = "exhibit";

interface AboutContentProps {
  initial: AboutPage;
}

/* The page is prerendered with `initial`, fetched from Sanity at build time, so
   the first paint is real content rather than a spinner and the meta
   description is filled in. Then it re-fetches here and swaps in anything
   published since that build — which is what removes the need for a rebuild
   (or a webhook to trigger one) after an edit. */
export function AboutContent({ initial }: AboutContentProps) {
  const [about, setAbout] = useState<AboutPage>(initial);

  useEffect(() => {
    let cancelled = false;

    async function refresh(): Promise<void> {
      try {
        const latest = await getAboutPage();
        /* Only re-render when something actually changed, so the usual case —
           the build is already current — costs nothing. */
        if (!cancelled && JSON.stringify(latest) !== JSON.stringify(initial)) {
          setAbout(latest);
        }
      } catch (caught) {
        /* The prerendered copy is already on screen and is still valid, so a
           failed refresh is not worth showing the visitor an error over. */
        const message =
          caught instanceof Error ? caught.message : "Unknown error";
        console.error(`Failed to refresh the About page: ${message}`);
      }
    }

    void refresh();

    return () => {
      cancelled = true;
    };
  }, [initial]);

  const featured = about.press.find((item) => item.featured) ?? null;
  const timeline = buildTimeline(about);

  return (
    <>
      <AboutHero
        eyebrow={about.bannerTitle}
        subtitle={about.bannerSubtitle}
        role={about.role}
        heroImage={about.heroImage}
        headshot={about.headshot}
      />
      <FeaturedStrip item={featured} spotlightId={SPOTLIGHT_ID} />
      <div className="mx-auto flex max-w-[1100px] flex-col gap-20 px-[5%] py-14 md:gap-28 md:py-20">
        <StatsRow stats={about.stats} />
        <AboutIntro
          intro={about.intro}
          pullQuote={about.pullQuote}
          role={about.role}
          education={about.education}
          hobbies={about.hobbies}
          headshot={about.heroImage ? about.headshot : null}
        />
        <ExhibitSpotlight exhibit={about.exhibit} id={SPOTLIGHT_ID} />
        <FieldPhotos photos={about.fieldPhotos} />
        <SkillsGrid groups={about.skillGroups} />
        <AboutTimeline items={timeline} />
        <PressRecognition press={about.press} honors={about.honors} />
      </div>
      <ClosingCta headline={about.closingHeadline} text={about.closingText} />
    </>
  );
}
