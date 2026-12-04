import { cn } from "@/lib/utils";
import {
  BOOKING_STATUS_LABELS,
  DELIVERY_STATUS_LABELS,
  EARNING_STATUS_LABELS,
  LISTING_STATUS_LABELS,
  OWNER_RENTAL_STATUS_LABELS,
  PAYMENT_STATUS_LABELS,
  PAYOUT_STATUS_LABELS,
} from "@/lib/constants";
import type {
  BookingStatus,
  DeliveryStatus,
  EarningStatus,
  ListingStatus,
  OwnerRentalStatus,
  PaymentStatus,
  PayoutStatus,
} from "@/types/database";

type StatusKind =
  | "booking"
  | "listing"
  | "payment"
  | "rental"
  | "delivery"
  | "earning"
  | "payout";

interface StatusBadgeProps {
  kind: StatusKind;
  status: string;
  className?: string;
}

const STYLE_MAP: Record<string, string> = {
  // Booking
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  Confirmed: "bg-blue-50 text-royal border-blue-200",
  Active: "bg-emerald-50 text-success border-emerald-200",
  Completed: "bg-slate-100 text-ink border-slate-200",
  Cancelled: "bg-red-50 text-danger border-red-200",
  // Listing
  Inactive: "bg-slate-100 text-muted border-slate-200",
  Rejected: "bg-red-50 text-danger border-red-200",
  // Payment
  Paid: "bg-emerald-50 text-success border-emerald-200",
  Failed: "bg-red-50 text-danger border-red-200",
  Refunded: "bg-purple-50 text-purple-700 border-purple-200",
  // Owner Rental Status
  Tersedia: "bg-emerald-50 text-success border-emerald-200",
  Dipesan: "bg-blue-50 text-royal border-blue-200",
  "Sedang Disewa": "bg-orange-50 text-orange-700 border-orange-200",
  Diblokir: "bg-slate-100 text-slate-600 border-slate-200",
  "Tidak Aktif": "bg-red-50 text-danger border-red-200",
  // Delivery
  "On Delivery": "bg-blue-50 text-royal border-blue-200",
  Delivered: "bg-emerald-50 text-success border-emerald-200",
  // Earning & Payout
  Available: "bg-emerald-50 text-success border-emerald-200",
  Processed: "bg-emerald-50 text-success border-emerald-200",
};

function getLabel(kind: StatusKind, status: string): string {
  switch (kind) {
    case "booking":
      return BOOKING_STATUS_LABELS[status as BookingStatus] ?? status;
    case "listing":
      return LISTING_STATUS_LABELS[status as ListingStatus] ?? status;
    case "payment":
      return PAYMENT_STATUS_LABELS[status as PaymentStatus] ?? status;
    case "rental":
      return OWNER_RENTAL_STATUS_LABELS[status as OwnerRentalStatus] ?? status;
    case "delivery":
      return DELIVERY_STATUS_LABELS[status as DeliveryStatus] ?? status;
    case "earning":
      return EARNING_STATUS_LABELS[status as EarningStatus] ?? status;
    case "payout":
      return PAYOUT_STATUS_LABELS[status as PayoutStatus] ?? status;
    default:
      return status;
  }
}

export function StatusBadge({ kind, status, className }: StatusBadgeProps) {
  const style =
    STYLE_MAP[status] ?? "bg-slate-100 text-slate-700 border-slate-200";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap",
        style,
        className
      )}
    >
      {getLabel(kind, status)}
    </span>
  );
}
