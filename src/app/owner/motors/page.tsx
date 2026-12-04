import Link from "next/link";
import { redirect } from "next/navigation";
import { Plus, Settings } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { Card } from "@/components/ui/primitives";
import { buttonVariants } from "@/components/ui/button";
import { cn, formatRupiah } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function OwnerMotorsPage() {
  const { user } = await getCurrentUser();
  if (!user) redirect("/login?redirect=/owner/motors");

  const supabase = await createClient();
  const { data: motors } = await supabase
    .from("motorcycles")
    .select("*")
    .eq("owner_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <PageHeader
        label="Armada Saya"
        title="Daftar Motor Saya"
        description="Kelola data motor, foto, dan ketersediaan jadwal sewa."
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

      {!motors || motors.length === 0 ? (
        <EmptyState
          title="Belum ada motor"
          description="Tambahkan motor pertama Anda untuk mulai menerima pesanan."
          actionLabel="Tambah Motor"
          actionHref="/owner/motors/new"
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {motors.map((m) => (
            <Card key={m.motorcycle_id} className="p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-base font-extrabold text-ink">
                    {m.brand} {m.model}
                  </h3>
                  <StatusBadge kind="listing" status={m.listing_status} />
                </div>
                <p className="mt-1 text-xs text-muted">
                  {m.plate_number} • {m.engine_capacity} cc • {m.transmission} •{" "}
                  {m.production_year}
                </p>
                <p className="mt-3 text-lg font-extrabold text-navy">
                  {formatRupiah(m.daily_price)}
                  <span className="text-xs font-normal text-muted"> / hari</span>
                </p>
                {m.listing_status === "Pending" && (
                  <p className="mt-2 text-xs font-medium text-amber-700">
                    Menunggu verifikasi admin sebelum tampil di katalog.
                  </p>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-border">
                <Link
                  href={`/owner/motors/${m.motorcycle_id}`}
                  className={cn(
                    buttonVariants({ variant: "outline", size: "sm" }),
                    "w-full gap-1.5"
                  )}
                >
                  <Settings className="h-4 w-4" />
                  Edit, Foto &amp; Jadwal
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
