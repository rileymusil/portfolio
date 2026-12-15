import {
  PDFDocument,
  StandardFonts,
  rgb,
  type PDFFont,
  type PDFPage,
} from "pdf-lib";
import type { AboutPage } from "@/lib/sanity/types";

export interface ResumeContact {
  name: string;
  location: string;
  email: string;
  phone: string;
  website: string;
  linkedin: string;
}

const PAGE_WIDTH = 612; // US Letter, in points
const PAGE_HEIGHT = 792;
const MARGIN = 54;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;

const INK = rgb(0.13, 0.13, 0.13);
const MUTED = rgb(0.38, 0.42, 0.47);
const ACCENT = rgb(0.17, 0.24, 0.31);

/* The built-in PDF fonts only cover Windows-1252, so swap the characters that
   Studio text tends to contain for close equivalents and drop the rest. */
export function toPdfText(value: string): string {
  return value
    .replace(/[\u2010-\u2015\u2212]/g, "-")
    .replace(/[\u2018\u2019\u201B]/g, "'")
    .replace(/[\u201C\u201D\u201F]/g, '"')
    .replace(/\u2026/g, "...")
    .replace(/[\u2022\u00B7]/g, "-")
    .replace(/[\u00A0\u2000-\u200B\u202F]/g, " ")
    .replace(/[^\x20-\x7E\u00A1-\u00FF]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export function wrapText(
  text: string,
  font: PDFFont,
  size: number,
  width: number,
): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const next = line ? `${line} ${word}` : word;
    if (line && font.widthOfTextAtSize(next, size) > width) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) {
    lines.push(line);
  }
  return lines;
}

class Writer {
  page: PDFPage;
  y = PAGE_HEIGHT - MARGIN;

  constructor(
    private readonly doc: PDFDocument,
    readonly regular: PDFFont,
    readonly bold: PDFFont,
  ) {
    this.page = doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  }

  /** Starts a new page when fewer than `height` points remain. */
  ensure(height: number): void {
    if (this.y - height < MARGIN) {
      this.page = this.doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
      this.y = PAGE_HEIGHT - MARGIN;
    }
  }

  text(
    value: string,
    options: {
      size: number;
      font?: PDFFont;
      color?: ReturnType<typeof rgb>;
      x?: number;
      width?: number;
      gap?: number;
      align?: "left" | "right";
    },
  ): void {
    const font = options.font ?? this.regular;
    const x = options.x ?? MARGIN;
    const width = options.width ?? CONTENT_WIDTH - (x - MARGIN);
    const leading = options.size * 1.35;
    for (const line of wrapText(toPdfText(value), font, options.size, width)) {
      this.ensure(leading);
      this.y -= options.size;
      const lineX =
        options.align === "right"
          ? MARGIN + CONTENT_WIDTH - font.widthOfTextAtSize(line, options.size)
          : x;
      this.page.drawText(line, {
        x: lineX,
        y: this.y,
        size: options.size,
        font,
        color: options.color ?? INK,
      });
      this.y -= leading - options.size;
    }
    this.y -= options.gap ?? 0;
  }

  heading(label: string): void {
    this.ensure(40);
    this.y -= 10;
    this.text(label.toUpperCase(), {
      size: 10,
      font: this.bold,
      color: ACCENT,
      gap: 3,
    });
    this.page.drawLine({
      start: { x: MARGIN, y: this.y },
      end: { x: MARGIN + CONTENT_WIDTH, y: this.y },
      thickness: 0.75,
      color: rgb(0.8, 0.83, 0.86),
    });
    this.y -= 8;
  }

  /** A bold title on the left with dates on the same line at the right. */
  titleRow(title: string, right: string): void {
    const size = 10.5;
    const rightText = toPdfText(right);
    const rightWidth = this.regular.widthOfTextAtSize(rightText, 9.5);
    this.ensure(size * 1.35 + 12);
    const top = this.y;
    this.text(title, {
      size,
      font: this.bold,
      width: CONTENT_WIDTH - rightWidth - 12,
    });
    if (rightText) {
      this.page.drawText(rightText, {
        x: MARGIN + CONTENT_WIDTH - rightWidth,
        y: top - size,
        size: 9.5,
        font: this.regular,
        color: MUTED,
      });
    }
  }

  bullet(value: string): void {
    const size = 9.5;
    this.ensure(size * 1.35);
    this.page.drawText("-", {
      x: MARGIN + 4,
      y: this.y - size,
      size,
      font: this.regular,
      color: MUTED,
    });
    this.text(value, { size, x: MARGIN + 14, gap: 1.5 });
  }
}

export async function buildResumePdf(
  about: AboutPage,
  contact: ResumeContact,
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.setTitle(`${contact.name} Resume`);
  doc.setAuthor(contact.name);
  /* A fixed date keeps the file byte-for-byte the same between builds when
     nothing in it changed. */
  doc.setCreationDate(new Date(0));
  doc.setModificationDate(new Date(0));

  const w = new Writer(
    doc,
    await doc.embedFont(StandardFonts.Helvetica),
    await doc.embedFont(StandardFonts.HelveticaBold),
  );

  w.text(contact.name, { size: 24, font: w.bold, color: ACCENT, gap: 4 });
  const subtitle = [about.role, contact.location].filter(Boolean).join(" | ");
  if (subtitle) {
    w.text(subtitle, { size: 11, color: MUTED, gap: 3 });
  }
  w.text(
    [contact.email, contact.phone, contact.website, contact.linkedin]
      .filter(Boolean)
      .join("   |   "),
    { size: 9, color: MUTED, gap: 4 },
  );

  if (about.experience.length > 0) {
    w.heading("Experience");
    about.experience.forEach((item, index) => {
      if (index > 0) {
        w.y -= 6;
      }
      w.titleRow(
        [item.role, item.organization].filter(Boolean).join(", "),
        item.dates,
      );
      w.y -= 2;
      for (const line of item.bullets.filter((b) => b.trim())) {
        w.bullet(line);
      }
    });
  }

  const education = about.education;
  if (education.title || education.school) {
    w.heading("Education");
    w.titleRow(education.title || education.school, education.dates);
    if (education.title && education.school) {
      w.text(education.school, { size: 9.5, color: MUTED });
    }
  }

  const honors = about.honors.filter((h) => h.trim());
  if (honors.length > 0) {
    w.heading("Honors and activities");
    for (const honor of honors) {
      w.bullet(honor);
    }
  }

  const clients = about.clients.map((c) => c.name).filter(Boolean);
  if (clients.length > 0) {
    w.heading("Clients");
    w.text(clients.join(", "), { size: 9.5 });
  }

  const press = about.press.filter((p) => p.outlet || p.headline);
  if (press.length > 0) {
    w.heading("Press");
    for (const item of press) {
      const year = item.date ? item.date.slice(0, 4) : "";
      w.bullet(
        [item.outlet, item.headline ? `"${item.headline}"` : "", year]
          .filter(Boolean)
          .join(", "),
      );
    }
  }

  return doc.save();
}
