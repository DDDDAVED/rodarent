"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import {
  adminMakeEarningAvailableAction,
  adminProcessPayoutAction,
} from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/primitives";
import { StatusBadge } from "@/components/shared/status-badge";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { formatIndonesianDate, formatRupiah } from "@/lib/utils";
import type { Database } from "@/types/database";

export interface AdminEarningItem {
  earning: Database["public"]["Tables"]["owner_earnings"]["Row"];
  ownerName: string;
}

export interface AdminPayoutItem {
  payout: Database["public"]["Tables"]["owner_payouts"]["Row"];
  ownerName: string;
}

export function AdminPayoutsClient({
  earnings,
  payouts,
}: {
  earnings: AdminEarningItem[];
  payouts: AdminPayoutItem[];
}) {
  const router = useRouter();
  const [confirmState, setConfirmState] = useState<{
    title: string;
    desc: string;
    variant: "primary" | "danger";
    action: () => Promise<void>;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  return (
    <div className="space-y-8">
      {/* Payout Requests */}
      <Card className="p-6">
        <h2 className="text-base font-extrabold text-ink mb-4">
          Permintaan Pencairan Pemilik
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase text-muted">
                <th className="py-2.5 pr-4">Pemilik</th>
                <th className="py-2.5 pr-4">Rekening Tujuan</th>
                <th className="py-2.5 pr-4">Nominal</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {payouts.map(({ payout, ownerName }) => (
                <tr key={payout.payout_id}>
                  <td className="py-3 pr-4">
                    <p className="font-bold text-ink">{ownerName}</p>
                    <p className="text-xs text-muted">
                      Earning #{payout.earning_id}
                      {payout.paid_at
                        ? ` • ${formatIndonesianDate(payout.paid_at, true)}`
                        : ""}
                    </p>
                  </td>
                  <td className="py-3 pr-4">
                    <p className="font-semibold">
                      {payout.payout_method} — {payout.account_number}
                    </p>
                    <p className="text-xs text-muted">
                      a.n. {payout.account_name}
                    </p>
                  </td>
                  <td className="py-3 pr-4 font-bold text-navy">
                    {formatRupiah(payout.payout_amount)}
                  </td>
                  <td className="py-3 pr-4">
                    <StatusBadge kind="payout" status={payout.payout_status} />
                  </td>
                  <td className="py-3">
                    {payout.payout_status === "Pending" && (
                      <div className="flex gap-1.5">
                        <Button
                          type="button"
                          variant="primary"
                          size="sm"
                          onClick={() =>
                            setConfirmState({
                              title: "Proses Pencairan Dana?",
                              desc: `Tandai pencairan ke ${ownerName} sebesar ${formatRupiah(payout.payout_amount)} sebagai Processed.`,
                              variant: "primary",
                              action: async () => {
                                const res = await adminProcessPayoutAction(
                                  payout.payout_id,
                                  "Processed"
                                );
                                if (res.error) toast.error(res.error);
                                else {
                                  toast.success("Pencairan berhasil diproses.");
                                  router.refresh();
                                }
                              },
                            })
                          }
                        >
                          Proses (Processed)
                        </Button>
                        <Button
                          type="button"
                          variant="danger"
                          size="sm"
                          onClick={() =>
                            setConfirmState({
                              title: "Tandai Pencairan Gagal?",
                              desc: "Permintaan pencairan akan ditandai Failed.",
                              variant: "danger",
                              action: async () => {
                                const res = await adminProcessPayoutAction(
                                  payout.payout_id,
                                  "Failed"
                                );
                                if (res.error) toast.error(res.error);
                                else {
                                  toast.success("Pencairan ditandai gagal.");
                                  router.refresh();
                                }
                              },
                            })
                          }
                        >
                          Gagal
                        </Button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Owner Earnings Pending -> Available */}
      <Card className="p-6">
        <h2 className="text-base font-extrabold text-ink mb-4">
          Pendapatan Pemilik (Pending &rarr; Available)
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase text-muted">
                <th className="py-2.5 pr-4">Pemilik</th>
                <th className="py-2.5 pr-4">Tanggal</th>
                <th className="py-2.5 pr-4">Pendapatan Bersih</th>
                <th className="py-2.5 pr-4">Status</th>
                <th className="py-2.5">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {earnings.map(({ earning, ownerName }) => (
                <tr key={earning.earning_id}>
                  <td className="py-3 pr-4 font-bold text-ink">{ownerName}</td>
                  <td className="py-3 pr-4 text-xs text-muted">
                    {formatIndonesianDate(earning.created_at)}
                  </td>
                  <td className="py-3 pr-4 font-bold text-navy">
                    {formatRupiah(earning.owner_income)}
                  </td>
                  <td className="py-3 pr-4">
                    <StatusBadge
                      kind="earning"
                      status={earning.earning_status}
                    />
                  </td>
                  <td className="py-3">
                    {earning.earning_status === "Pending" && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          setConfirmState({
                            title: "Aktifkan Saldo Tersedia?",
                            desc: `Ubah status pendapatan ${ownerName} sebesar ${formatRupiah(earning.owner_income)} menjadi Available.`,
                            variant: "primary",
                            action: async () => {
                              const res = await adminMakeEarningAvailableAction(
                                earning.earning_id
                              );
                              if (res.error) toast.error(res.error);
                              else {
                                toast.success(
                                  "Pendapatan sekarang berstatus Available."
                                );
                                router.refresh();
                              }
                            },
                          })
                        }
                      >
                        Jadikan Available
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title ?? ""}
        description={confirmState?.desc ?? ""}
        variant={confirmState?.variant ?? "primary"}
        loading={loading}
        onConfirm={async () => {
          if (!confirmState) return;
          setLoading(true);
          await confirmState.action();
          setLoading(false);
          setConfirmState(null);
        }}
        onCancel={() => setConfirmState(null)}
      />
    </div>
  );
}
