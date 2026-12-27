import type { Metadata } from "next";
import { PageBanner } from "@/components/organisms/PageBanner";
import { ResumeViewer } from "@/components/organisms/ResumeViewer";
import { MarketingLayout } from "@/components/templates/MarketingLayout";
import { pageMetadata } from "@/lib/metadata";
import { withBasePath } from "@/lib/project-links";
import { site } from "@/lib/site";

export const metadata: Metadata = pageMetadata({
  title: "Resume",
  description: `${site.name}'s resume: experience, skills and education.`,
  path: "/resume",
});

export default function ResumePage() {
  const pdf = withBasePath(site.resumePdfUrl);
  return (
    <MarketingLayout>
      <PageBanner title="Resume" backHref="/about" backLabel="About" />
      <section className="bg-[#f4f4f2] px-5 py-10 min-[681px]:px-8 min-[681px]:py-14">
        <div className="mx-auto mb-8 flex max-w-[850px] justify-end">
          <a
            href={pdf}
            download
            className="bg-primary rounded-[4px] px-5 py-3 text-[0.9rem] font-semibold text-white hover:opacity-90"
          >
            Download PDF
          </a>
        </div>
        <ResumeViewer src={pdf} title={`${site.name} resume`} />
      </section>
    </MarketingLayout>
  );
}
