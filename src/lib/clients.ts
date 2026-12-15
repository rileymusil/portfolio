/* Organizations Riley has worked for, matched in a project's title or
   description so a project page can name who the work was for without every
   entry needing a separate field filled in. A "Client" set in Sanity wins. */
const CLIENTS: Array<{ name: string; match: RegExp }> = [
  {
    name: "The Kosmin Media Group",
    match: /kosmin|kingwood\.com|kingwood report/i,
  },
  { name: "Wellspring Birth Center", match: /wellspring/i },
  {
    name: "Association of Texas Midwives",
    match: /association of texas midwives|\bATM\b/,
  },
  { name: "STX Network Royal Rangers", match: /royal rangers|powwow|stxrr/i },
  {
    name: "North Central Church",
    match: /north central church|\bNC Church\b/i,
  },
  {
    name: "East Montgomery County Improvement District",
    match: /\bEMCID\b|east montgomery county improvement/i,
  },
];

export function inferClient(
  ...texts: Array<string | null | undefined>
): string {
  const haystack = texts.filter(Boolean).join(" \n ");
  return CLIENTS.find((client) => client.match.test(haystack))?.name ?? "";
}

/** Plain text of Portable Text blocks, for matching only. */
export function portableTextToPlain(blocks: unknown): string {
  if (!Array.isArray(blocks)) {
    return "";
  }
  return blocks
    .flatMap((block: unknown) => {
      const children =
        typeof block === "object" && block !== null && "children" in block
          ? (block as { children?: unknown }).children
          : null;
      return Array.isArray(children)
        ? children.map((child: unknown) =>
            typeof child === "object" && child !== null && "text" in child
              ? String((child as { text?: unknown }).text ?? "")
              : "",
          )
        : [];
    })
    .join(" ");
}
