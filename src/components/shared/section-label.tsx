import { cn } from "@/lib/utils";

interface SectionLabelProps {
  children: React.ReactNode;
  variant?: "light" | "dark";
  className?: string;
}

export function SectionLabel({
  children,
  variant = "light",
  className,
}: SectionLabelProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider",
        variant === "light"
          ? "bg-navy/8 text-navy border border-navy/15"
          : "bg-white/10 text-yellow border border-white/15",
        className
      )}
    >
      <span
        className={cn(
          "h-2 w-2 rounded-full",
          variant === "light" ? "bg-royal" : "bg-yellow"
        )}
      />
      {children}
    </span>
  );
}
