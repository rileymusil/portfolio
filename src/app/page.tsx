import { ContactBar } from "@/components/organisms/ContactBar";
import { DemoReel } from "@/components/organisms/DemoReel";
import { Hero } from "@/components/organisms/Hero";
import { RecentCarousel } from "@/components/organisms/RecentCarousel";
import { Synopsis } from "@/components/organisms/Synopsis";
import { MarketingLayout } from "@/components/templates/MarketingLayout";
import { getHomeSlides } from "@/lib/sanity/queries";

export default async function Home() {
  const slides = await getHomeSlides();

  return (
    <MarketingLayout>
      <Hero />
      <RecentCarousel initial={slides} />
      <DemoReel />
      <Synopsis />
      <ContactBar />
    </MarketingLayout>
  );
}
