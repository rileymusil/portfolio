import Link from "next/link";
import { ProjectRedirect } from "@/components/atoms/ProjectRedirect";
import { MarketingLayout } from "@/components/templates/MarketingLayout";

export default function NotFound() {
  return (
    <MarketingLayout>
      <ProjectRedirect />
      <div className="mx-auto max-w-[700px] px-5 py-24 text-center">
        <h1 className="text-primary font-serif text-[2.2rem] font-bold">
          Page not found
        </h1>
        <p className="mt-3 text-[#555]">
          This page doesn&apos;t exist, or it has moved.
        </p>
        <Link
          href="/"
          className="text-primary mt-6 inline-block underline underline-offset-4"
        >
          Go to the homepage
        </Link>
      </div>
    </MarketingLayout>
  );
}
