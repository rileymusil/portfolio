/* Each video project and photo session gets a link of its own, built from its
   title, e.g. /video/commercial/about-the-atm-midwifery-training-program-2026/.
   Two items in one list with the same title get the start of their Sanity id
   added, so every link stays unique and stays the same between builds. */

export function slugify(title: string): string {
  return title
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

export function withSlugs<T extends { id: string; title: string }>(
  items: T[],
): Array<T & { slug: string }> {
  const counts = new Map<string, number>();
  for (const item of items) {
    const base = slugify(item.title) || "project";
    counts.set(base, (counts.get(base) ?? 0) + 1);
  }
  return items.map((item) => {
    const base = slugify(item.title) || "project";
    const idPart = item.id
      .replace(/^drafts\./, "")
      .replace(/[^a-z0-9]/gi, "")
      .slice(0, 6)
      .toLowerCase();
    const slug = (counts.get(base) ?? 0) > 1 ? `${base}-${idPart}` : base;
    return { ...item, slug };
  });
}
