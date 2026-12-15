import type { Metadata } from "next";
import { Suspense } from "react";
import { PageBanner } from "@/components/organisms/PageBanner";
import { WorkSearch } from "@/components/organisms/WorkSearch";
import { MarketingLayout } from "@/components/templates/MarketingLayout";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = {
  ...pageMetadata({
    title: "Search",
    description: "Search Riley Musil's videos and photo galleries.",
    path: "/search",
  }),
  robots: { index: false },
};

export default function SearchPage() {
  return (
    <MarketingLayout>
      <PageBanner title="Search" />
      <div className="bg-[#f5f7f9] px-5 py-12 md:px-10 md:py-16">
        <Suspense fallback={null}>
          <WorkSearch />
        </Suspense>
      </div>
    </MarketingLayout>
  );
}
