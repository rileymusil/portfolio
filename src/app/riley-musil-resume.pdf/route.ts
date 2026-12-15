import { buildResumePdf } from "@/lib/resume-pdf";
import { getAboutPage } from "@/lib/sanity/queries";
import { site } from "@/lib/site";

/* Built once per deploy from the About page content, so publishing About in
   the Studio (which redeploys the site) also refreshes the resume. */
export const dynamic = "force-static";

export async function GET(): Promise<Response> {
  const about = await getAboutPage();
  const pdf = await buildResumePdf(about, {
    name: site.name,
    location: site.location,
    email: site.email,
    phone: site.phoneDisplay,
    website: "rileymusil.com",
    linkedin: site.linkedinUrl.replace(/^https?:\/\/(www\.)?/, ""),
  });
  return new Response(new Uint8Array(pdf), {
    headers: { "Content-Type": "application/pdf" },
  });
}
