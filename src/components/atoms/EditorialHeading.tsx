import { Eyebrow } from "@/components/atoms/Eyebrow";
import { cn } from "@/lib/utils";

interface EditorialHeadingProps {
  eyebrow?: string;
  title: React.ReactNode;
  id?: string;
  className?: string;
  tone?: "dark" | "light";
}

export function EditorialHeading({
  eyebrow,
  title,
  id,
  className,
  tone = "dark",
}: EditorialHeadingProps) {
  return (
    <div className={cn("mb-8", className)}>
      {eyebrow ? <Eyebrow tone={tone}>{eyebrow}</Eyebrow> : null}
      <h2
        id={id}
        className={cn(
          "font-serif text-[2rem] leading-[1.15] font-bold md:text-[2.6rem]",
          tone === "dark" ? "text-primary" : "text-white",
        )}
      >
        {title}
      </h2>
    </div>
  );
}
