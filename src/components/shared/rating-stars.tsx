import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface RatingStarsProps {
  rating: number | null | undefined;
  reviewCount?: number | null;
  size?: "sm" | "md";
  showCount?: boolean;
  className?: string;
}

export function RatingStars({
  rating,
  reviewCount,
  size = "sm",
  showCount = true,
  className,
}: RatingStarsProps) {
  const val = Number(rating ?? 0);
  const iconSize = size === "sm" ? "h-4 w-4" : "h-5 w-5";

  return (
    <div className={cn("inline-flex items-center gap-1.5", className)}>
      <Star
        className={cn(iconSize, "fill-yellow text-yellow shrink-0")}
        aria-hidden="true"
      />
      <span className="text-sm font-bold text-ink">
        {val > 0 ? val.toFixed(1) : "Baru"}
      </span>
      {showCount && typeof reviewCount === "number" && (
        <span className="text-xs text-muted">({reviewCount} ulasan)</span>
      )}
    </div>
  );
}
