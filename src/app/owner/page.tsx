import Link from "next/link";
import { redirect } from "next/navigation";
import { Bike, Clock, Plus, Wallet } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import { PageHeader } from "@/components/shared/page-header";
import {
  OwnerMonitorList,
  type OwnerMonitorItem,
} from "@/components/owner/owner-monitor-list";
import { Card } from "@/components/ui/primitives";
import { buttonVariants } from "@/components/ui/button";
import { cn, formatRupiah } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function OwnerOverviewPage() {
  const { user } = await getCurrentUser();
  if (!user) redirect("/login?redirect=/owner");

  const supabase = await createClient();

  const [{ data: motors }, { data: earnings }] = await Promise.all([
    supabase.from("v_owner_motorcycle_status").select("*"),
    supabase
      .from("owner_earnings")
      .select("owner_income, earning_status")
      .eq("owner_id", user.id),
  ]);

  const motorList = motors ?? [];
  const motorIds = motorList.map((m) => m.motorcycle_id);

  const { data: photos } =
    motorIds.length > 0
      ? await supabase
          .from("motorcycle_photos")
          .select("motorcycle_id, photo_url, is_primary")
          .in("motorcycle_id", motorIds)
          .order("is_primary", { ascending: false })
      : { data: [] };

  const photoMap = new Map<number, string>();
  for (const p of photos ?? []) {
    if (!photoMap.has(p.motorcycle_id)) {
      photoMap.set(p.motorcycle_id, p.photo_url);
    }
  }

  const monitorItems: OwnerMonitorItem[] = motorList.map((m) => ({
    ...m,
    primary_photo: photoMap.get(m.motorcycle_id) ?? null,
  }));

  const earningList = earnings ?? [];
  const totalMotors = motorList.length;
  const activeRentals = motorList.filter(
    (m) => m.rental_status === "Sedang Disewa"
  ).length;
  const availableEarnings = earningList
    .filter((e) => e.earning_status === "Available")
    .reduce((acc, e) => acc + Number(e.owner_income), 0);
  const totalEarnings = earningList.reduce(
    (acc, e) => acc + Number(e.owner_income),
    0
  );

  const stats = [
    { label: "Total Motor", value: String(totalMotors), icon: Bike },
    { label: "Sedang Disewa", value: String(activeRentals), icon: Clock },
    {
      label: "Pendapatan Tersedia",
      value: formatRupiah(availableEarnings),
      icon: Wallet,
    },
    {
      label: "Total Pendapatan",
      value: formatRupiah(totalEarnings),
      icon: Wallet,
    },
  ];

  return (
    <div className="space-y-8">
      <PageHeader
        label="Dashboard Owner"
        title="Ringkasan Armada & Status Sewa"
        description="Pantau status seluruh motor Anda secara real-time."
        actions={
          <Link
            href="/owner/motors/new"
            className={cn(buttonVariants({ variant: "primary", size: "sm" }), "gap-1.5")}
          >
            <Plus className="h-4 w-4" />
            Tambah Motor
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Card key={s.label} className="p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-wider text-muted">
                {s.label}
              </p>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy/10 text-navy">
                <s.icon className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-3 text-2xl font-extrabold text-ink">{s.value}</p>
          </Card>
        ))}
      </div>

      <div>
        <h2 className="mb-4 text-lg font-extrabold text-ink">
          Monitoring Motor Saya
        </h2>
        <OwnerMonitorList motors={monitorItems} />
      </div>
    </div>
  );
}
