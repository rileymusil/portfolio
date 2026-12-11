import Link from "next/link";
import { site } from "@/lib/site";
import { cn } from "@/lib/utils";

interface BookNowButtonProps {
  className?: string;
}

export function BookNowButton({ className }: BookNowButtonProps) {
  return (
    <Link
      href={site.bookNowUrl}
      className={cn(
        "border-primary text-primary hover:bg-primary hover:text-primary-foreground inline-flex items-center justify-center rounded-full border-2 bg-white px-7 py-3 font-semibold transition hover:-translate-y-0.5 hover:shadow-lg",
        className,
      )}
    >
      Book Now
    </Link>
  );
}
