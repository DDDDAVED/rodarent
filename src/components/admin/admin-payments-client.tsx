"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { adminVerifyPaymentAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Card, Select } from "@/components/ui/primitives";
import { StatusBadge } from "@/components/shared/status-badge";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { formatIndonesianDate, formatRupiah } from "@/lib/utils";
import type { Database, PaymentStatus } from "@/types/database";

export interface AdminPaymentItem {
  payment: Database["public"]["Tables"]["payments"]["Row"];
  bookingTotal: number;
  customerName: string;
}

export function AdminPaymentsClient({ items }: { items: AdminPaymentItem[] }) {
  const router = useRouter();
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [confirmState, setConfirmState] = useState<{
    paymentId: number;
    status: PaymentStatus;
    title: string;
    desc: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const filtered = items.filter(
    (i) => statusFilter === "ALL" || i.payment.payment_status === statusFilter
  );

  async function handleConfirm() {
    if (!confirmState) return;
    setLoading(true);
    const res = await adminVerifyPaymentAction(
      confirmState.paymentId,
      confirmState.status
    );
    setLoading(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success(`Status pembayaran diubah menjadi ${confirmState.status}.`);
    setConfirmState(null);
    router.refresh();
  }

  return (
    <Card className="p-6 space-y-4">
      <div className="flex justify-end">
        <Select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="w-48"
        >
          <option value="ALL">Semua Status</option>
          <option value="Pending">Pending</option>
          <option value="Paid">Paid</option>
          <option value="Failed">Failed</option>
          <option value="Refunded">Refunded</option>
        </Select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs uppercase text-muted">
              <th className="py-2.5 pr-4">Pelanggan &amp; Metode</th>
              <th className="py-2.5 pr-4">Nominal Bayar</th>
              <th className="py-2.5 pr-4">Total Tagihan</th>
              <th className="py-2.5 pr-4">Status</th>
              <th className="py-2.5">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.map(({ payment, bookingTotal, customerName }) => (
              <tr key={payment.payment_id}>
                <td className="py-3 pr-4">
                  <p className="font-bold text-ink">{customerName}</p>
                  <p className="text-xs text-muted">
                    {payment.payment_method} •{" "}
                    {payment.paid_at
                      ? formatIndonesianDate(payment.paid_at, true)
                      : "Belum dibayar"}
                  </p>
                </td>
                <td className="py-3 pr-4 font-bold text-navy">
                  {formatRupiah(payment.amount)}
                </td>
                <td className="py-3 pr-4 text-muted">
                  {formatRupiah(bookingTotal)}
                </td>
                <td className="py-3 pr-4">
                  <StatusBadge kind="payment" status={payment.payment_status} />
                </td>
                <td className="py-3">
                  <div className="flex flex-wrap gap-1.5">
                    {payment.payment_status !== "Paid" && (
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        onClick={() =>
                          setConfirmState({
                            paymentId: payment.payment_id,
                            status: "Paid",
                            title: "Tandai Pembayaran Lunas (Paid)?",
                            desc: "Pesanan terkait akan otomatis dikonfirmasi (Confirmed).",
                          })
                        }
                      >
                        Verifikasi (Paid)
                      </Button>
                    )}
                    {payment.payment_status === "Pending" && (
                      <Button
                        type="button"
                        variant="danger"
                        size="sm"
                        onClick={() =>
                          setConfirmState({
                            paymentId: payment.payment_id,
                            status: "Failed",
                            title: "Tandai Pembayaran Gagal?",
                            desc: "Pembayaran akan ditandai Failed.",
                          })
                        }
                      >
                        Tolak (Failed)
                      </Button>
                    )}
                    {payment.payment_status === "Paid" && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setConfirmState({
                            paymentId: payment.payment_id,
                            status: "Refunded",
                            title: "Tandai Refund?",
                            desc: "Status pembayaran akan diubah menjadi Refunded.",
                          })
                        }
                      >
                        Refund
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title ?? ""}
        description={confirmState?.desc ?? ""}
        variant={confirmState?.status === "Paid" ? "primary" : "danger"}
        loading={loading}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmState(null)}
      />
    </Card>
  );
}
