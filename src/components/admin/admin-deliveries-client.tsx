"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { adminUpdateDeliveryStatusAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/primitives";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { formatIndonesianDate, formatRupiah } from "@/lib/utils";
import type { Database, DeliveryStatus } from "@/types/database";

export interface AdminDeliveryItem {
  delivery: Database["public"]["Tables"]["delivery_details"]["Row"];
  customerName: string;
  addressText: string;
}

export function AdminDeliveriesClient({
  items,
}: {
  items: AdminDeliveryItem[];
}) {
  const router = useRouter();
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  async function handleUpdate(deliveryId: number, nextStatus: DeliveryStatus) {
    setUpdatingId(deliveryId);
    const res = await adminUpdateDeliveryStatusAction(deliveryId, nextStatus);
    setUpdatingId(null);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success(`Status pengantaran diperbarui menjadi ${nextStatus}.`);
    router.refresh();
  }

  if (items.length === 0) {
    return (
      <EmptyState
        title="Belum ada pengantaran"
        description="Pesanan dengan opsi Antar ke Lokasi akan muncul di sini."
      />
    );
  }

  return (
    <Card className="p-6">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs uppercase text-muted">
              <th className="py-2.5 pr-4">Pelanggan &amp; Alamat</th>
              <th className="py-2.5 pr-4">Jarak</th>
              <th className="py-2.5 pr-4">Biaya Antar</th>
              <th className="py-2.5 pr-4">Status</th>
              <th className="py-2.5">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {items.map(({ delivery, customerName, addressText }) => (
              <tr key={delivery.delivery_id}>
                <td className="py-3 pr-4">
                  <p className="font-bold text-ink">{customerName}</p>
                  <p className="text-xs text-muted">{addressText}</p>
                  {delivery.delivered_at && (
                    <p className="text-[11px] text-success">
                      Terkirim: {formatIndonesianDate(delivery.delivered_at, true)}
                    </p>
                  )}
                </td>
                <td className="py-3 pr-4 font-semibold">
                  {delivery.distance_km} km
                </td>
                <td className="py-3 pr-4 font-bold text-navy">
                  {formatRupiah(delivery.delivery_fee)}
                </td>
                <td className="py-3 pr-4">
                  <StatusBadge
                    kind="delivery"
                    status={delivery.delivery_status}
                  />
                </td>
                <td className="py-3">
                  <div className="flex flex-wrap gap-1.5">
                    {delivery.delivery_status === "Pending" && (
                      <Button
                        type="button"
                        variant="primary"
                        size="sm"
                        disabled={updatingId === delivery.delivery_id}
                        onClick={() =>
                          handleUpdate(delivery.delivery_id, "On Delivery")
                        }
                      >
                        Kirim Sekarang
                      </Button>
                    )}
                    {delivery.delivery_status === "On Delivery" && (
                      <Button
                        type="button"
                        variant="accent"
                        size="sm"
                        disabled={updatingId === delivery.delivery_id}
                        onClick={() =>
                          handleUpdate(delivery.delivery_id, "Delivered")
                        }
                      >
                        Tandai Terkirim
                      </Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
