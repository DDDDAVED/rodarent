"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Check, Search, XCircle } from "lucide-react";
import { adminSetMotorStatusAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Card, Input, Select } from "@/components/ui/primitives";
import { StatusBadge } from "@/components/shared/status-badge";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { MotorPlaceholder } from "@/components/shared/motor-placeholder";
import { formatRupiah } from "@/lib/utils";
import type { Database, ListingStatus } from "@/types/database";

export interface AdminMotorItem {
  motor: Database["public"]["Tables"]["motorcycles"]["Row"];
  ownerName: string;
  photos: string[];
}

export function AdminMotorsClient({ items }: { items: AdminMotorItem[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [confirmState, setConfirmState] = useState<{
    motorcycleId: number;
    status: ListingStatus;
    title: string;
    desc: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const sorted = [...items].sort((a, b) => {
    if (a.motor.listing_status === "Pending" && b.motor.listing_status !== "Pending")
      return -1;
    if (a.motor.listing_status !== "Pending" && b.motor.listing_status === "Pending")
      return 1;
    return 0;
  });

  const filtered = sorted.filter((item) => {
    const q = search.toLowerCase();
    const matchesQ =
      !q ||
      item.motor.brand.toLowerCase().includes(q) ||
      item.motor.model.toLowerCase().includes(q) ||
      item.motor.plate_number.toLowerCase().includes(q) ||
      item.ownerName.toLowerCase().includes(q);
    const matchesStatus =
      statusFilter === "ALL" || item.motor.listing_status === statusFilter;
    return matchesQ && matchesStatus;
  });

  async function handleConfirm() {
    if (!confirmState) return;
    setLoading(true);
    const res = await adminSetMotorStatusAction(
      confirmState.motorcycleId,
      confirmState.status
    );
    setLoading(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success(`Status motor diperbarui menjadi ${confirmState.status}.`);
    setConfirmState(null);
    router.refresh();
  }

  return (
    <div className="space-y-4">
      <Card className="p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted" />
          <Input
            placeholder="Cari motor, plat, atau pemilik..."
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
          <option value="Active">Active</option>
          <option value="Rejected">Rejected</option>
          <option value="Inactive">Inactive</option>
        </Select>
      </Card>

      <div className="grid gap-4">
        {filtered.map(({ motor, ownerName, photos }) => (
          <Card key={motor.motorcycle_id} className="p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                <div className="relative h-24 w-32 shrink-0 overflow-hidden rounded-xl border border-border bg-slate-100">
                  {photos[0] ? (
                    <Image
                      src={photos[0]}
                      alt={`${motor.brand} ${motor.model}`}
                      fill
                      sizes="128px"
                      className="object-cover"
                    />
                  ) : (
                    <MotorPlaceholder />
                  )}
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-extrabold text-ink">
                      {motor.brand} {motor.model}
                    </h3>
                    <StatusBadge kind="listing" status={motor.listing_status} />
                  </div>
                  <p className="mt-1 text-xs text-muted">
                    Plat: <strong className="text-ink">{motor.plate_number}</strong>{" "}
                    • {motor.engine_capacity} cc • {motor.transmission} •{" "}
                    {motor.production_year}
                  </p>
                  <p className="mt-1 text-xs text-muted">
                    Pemilik: <strong className="text-ink">{ownerName}</strong> •{" "}
                    <strong className="text-navy">
                      {formatRupiah(motor.daily_price)}/hari
                    </strong>{" "}
                    • {photos.length} foto
                  </p>
                  {motor.description && (
                    <p className="mt-1 text-xs text-muted line-clamp-2">
                      {motor.description}
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {motor.listing_status !== "Active" && (
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() =>
                      setConfirmState({
                        motorcycleId: motor.motorcycle_id,
                        status: "Active",
                        title: "Setujui Motor?",
                        desc: `${motor.brand} ${motor.model} (${motor.plate_number}) akan tampil di katalog publik.`,
                      })
                    }
                    className="gap-1.5"
                  >
                    <Check className="h-4 w-4" />
                    Setujui
                  </Button>
                )}
                {motor.listing_status !== "Rejected" && (
                  <Button
                    type="button"
                    variant="danger"
                    size="sm"
                    onClick={() =>
                      setConfirmState({
                        motorcycleId: motor.motorcycle_id,
                        status: "Rejected",
                        title: "Tolak Motor?",
                        desc: `Pengajuan motor ${motor.brand} ${motor.model} akan ditolak.`,
                      })
                    }
                    className="gap-1.5"
                  >
                    <XCircle className="h-4 w-4" />
                    Tolak
                  </Button>
                )}
                {motor.listing_status === "Active" && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setConfirmState({
                        motorcycleId: motor.motorcycle_id,
                        status: "Inactive",
                        title: "Nonaktifkan Motor?",
                        desc: `Motor ${motor.brand} ${motor.model} akan disembunyikan dari katalog.`,
                      })
                    }
                  >
                    Nonaktifkan
                  </Button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title ?? ""}
        description={confirmState?.desc ?? ""}
        variant={confirmState?.status === "Active" ? "primary" : "danger"}
        loading={loading}
        onConfirm={handleConfirm}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}
