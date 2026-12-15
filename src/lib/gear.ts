export const GEAR_CATEGORIES = [
  "Cameras",
  "Lenses",
  "Audio",
  "Lighting",
  "Support",
  "Other",
] as const;

export type GearCategory = (typeof GEAR_CATEGORIES)[number];

export function isGearCategory(value: unknown): value is GearCategory {
  return (
    typeof value === "string" &&
    (GEAR_CATEGORIES as readonly string[]).includes(value)
  );
}
