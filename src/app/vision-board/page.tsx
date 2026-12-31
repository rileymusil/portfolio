import type { Metadata } from "next";
import { PageBanner } from "@/components/organisms/PageBanner";
import { FeaturedBoards } from "@/components/organisms/vision-board/FeaturedBoards";
import { VisionBoard } from "@/components/organisms/vision-board/VisionBoard";
import { MarketingLayout } from "@/components/templates/MarketingLayout";
import { pageMetadata } from "@/lib/metadata";
import { assetUrl } from "@/lib/site-url";
import { visionBoardCopy } from "@/lib/vision-board/config";

export const metadata: Metadata = pageMetadata({
  title: visionBoardCopy.pageTitle,
  description:
    "Make a 2027 vision board for free. Cut photos into shapes like magazine clippings, add words and stickers, then download it or share it to your Story.",
  path: "/vision-board",
  image: assetUrl("/vision-board/share.jpg"),
});

export default function VisionBoardPage() {
  return (
    <MarketingLayout>
      <PageBanner
        title={visionBoardCopy.pageTitle}
        subtitle={visionBoardCopy.pageIntro}
      />
      <div className="bg-[#f5f1e8] px-3 py-6 sm:px-5 md:py-10">
        <VisionBoard />
        <FeaturedBoards />
      </div>
    </MarketingLayout>
  );
}
