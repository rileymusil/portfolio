import type { Metadata } from "next";
import { LiveBookingMenu } from "@/components/organisms/LiveBookingMenu";
import { PageBanner } from "@/components/organisms/PageBanner";
import { MarketingLayout } from "@/components/templates/MarketingLayout";
import { pageMetadata } from "@/lib/metadata";

export const metadata: Metadata = pageMetadata({
  title: "Book a Session",
  description:
    "Senior and grad photo sessions, event photo and video coverage, and free discovery calls across Greater Houston. See prices and book online.",
  path: "/book",
});

const steps = [
  { title: "Pick a service", body: "Compare packages and prices below." },
  { title: "Choose a time", body: "Pick a day and time that works for you." },
  {
    title: "You're booked",
    body: "You'll get a confirmation, and I'll reach out to plan.",
  },
];

export default function BookPage() {
  return (
    <MarketingLayout>
      <PageBanner
        title="Book a Session"
        subtitle="Photo & video across Greater Houston. I come to you."
      />
      <div className="mx-auto mt-12 mb-20 max-w-[1100px] px-5">
        <ol className="mb-14 grid list-none gap-4 p-0 md:grid-cols-3">
          {steps.map((step, index) => (
            <li
              key={step.title}
              className="bg-muted flex items-start gap-4 rounded-lg px-5 py-4"
            >
              <span
                aria-hidden="true"
                className="bg-brand-mid flex size-9 shrink-0 items-center justify-center rounded-full font-serif font-bold text-white"
              >
                {index + 1}
              </span>
              <span>
                <span className="text-brand-mid block font-semibold">
                  {step.title}
                </span>
                <span className="block text-[0.9rem] text-[#777]">
                  {step.body}
                </span>
              </span>
            </li>
          ))}
        </ol>
        <LiveBookingMenu />
      </div>
    </MarketingLayout>
  );
}
