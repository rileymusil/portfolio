import { PDFDocument, StandardFonts } from "pdf-lib";
import { aboutFallback } from "@/lib/sanity/map-about";
import { buildResumePdf, toPdfText, wrapText } from "@/lib/resume-pdf";

const contact = {
  name: "Riley Musil",
  location: "Houston, TX",
  email: "hello@example.com",
  phone: "(555) 555-0100",
  website: "rileymusil.com",
  linkedin: "linkedin.com/in/example",
};

test("swaps characters the built-in PDF fonts can't draw", () => {
  const dash = String.fromCharCode(0x2014);
  const quote = String.fromCharCode(0x2019);
  const box = String.fromCharCode(0x2502);
  expect(toPdfText(`Kid${quote}s Dept. ${dash} 2024 ${box} done`)).toBe(
    "Kid's Dept. - 2024 done",
  );
  expect(toPdfText("Café")).toBe("Café");
});

test("wraps long text to the given width", async () => {
  const doc = await PDFDocument.create();
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const lines = wrapText("one two three four five six seven", font, 10, 60);
  expect(lines.length).toBeGreaterThan(1);
  for (const line of lines) {
    expect(font.widthOfTextAtSize(line, 10)).toBeLessThanOrEqual(60);
  }
});

test("builds a one-page resume from the About content", async () => {
  const bytes = await buildResumePdf(aboutFallback, contact);
  const doc = await PDFDocument.load(bytes);
  expect(doc.getPageCount()).toBe(1);
  expect(doc.getTitle()).toBe("Riley Musil Resume");
});

test("flows onto a second page when there is a lot of experience", async () => {
  const many = Array.from({ length: 30 }, (_, i) => ({
    dates: "2020 - 2021",
    role: `Role ${i}`,
    organization: "Somewhere",
    bullets: ["Did a thing", "Did another thing"],
    links: [],
  }));
  const bytes = await buildResumePdf(
    { ...aboutFallback, experience: many },
    contact,
  );
  expect((await PDFDocument.load(bytes)).getPageCount()).toBeGreaterThan(1);
});
