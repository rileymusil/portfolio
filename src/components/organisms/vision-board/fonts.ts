import {
  Abril_Fatface,
  Bebas_Neue,
  Caveat,
  Permanent_Marker,
  Special_Elite,
} from "next/font/google";

/* Extra fonts for the vision board only, so other pages don't load them. */
export const abril = Abril_Fatface({ subsets: ["latin"], weight: "400" });
export const bebas = Bebas_Neue({ subsets: ["latin"], weight: "400" });
export const caveat = Caveat({ subsets: ["latin"], weight: "700" });
export const marker = Permanent_Marker({ subsets: ["latin"], weight: "400" });
export const typewriter = Special_Elite({ subsets: ["latin"], weight: "400" });
