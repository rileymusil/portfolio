import type { Metadata } from "next";
import { LiveGearCollection } from "@/components/organisms/LiveGearCollection";
import { PageBanner } from "@/components/organisms/PageBanner";
import { MarketingLayout } from "@/components/templates/MarketingLayout";
import { pageMetadata } from "@/lib/metadata";
import { getGearItems } from "@/lib/sanity/queries";

export const metadata: Metadata = pageMetadata({
  title: "Gear collection",
  description: "The cameras and gear Riley Musil shoots with.",
  path: "/about/gear",
});

export default async function GearPage() {
  const items = await getGearItems();

  return (
    <MarketingLayout>
      <PageBanner title="Gear collection" backHref="/about" backLabel="About" />
      <div className="mx-auto max-w-[1200px] px-5 py-10 md:py-16">
        <LiveGearCollection initial={items} />
      </div>
    </MarketingLayout>
  );
}
