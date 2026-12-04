import { Bike } from "lucide-react";

export function MotorPlaceholder({ label }: { label?: string }) {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-slate-200/70 text-slate-400">
      <Bike className="h-14 w-14 stroke-[1.5] text-navy/30" />
      {label && (
        <span className="mt-2 text-xs font-medium text-muted">{label}</span>
      )}
    </div>
  );
}
