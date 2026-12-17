import type { AboutPressItem } from "@/lib/sanity/types";

/* The exhibit's own page, linked from the About page's exhibit section. */
export const EXHIBIT_PATH = "/about/caney-pines/";

/* Press entries about the exhibit: any that names Caney Pines, or links the
   exhibit's own article. Other press stays on the About page only. */
export function exhibitPress(
  press: AboutPressItem[],
  articleUrl: string,
): AboutPressItem[] {
  return press.filter(
    (item) =>
      (articleUrl && item.url === articleUrl) ||
      /caney pines/i.test(`${item.headline} ${item.summary} ${item.url}`),
  );
}
