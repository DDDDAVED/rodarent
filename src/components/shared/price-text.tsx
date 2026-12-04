import { formatRupiah, cn } from "@/lib/utils";

interface PriceTextProps {
  amount: number | null | undefined;
  suffix?: string;
  className?: string;
}

export function PriceText({ amount, suffix, className }: PriceTextProps) {
  return (
    <span className={cn("tabular-nums font-bold", className)}>
      {formatRupiah(amount)}
      {suffix ? (
        <span className="font-normal text-muted text-xs">{suffix}</span>
      ) : null}
    </span>
  );
}
