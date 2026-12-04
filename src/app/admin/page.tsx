import Link from "next/link";
import {
  Bike,
  CalendarCheck,
  Clock,
  CreditCard,
  TrendingUp,
  Truck,
  Users,
  Wallet,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { Card } from "@/components/ui/primitives";
import { formatIndonesianDate, formatRupiah } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const supabase = await createClient();

  const [{ data: stats }, { data: recentBookings }] = await Promise.all([
    supabase.rpc("admin_dashboard_stats"),
    supabase
      .from("bookings")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const s = stats ?? {};
  const gross = Number(s.gross_revenue ?? 0);
  const platform = Number(s.platform_income ?? 0);
  const delivery = Number(s.delivery_income ?? 0);
  const maxRev = Math.max(1, gross, platform, delivery);

  const statCards = [
    { label: "Total Pengguna", value: String(s.total_users ?? 0), icon: Users },
    { label: "Total Motor", value: String(s.total_motorcycles ?? 0), icon: Bike },
    {
      label: "Motor Pending",
      value: String(s.pending_motorcycles ?? 0),
      icon: Clock,
      href: "/admin/motors",
    },
    {
      label: "Total Pesanan",
      value: String(s.total_bookings ?? 0),
      icon: CalendarCheck,
    },
    {
      label: "Sewa Aktif",
      value: String(s.active_rentals ?? 0),
      icon: TrendingUp,
    },
    {
      label: "Pembayaran Pending",
      value: String(s.pending_payments ?? 0),
      icon: CreditCard,
      href: "/admin/payments",
    },
    {
      label: "Pendapatan Bruto",
      value: formatRupiah(gross),
      icon: Wallet,
    },
    {
      label: "Pendapatan Platform",
      value: formatRupiah(platform),
      icon: Wallet,
    },
    {
      label: "Pendapatan Antar",
      value: formatRupiah(delivery),
      icon: Truck,
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        label="Ringkasan Admin"
        title="Dashboard Operasional RentMate"
        description="Statistik keseluruhan platform, antrean verifikasi, dan pesanan terbaru."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((c) => {
          const inner = (
            <Card className="p-5 h-full hover:border-royal/30 transition-colors">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-muted">
                  {c.label}
                </p>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy/10 text-navy">
                  <c.icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 text-2xl font-extrabold text-ink">{c.value}</p>
            </Card>
          );
          return c.href ? (
            <Link key={c.label} href={c.href}>
              {inner}
            </Link>
          ) : (
            <div key={c.label}>{inner}</div>
          );
        })}
      </div>

      {/* Revenue Breakdown Chart */}
      <Card className="p-6">
        <h2 className="text-base font-extrabold text-ink">
          Grafik Ringkasan Pendapatan
        </h2>
        <div className="mt-4 space-y-3.5">
          {[
            { label: "Pendapatan Bruto", val: gross, color: "bg-navy" },
            { label: "Komisi Platform", val: platform, color: "bg-royal" },
            { label: "Biaya Pengantaran", val: delivery, color: "bg-yellow" },
          ].map((row) => (
            <div key={row.label}>
              <div className="flex justify-between text-xs font-semibold mb-1">
                <span className="text-ink">{row.label}</span>
                <span className="text-navy">{formatRupiah(row.val)}</span>
              </div>
              <div className="h-3 w-full overflow-hidden rounded-full bg-page-bg">
                <div
                  className={`h-full rounded-full ${row.color}`}
                  style={{ width: `${Math.max(4, (row.val / maxRev) * 100)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Recent Bookings */}
      <Card className="p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-extrabold text-ink">Pesanan Terbaru</h2>
          <Link
            href="/admin/bookings"
            className="text-xs font-bold text-royal hover:underline"
          >
            Lihat Semua
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-border text-xs uppercase text-muted">
                <th className="py-2.5 pr-4">ID</th>
                <th className="py-2.5 pr-4">Jadwal</th>
                <th className="py-2.5 pr-4">Opsi</th>
                <th className="py-2.5 pr-4">Total</th>
                <th className="py-2.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {(recentBookings ?? []).map((b) => (
                <tr key={b.booking_id}>
                  <td className="py-3 pr-4 font-mono text-xs text-muted">
                    #{b.booking_id}
                  </td>
                  <td className="py-3 pr-4 text-xs">
                    {formatIndonesianDate(b.start_date)} –{" "}
                    {formatIndonesianDate(b.end_date)}
                  </td>
                  <td className="py-3 pr-4 text-xs">{b.delivery_option}</td>
                  <td className="py-3 pr-4 font-bold text-navy">
                    {formatRupiah(b.total_amount)}
                  </td>
                  <td className="py-3">
                    <StatusBadge kind="booking" status={b.booking_status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
