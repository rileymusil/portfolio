import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookNowButton } from "@/components/atoms/BookNowButton";
import { CopyLinkButton } from "@/components/atoms/CopyLinkButton";
import { PageBanner } from "@/components/organisms/PageBanner";
import { SessionPhotos } from "@/components/organisms/SessionPhotos";
import { MarketingLayout } from "@/components/templates/MarketingLayout";
import { pageMetadata } from "@/lib/metadata";
import {
  getPhotoCategoryMeta,
  isPhotoCategory,
  PHOTO_CATEGORIES,
} from "@/lib/photography";
import { photoSessionPath } from "@/lib/project-links";
import { findPhotoSession, photoSessionParams } from "@/lib/project-pages";

interface PhotoSessionPageProps {
  params: Promise<{ category: string; slug: string }>;
}

export const dynamicParams = false;

export function generateStaticParams(): Promise<
  Array<{ category: string; slug: string }>
> {
  return photoSessionParams(PHOTO_CATEGORIES);
}

export async function generateMetadata({
  params,
}: PhotoSessionPageProps): Promise<Metadata> {
  const { category, slug } = await params;
  const session = isPhotoCategory(category)
    ? await findPhotoSession(category, slug)
    : null;
  if (!session) {
    return { title: "Photography" };
  }
  return pageMetadata({
    title: session.title,
    description:
      session.description.slice(0, 160) ||
      (session.client
        ? `Photos by Riley Musil for ${session.client}.`
        : "Photos by Riley Musil."),
    path: photoSessionPath(session.category, session.slug),
    image: session.cover.coverUrl,
  });
}

export default async function PhotoSessionPage({
  params,
}: PhotoSessionPageProps) {
  const { category, slug } = await params;
  if (!isPhotoCategory(category)) {
    notFound();
  }
  const session = await findPhotoSession(category, slug);
  if (!session) {
    notFound();
  }
  const meta = getPhotoCategoryMeta(category);

  return (
    <MarketingLayout>
      <PageBanner
        title={session.title}
        {...(session.client ? { subtitle: `For ${session.client}` } : {})}
        backHref={meta.href}
        backLabel={`More ${meta.title.toLowerCase()}`}
      />
      <div className="mx-auto max-w-[1200px] px-5 py-10 md:py-14">
        <div className="mb-8 flex flex-col items-center gap-3 text-center">
          {session.description ? (
            <p className="max-w-[700px] text-[1rem] leading-[1.75] text-[#4a4a4a]">
              {session.description}
            </p>
          ) : null}
          <CopyLinkButton
            path={photoSessionPath(session.category, session.slug)}
            className="text-primary"
          />
        </div>
        <SessionPhotos title={session.title} photos={session.photos} />
        <div className="mt-10 text-center">
          <BookNowButton />
        </div>
      </div>
    </MarketingLayout>
  );
}
