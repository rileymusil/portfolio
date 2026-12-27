import { readFile } from "fs/promises";
import { join } from "path";
import { buildResumePdf } from "@/lib/resume-pdf";
import { getAboutPage } from "@/lib/sanity/queries";
import { site } from "@/lib/site";

/* Built once per deploy from the About page content, so publishing About in
   the Studio (which redeploys the site) also refreshes the resume. */
export const dynamic = "force-static";

export async function GET(): Promise<Response> {
  const root = process.cwd();
  const [about, regularFont, lightFont, logo] = await Promise.all([
    getAboutPage(),
    readFile(join(root, "src/lib/resume-assets/LARAZ-Regular.ttf")),
    readFile(join(root, "src/lib/resume-assets/LARAZ-Light.ttf")),
    readFile(join(root, "public/MarkRM.png")),
  ]);
  const pdf = await buildResumePdf(
    about,
    {
      name: site.name,
      email: site.email,
      phone: site.phoneDisplay,
      website: "rileymusil.com",
    },
    { regularFont, lightFont, logo },
  );
  return new Response(new Uint8Array(pdf), {
    headers: { "Content-Type": "application/pdf" },
  });
}
