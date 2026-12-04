"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Banknote, Wallet } from "lucide-react";
import { requestPayoutAction } from "@/app/owner/actions";
import { Button } from "@/components/ui/button";
import { Card, Input, Label } from "@/components/ui/primitives";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { formatIndonesianDate, formatRupiah } from "@/lib/utils";
import type { Database } from "@/types/database";

type EarningRow = Database["public"]["Tables"]["owner_earnings"]["Row"];
type PayoutRow = Database["public"]["Tables"]["owner_payouts"]["Row"];

interface OwnerEarningsClientProps {
  earnings: (EarningRow & { motorName: string; hasPayout: boolean })[];
  payouts: PayoutRow[];
}

export function OwnerEarningsClient({
  earnings,
  payouts,
}: OwnerEarningsClientProps) {
  const router = useRouter();
  const [selectedEarning, setSelectedEarning] = useState<
    (EarningRow & { motorName: string }) | null
  >(null);
  const [payoutMethod, setPayoutMethod] = useState("Bank Transfer");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const pendingTotal = earnings
    .filter((e) => e.earning_status === "Pending")
    .reduce((acc, e) => acc + Number(e.owner_income), 0);

  const availableTotal = earnings
    .filter((e) => e.earning_status === "Available")
    .reduce((acc, e) => acc + Number(e.owner_income), 0);

  const paidTotal = earnings
    .filter((e) => e.earning_status === "Paid")
    .reduce((acc, e) => acc + Number(e.owner_income), 0);

  const motorIncomeMap = new Map<string, number>();
  for (const e of earnings) {
    motorIncomeMap.set(
      e.motorName,
      (motorIncomeMap.get(e.motorName) ?? 0) + Number(e.owner_income)
    );
  }
  const motorIncomeList = Array.from(motorIncomeMap.entries()).map(
    ([name, total]) => ({ name, total })
  );
  const maxMotorIncome = Math.max(1, ...motorIncomeList.map((m) => m.total));

  async function handleRequestPayout(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedEarning) return;
    setSubmitting(true);
    const res = await requestPayoutAction({
      earning_id: selectedEarning.earning_id,
      payout_amount: Number(selectedEarning.owner_income),
      payout_method: payoutMethod,
      account_number: accountNumber,
      account_name: accountName,
    });
    setSubmitting(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Permintaan pencairan dana berhasil dikirim ke admin!");
    setSelectedEarning(null);
    setAccountNumber("");
    setAccountName("");
    router.refresh();
  }

  return (
    <div className="space-y-8">
      {/* Totals */}
      <div className="grid gap-4 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-muted">
            Tertunda (Pending)
          </p>
          <p className="mt-2 text-2xl font-extrabold text-amber-600">
            {formatRupiah(pendingTotal)}
          </p>
        </Card>
        <Card className="p-5 border-emerald-200 bg-emerald-50/40">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-success">
              Tersedia Dicairkan
            </p>
            <Wallet className="h-4 w-4 text-success" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-ink">
            {formatRupiah(availableTotal)}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs font-bold uppercase tracking-wider text-muted">
            Sudah Dicairkan (Paid)
          </p>
          <p className="mt-2 text-2xl font-extrabold text-navy">
            {formatRupiah(paidTotal)}
          </p>
        </Card>
      </div>

      {/* Payout Form */}
      {selectedEarning && (
        <Card className="p-6 max-w-xl border-navy/20">
          <h3 className="text-base font-extrabold text-ink">
            Ajukan Pencairan ({selectedEarning.motorName} —{" "}
            {formatRupiah(selectedEarning.owner_income)})
          </h3>
          <form onSubmit={handleRequestPayout} className="mt-4 space-y-3.5">
            <div>
              <Label htmlFor="payoutMethod">Metode / Nama Bank</Label>
              <Input
                id="payoutMethod"
                required
                placeholder="Contoh: Bank BCA / Bank BRI"
                value={payoutMethod}
                onChange={(e) => setPayoutMethod(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="accNum">Nomor Rekening</Label>
              <Input
                id="accNum"
                required
                placeholder="1234567890"
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="accName">Nama Pemilik Rekening</Label>
              <Input
                id="accName"
                required
                placeholder="Sesuai buku tabungan"
                value={accountName}
                onChange={(e) => setAccountName(e.target.value)}
              />
            </div>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setSelectedEarning(null)}
              >
                Batal
              </Button>
              <Button type="submit" size="sm" disabled={submitting}>
                {submitting ? "Mengirim..." : "Kirim Permintaan Cairkan"}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* Per-Motor Income Chart */}
      {motorIncomeList.length > 0 && (
        <Card className="p-6">
          <h2 className="text-base font-extrabold text-ink">
            Pendapatan per Motor
          </h2>
          <div className="mt-4 space-y-3">
            {motorIncomeList.map((m) => (
              <div key={m.name}>
                <div className="flex justify-between text-xs font-semibold mb-1">
                  <span className="text-ink">{m.name}</span>
                  <span className="text-navy">{formatRupiah(m.total)}</span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-page-bg">
                  <div
                    className="h-full rounded-full bg-royal transition-all"
                    style={{
                      width: `${Math.max(6, (m.total / maxMotorIncome) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Earnings Table */}
      <Card className="p-6">
        <h2 className="text-base font-extrabold text-ink mb-4">
          Rincian Pendapatan Sewa
        </h2>
        {earnings.length === 0 ? (
          <EmptyState
            title="Belum ada pendapatan"
            description="Pendapatan otomatis tercatat saat pesanan berstatus Selesai."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs uppercase text-muted">
                  <th className="py-2.5 pr-4">Tanggal</th>
                  <th className="py-2.5 pr-4">Motor</th>
                  <th className="py-2.5 pr-4">Bruto</th>
                  <th className="py-2.5 pr-4">Komisi (10%)</th>
                  <th className="py-2.5 pr-4">Bersih</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {earnings.map((e) => (
                  <tr key={e.earning_id}>
                    <td className="py-3 pr-4 text-xs text-muted">
                      {formatIndonesianDate(e.created_at)}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-ink">
                      {e.motorName}
                    </td>
                    <td className="py-3 pr-4">
                      {formatRupiah(e.rental_income)}
                    </td>
                    <td className="py-3 pr-4 text-danger">
                      -{formatRupiah(e.platform_fee)}
                    </td>
                    <td className="py-3 pr-4 font-bold text-navy">
                      {formatRupiah(e.owner_income)}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge kind="earning" status={e.earning_status} />
                    </td>
                    <td className="py-3">
                      {e.earning_status === "Available" && !e.hasPayout && (
                        <Button
                          type="button"
                          variant="accent"
                          size="sm"
                          onClick={() => setSelectedEarning(e)}
                          className="gap-1"
                        >
                          <Banknote className="h-3.5 w-3.5" />
                          Cairkan
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Payout History */}
      <Card className="p-6">
        <h2 className="text-base font-extrabold text-ink mb-4">
          Riwayat Pencairan Dana
        </h2>
        {payouts.length === 0 ? (
          <p className="text-sm text-muted">Belum ada riwayat pencairan.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-border text-xs uppercase text-muted">
                  <th className="py-2.5 pr-4">ID Earning</th>
                  <th className="py-2.5 pr-4">Metode &amp; Rekening</th>
                  <th className="py-2.5 pr-4">Nominal</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5">Tanggal Dibayar</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {payouts.map((p) => (
                  <tr key={p.payout_id}>
                    <td className="py-3 pr-4 text-xs font-mono text-muted">
                      #{p.earning_id}
                    </td>
                    <td className="py-3 pr-4">
                      <p className="font-semibold text-ink">
                        {p.payout_method} — {p.account_number}
                      </p>
                      <p className="text-xs text-muted">a.n. {p.account_name}</p>
                    </td>
                    <td className="py-3 pr-4 font-bold text-navy">
                      {formatRupiah(p.payout_amount)}
                    </td>
                    <td className="py-3 pr-4">
                      <StatusBadge kind="payout" status={p.payout_status} />
                    </td>
                    <td className="py-3 text-xs text-muted">
                      {p.paid_at ? formatIndonesianDate(p.paid_at, true) : "-"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
