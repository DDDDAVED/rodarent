"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Search, X } from "lucide-react";
import { adminUpdateBookingStatusAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Card, Input, Select } from "@/components/ui/primitives";
import { StatusBadge } from "@/components/shared/status-badge";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { formatIndonesianDate, formatRupiah } from "@/lib/utils";
import type { BookingStatus, Database } from "@/types/database";

export interface AdminBookingItem {
  booking: Database["public"]["Tables"]["bookings"]["Row"];
  motorName: string;
  customerName: string;
  history: Database["public"]["Tables"]["booking_status_history"]["Row"][];
}

const VALID_NEXT: Record<BookingStatus, BookingStatus[]> = {
  Pending: ["Confirmed", "Cancelled"],
  Confirmed: ["Active", "Cancelled"],
  Active: ["Completed", "Cancelled"],
  Completed: [],
  Cancelled: [],
};

export function AdminBookingsClient({ items }: { items: AdminBookingItem[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [detail, setDetail] = useState<AdminBookingItem | null>(null);
  const [confirmState, setConfirmState] = useState<{
    bookingId: number;
    nextStatus: BookingStatus;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const filtered = items.filter((item) => {
    const q = search.toLowerCase();
    const matchesQ =
      !q ||
      item.motorName.toLowerCase().includes(q) ||
      item.customerName.toLowerCase().includes(q) ||
      String(item.booking.booking_id).includes(q);
    const matchesS =
      statusFilter === "ALL" || item.booking.booking_status === statusFilter;
    return matchesQ && matchesS;
  });

  async function handleConfirm() {
    if (!confirmState) return;
    setLoading(true);
    const res = await adminUpdateBookingStatusAction(
      confirmState.bookingId,
      confirmState.nextStatus
    );
    setLoading(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success(`Status pesanan diubah menjadi ${confirmState.nextStatus}.`);
    setConfirmState(null);
    setDetail(null);
    router.refresh();
  }

  return (
    <Card className="p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted" />
          <Input
            placeholder="Cari ID, motor, atau penyewa..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-full sm:w-48"
        >
          <option value="ALL">Semua Status</option>
          <option value="Pending">Pending</option>
          <option value="Confirmed">Confirmed</option>
          <option value="Active">Active</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </Select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs uppercase text-muted">
              <th className="py-2.5 pr-4">Penyewa &amp; Motor</th>
              <th className="py-2.5 pr-4">Jadwal</th>
              <th className="py-2.5 pr-4">Total</th>
              <th className="py-2.5 pr-4">Status</th>
              <th className="py-2.5">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map((item) => {
              const nextOptions = VALID_NEXT[item.booking.booking_status] ?? [];
              return (
                <tr key={item.booking.booking_id}>
                  <td className="py-3 pr-4">
                    <p className="font-bold text-ink">{item.motorName}</p>
                    <p className="text-xs text-muted">
                      {item.customerName} • {item.booking.delivery_option}
                    </p>
                  </td>
                  <td className="py-3 pr-4 text-xs text-muted">
                    {formatIndonesianDate(item.booking.start_date)} –{" "}
                    {formatIndonesianDate(item.booking.end_date)}
                  </td>
                  <td className="py-3 pr-4 font-bold text-navy">
                    {formatRupiah(item.booking.total_amount)}
                  </td>
                  <td className="py-3 pr-4">
                    <StatusBadge
                      kind="booking"
                      status={item.booking.booking_status}
                    />
                  </td>
                  <td className="py-3">
                    <div className="flex flex-wrap gap-1.5">
                      <Button
                        type="button"
                        variant="secondary"
                        size="sm"
                        onClick={() => setDetail(item)}
                      >
                        Riwayat
                      </Button>
                      {nextOptions.map((next) => (
                        <Button
                          key={next}
                          type="button"
                          variant={next === "Cancelled" ? "danger" : "outline"}
                          size="sm"
                          onClick={() =>
                            setConfirmState({
                              bookingId: item.booking.booking_id,
                              nextStatus: next,
                            })
                          }
                        >
                          &rarr; {next}
                        </Button>
                      ))}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {detail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <Card className="w-full max-w-md p-6">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-base font-extrabold text-ink">
                Riwayat Status Pesanan
              </h3>
              <button
                type="button"
                onClick={() => setDetail(null)}
                className="rounded-lg p-1 text-muted hover:bg-page-bg cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <ul className="mt-4 space-y-3 border-l-2 border-navy/20 pl-4 text-xs">
              {detail.history.map((h) => (
                <li key={h.history_id}>
                  <span className="font-bold text-ink">{h.new_status}</span>
                  <span className="ml-2 text-muted">
                    {formatIndonesianDate(h.changed_at, true)}
                  </span>
                  {h.notes && <p className="text-muted">{h.notes}</p>}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={`Ubah Status ke ${confirmState?.nextStatus}?`}
        description="Perubahan status pesanan akan dicatat dalam riwayat dan memicu aturan bisnis database."
        variant={confirmState?.nextStatus === "Cancelled" ? "danger" : "primary"}
        loading={loading}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmState(null)}
      />
    </Card>
  );
}
