import fontkit from "@pdf-lib/fontkit";
import { PDFDocument, rgb, type PDFFont, type PDFImage } from "pdf-lib";
import type { AboutPage } from "@/lib/sanity/types";

export interface ResumeContact {
  name: string;
  email: string;
  phone: string;
  website: string;
}

/** Font and logo files the resume is drawn with. */
export interface ResumeAssets {
  regularFont: Uint8Array;
  lightFont: Uint8Array;
  /** PNG of the RM mark. */
  logo: Uint8Array;
}

/* The resume keeps the layout of Riley's original InDesign resume: the RM
   mark and name across the top, a narrow left column for skills and honors,
   and experience and education on the right. Only the experience comes from
   the About page in Sanity, so new roles show up here when About is
   published. The rest is fixed copy from the original. */
export const resumeHeadline = "Creative Services";

export const resumeSidebar: {
  heading: string;
  groups: { title?: string; lines: string[] }[];
}[] = [
  {
    heading: "Skills:",
    groups: [
      {
        title: "Soft Skills:",
        lines: [
          "Reliable",
          "Eager to Learn",
          "Enthusiastic",
          "Passionate",
          "Strong Character",
        ],
      },
      {
        title: "Software:",
        lines: [
          "After Effects",
          "Premiere Pro",
          "Lightroom",
          "Photoshop",
          "Audition",
          "Illustrator",
          "Office 365",
          "DaVinci Resolve",
          "Apple Pro Presenter",
          "Canva",
          "CapCut",
        ],
      },
    ],
  },
  {
    heading: "Honors & Activities:",
    groups: [
      { lines: ["Design-a-Thon", "2024/2025 Participant"] },
      { lines: ["North Central Church", "Kid's Department", "Volunteer"] },
      { lines: ["Royal Rangers Gold", "Medal Recipient"] },
    ],
  },
];

export const resumeEducation = {
  degree: ["Associates in Visual Communications", "Lone Star College Kingwood"],
  dates: "August 2024 - May 2026",
  notes: ["Video & Post-Production Track", "Presidents Honors List"],
};

const PAGE_WIDTH = 612; // US Letter, in points
const PAGE_HEIGHT = 792;
const BOTTOM = 32;

const LEFT_X = 45;
const LEFT_WIDTH = 150;
const RIGHT_X = 208;
const RIGHT_WIDTH = 357;

const INK = rgb(0.13, 0.13, 0.13);
const MUTED = rgb(0.52, 0.52, 0.52);

/* Swap the characters that Studio text tends to contain for plain ones the
   resume font has, and drop the rest. */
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

/** Turns a role's bullets into one paragraph, as on the original resume. */
export function experienceParagraph(bullets: string[]): string {
  return bullets
    .map((b) => toPdfText(b))
    .filter(Boolean)
    .map((b) => (/[.!?]$/.test(b) ? b : `${b}.`))
    .join(" ");
}

/** The roles that go on the resume, in the About page's order. */
export function resumeRoles(
  experience: AboutPage["experience"],
): AboutPage["experience"] {
  return experience.filter(
    (item) => !item.hideOnResume && (item.role || item.organization),
  );
}

interface TextOp {
  page: number;
  text: string;
  x: number;
  y: number;
  size: number;
  font: PDFFont;
  color: ReturnType<typeof rgb>;
}

/** Lays text out down one column, moving to a new page when it runs out. */
class Column {
  ops: TextOp[] = [];
  page = 0;

  constructor(
    readonly x: number,
    readonly width: number,
    public y: number,
    readonly top: number,
  ) {}

  /** Draws wrapped text whose first baseline is `size` below the cursor. */
  text(
    value: string,
    font: PDFFont,
    size: number,
    leading: number,
    color = INK,
  ): void {
    for (const line of wrapText(toPdfText(value), font, size, this.width)) {
      if (this.y - leading < BOTTOM) {
        this.page += 1;
        this.y = this.top;
      }
      this.ops.push({
        page: this.page,
        text: line,
        x: this.x,
        y: this.y - size * 0.8,
        size,
        font,
        color,
      });
      this.y -= leading;
    }
  }

  gap(points: number): void {
    this.y -= points;
  }
}

