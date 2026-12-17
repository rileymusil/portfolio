import type { Metadata } from "next";
import { ExhibitPage } from "@/components/organisms/ExhibitPage";
import { PageBanner } from "@/components/organisms/PageBanner";
import { MarketingLayout } from "@/components/templates/MarketingLayout";
import { EXHIBIT_PATH } from "@/lib/exhibit";
import { pageMetadata } from "@/lib/metadata";
import { getAboutPage } from "@/lib/sanity/queries";
import { assetUrl } from "@/lib/site-url";

export async function generateMetadata(): Promise<Metadata> {
  const { exhibit } = await getAboutPage();
  const cover = exhibit.photos[0]?.url;
  return pageMetadata({
    title: `${exhibit.venue} exhibit`,
    description: exhibit.story.slice(0, 160),
    path: EXHIBIT_PATH,
    ...(cover
      ? { image: cover.startsWith("/") ? assetUrl(cover) : cover }
      : {}),
  });
}

export default async function CaneyPinesPage() {
  const { exhibit, press } = await getAboutPage();

  return (
    <MarketingLayout>
      <PageBanner
        title={exhibit.venue}
        subtitle={exhibit.location}
        backHref="/about"
        backLabel="About"
      />
      <ExhibitPage initial={{ exhibit, press }} />
    </MarketingLayout>
  );
}
