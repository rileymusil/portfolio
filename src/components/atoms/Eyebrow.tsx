import { cn } from "@/lib/utils";

interface EyebrowProps {
  children: React.ReactNode;
  className?: string;
  tone?: "dark" | "light";
}

/* The small uppercase kicker above an editorial headline, with a brass rule. */
export function Eyebrow({ children, className, tone = "dark" }: EyebrowProps) {
  return (
    <p
      className={cn(
        "mb-3 flex items-center gap-3 text-[0.72rem] font-semibold tracking-[0.22em] uppercase",
        tone === "dark" ? "text-brass" : "text-[#d9c39b]",
        className,
      )}
    >
      <span className="inline-block h-px w-8 bg-current" aria-hidden="true" />
      {children}
    </p>
  );
}
