import {
  Aperture,
  Backpack,
  Camera,
  Lightbulb,
  Mic,
  Package,
  type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  Cameras: Camera,
  Lenses: Aperture,
  Audio: Mic,
  Lighting: Lightbulb,
  Support: Backpack,
};

interface GearIconProps {
  category: string;
  className?: string;
}

/* Stands in for a gear photo that hasn't been added yet. */
export function GearIcon({ category, className }: GearIconProps) {
  const Icon = ICONS[category] ?? Package;
  return <Icon className={className} aria-hidden="true" strokeWidth={1.25} />;
}
