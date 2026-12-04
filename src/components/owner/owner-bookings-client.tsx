"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { CheckCircle2, KeyRound, Phone, User } from "lucide-react";
import { ownerUpdateBookingStatusAction } from "@/app/owner/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/primitives";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { formatIndonesianDate, formatRupiah } from "@/lib/utils";
import type { Database } from "@/types/database";

export interface OwnerBookingItem {
  booking: Database["public"]["Tables"]["bookings"]["Row"];
  motorName: string;
  plateNumber: string;
  customerName: string;
  customerPhone: string | null;
  history: Database["public"]["Tables"]["booking_status_history"]["Row"][];
}

export function OwnerBookingsClient({
  items,
}: {
  items: OwnerBookingItem[];
}) {
  const router = useRouter();
  const [confirmState, setConfirmState] = useState<{
    bookingId: number;
    nextStatus: "Active" | "Completed";
    title: string;
    desc: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleConfirm() {
    if (!confirmState) return;
    setLoading(true);
    const res = await ownerUpdateBookingStatusAction(
      confirmState.bookingId,
      confirmState.nextStatus
    );
    setLoading(false);

    if (res.error) {
      toast.error(res.error);
      return;
    }

    toast.success(
      confirmState.nextStatus === "Active"
        ? "Motor berhasil diserahkan ke penyewa!"
        : "Pengembalian motor dikonfirmasi! Pendapatan sewa telah dicatat."
    );
    setConfirmState(null);
    router.refresh();
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="Belum ada pesanan masuk"
        description="Pesanan untuk motor Anda akan muncul di sini."
      />
    );
  }

  return (
    <div className="space-y-4">
      {items.map(({ booking, motorName, plateNumber, customerName, customerPhone, history }) => (
        <Card key={booking.booking_id} className="p-5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-base font-extrabold text-ink">
                  {motorName} ({plateNumber})
                </h3>
                <StatusBadge kind="booking" status={booking.booking_status} />
              </div>

              <p className="text-xs text-muted">
                {formatIndonesianDate(booking.start_date, true)} –{" "}
                {formatIndonesianDate(booking.end_date, true)} ({booking.rental_days}{" "}
                hari •{" "}
                {booking.delivery_option === "Delivery"
                  ? "Antar ke Lokasi"
                  : "Ambil Sendiri"}
                )
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-semibold text-navy">
                <span className="inline-flex items-center gap-1">
                  <User className="h-3.5 w-3.5" />
                  Penyewa: {customerName}
                </span>
                {customerPhone && (
                  <span className="inline-flex items-center gap-1">
                    <Phone className="h-3.5 w-3.5" />
                    {customerPhone}
                  </span>
                )}
              </div>

              {history.length > 0 && (
                <p className="text-[11px] text-muted pt-1">
                  Riwayat terakhir: {history[history.length - 1]?.new_status} (
                  {formatIndonesianDate(
                    history[history.length - 1]?.changed_at,
                    true
                  )}
                  )
                </p>
              )}
            </div>

            <div className="flex flex-col items-start gap-2 lg:items-end">
              <div className="text-left lg:text-right">
                <p className="text-xs text-muted">Subtotal Sewa</p>
                <p className="text-lg font-extrabold text-navy">
                  {formatRupiah(booking.rental_subtotal)}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {booking.booking_status === "Confirmed" && (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() =>
                      setConfirmState({
                        bookingId: booking.booking_id,
                        nextStatus: "Active",
                        title: "Serahkan Motor ke Penyewa?",
                        desc: "Pastikan penyewa sudah menerima unit dan kelengkapannya. Status sewa akan berubah menjadi Sedang Disewa.",
                      })
                    }
                    className="gap-1.5"
                  >
                    <KeyRound className="h-4 w-4" />
                    Serahkan Motor
                  </Button>
                )}

                {booking.booking_status === "Active" && (
                  <Button
                    type="button"
                    variant="accent"
                    size="sm"
                    onClick={() =>
                      setConfirmState({
                        bookingId: booking.booking_id,
                        nextStatus: "Completed",
                        title: "Konfirmasi Motor Dikembalikan?",
                        desc: "Pastikan motor telah kembali dengan baik. Status pesanan akan menjadi Selesai dan pendapatan pemilik akan dicatat.",
                      })
                    }
                    className="gap-1.5"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Motor Dikembalikan
                  </Button>
                )}
              </div>
            </div>
          </div>
        </Card>
      ))}

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title ?? ""}
        description={confirmState?.desc ?? ""}
        confirmLabel="Ya, Konfirmasi"
        variant="primary"
        loading={loading}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}