function layoutRight(
  about: AboutPage,
  regular: PDFFont,
  light: PDFFont,
  top: number,
  scale: number,
): Column {
  const col = new Column(RIGHT_X, RIGHT_WIDTH, top, PAGE_HEIGHT - 50);
  const heading = 21 * scale;
  const title = 14.5 * scale;
  const body = 12 * scale;
  const leading = 15.8 * scale;

  const roles = resumeRoles(about.experience);
  if (roles.length > 0) {
    col.text("Experience:", regular, heading, heading * 1.25);
    col.gap(10 * scale);
    roles.forEach((item, index) => {
      if (index > 0) {
        col.gap(14 * scale);
      }
      col.text(
        [item.role, item.organization].filter(Boolean).join(" - "),
        regular,
        title,
        title * 1.2,
      );
      if (item.dates) {
        col.text(item.dates, light, body, body * 1.25, MUTED);
      }
      const paragraph = experienceParagraph(item.bullets);
      if (paragraph) {
        col.text(paragraph, light, body, leading);
      }
    });
    col.gap(18 * scale);
  }

  col.text("Education:", regular, heading, heading * 1.25);
  col.gap(10 * scale);
  for (const line of resumeEducation.degree) {
    col.text(line, regular, title, title * 1.15);
  }
  col.gap(4 * scale);
  col.text(resumeEducation.dates, light, body, body * 1.4, MUTED);
  for (const line of resumeEducation.notes) {
    col.text(line, light, body, leading);
  }
  return col;
}

function layoutLeft(regular: PDFFont, light: PDFFont, top: number): Column {
  const col = new Column(LEFT_X, LEFT_WIDTH, top, PAGE_HEIGHT - 50);
  resumeSidebar.forEach((section, sectionIndex) => {
    if (sectionIndex > 0) {
      col.gap(22);
    }
    col.text(
      section.heading,
      regular,
      sectionIndex === 0 ? 21 : 14,
      sectionIndex === 0 ? 29 : 17,
    );
    if (sectionIndex === 0) {
      col.gap(6);
    }
    section.groups.forEach((group, groupIndex) => {
      if (groupIndex > 0) {
        col.gap(group.title ? 22 : 14);
      }
      if (group.title) {
        col.text(group.title, regular, 14.5, 17);
      }
      for (const line of group.lines) {
        col.text(line, light, 12, 14.4);
      }
    });
  });
  return col;
}

export async function buildResumePdf(
  about: AboutPage,
  contact: ResumeContact,
  assets: ResumeAssets,
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  doc.setTitle(`${contact.name} Resume`);
  doc.setAuthor(contact.name);
  /* A fixed date keeps the file byte-for-byte the same between builds when
     nothing in it changed. */
  doc.setCreationDate(new Date(0));
  doc.setModificationDate(new Date(0));

  const regular = await doc.embedFont(new Uint8Array(assets.regularFont), {
    subset: true,
  });
  const light = await doc.embedFont(new Uint8Array(assets.lightFont), {
    subset: true,
  });
  const logo: PDFImage = await doc.embedPng(new Uint8Array(assets.logo));

  const columnsTop = PAGE_HEIGHT - 188;

  /* More roles than the original had: shrink the right column a little at a
     time so it still fits on one page, and only spill onto a second page
     when it would get too small to read. */
  let right = layoutRight(about, regular, light, columnsTop, 1);
  for (let scale = 0.97; right.page > 0 && scale >= 0.8; scale -= 0.03) {
    right = layoutRight(about, regular, light, columnsTop, scale);
  }
  const left = layoutLeft(regular, light, columnsTop);

  const pageCount = Math.max(left.page, right.page) + 1;
  const pages = Array.from({ length: pageCount }, () =>
    doc.addPage([PAGE_WIDTH, PAGE_HEIGHT]),
  );

  const first = pages[0];
  first.drawImage(logo, {
    x: LEFT_X,
    y: PAGE_HEIGHT - 47 - 107,
    width: 107,
    height: 107,
  });
  const name = toPdfText(contact.name);
  first.drawText(name, {
    x: 170,
    y: PAGE_HEIGHT - 94,
    size: 62,
    font: regular,
    color: INK,
  });
  first.drawText(resumeHeadline, {
    x: 171,
    y: PAGE_HEIGHT - 131,
    size: 19,
    font: regular,
    color: INK,
  });
  first.drawText(
    toPdfText(
      [contact.phone, contact.email, contact.website]
        .filter(Boolean)
        .join(" - "),
    ),
    { x: 171, y: PAGE_HEIGHT - 148, size: 11.5, font: light, color: INK },
  );

  for (const op of [...left.ops, ...right.ops]) {
    pages[op.page].drawText(op.text, {
      x: op.x,
      y: op.y,
      size: op.size,
      font: op.font,
      color: op.color,
    });
  }

  return doc.save();
}
