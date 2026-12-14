"use client";

import { useEffect, useState } from "react";
import { GearCollection } from "@/components/organisms/GearCollection";
import { getGearItems } from "@/lib/sanity/queries";
import type { GearItem } from "@/lib/sanity/types";

interface LiveGearCollectionProps {
  initial: GearItem[];
}

/* Prerendered with the gear from the last build, then refreshed here so items
   added in the Studio show up without a rebuild, like the About page. */
export function LiveGearCollection({ initial }: LiveGearCollectionProps) {
  const [items, setItems] = useState<GearItem[]>(initial);

  useEffect(() => {
    let cancelled = false;
    getGearItems()
      .then((latest) => {
        if (!cancelled && JSON.stringify(latest) !== JSON.stringify(initial)) {
          setItems(latest);
        }
      })
      .catch((caught: unknown) => {
        const message =
          caught instanceof Error ? caught.message : "Unknown error";
        console.error(`Failed to refresh gear: ${message}`);
      });
    return () => {
      cancelled = true;
    };
  }, [initial]);

  return <GearCollection items={items} />;
}
