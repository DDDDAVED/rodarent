"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Settings } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Card } from "@/components/ui/primitives";
import { StatusBadge } from "@/components/shared/status-badge";
import { MotorPlaceholder } from "@/components/shared/motor-placeholder";
import { EmptyState } from "@/components/shared/empty-state";
import { buttonVariants } from "@/components/ui/button";
import { cn, formatIndonesianDate, formatRupiah } from "@/lib/utils";
import type { Database } from "@/types/database";

export type OwnerMonitorItem =
  Database["public"]["Views"]["v_owner_motorcycle_status"]["Row"] & {
    primary_photo: string | null;
  };

export function OwnerMonitorList({
  motors,
}: {
  motors: OwnerMonitorItem[];
}) {
  const router = useRouter();

  useEffect(() => {
    const supabase = createClient();
    const channel = supabase
      .channel("owner-bookings-monitor")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "bookings" },
        () => {
          router.refresh();
        }
      )
      .subscribe();

    const interval = setInterval(() => {
      router.refresh();
    }, 15000);

    return () => {
      clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, [router]);

  if (motors.length === 0) {
    return (
      <EmptyState
        title="Belum ada motor terdaftar"
        description="Tambahkan motor pertama Anda untuk mulai menyewakan di RentMate Malang."
        actionLabel="Tambah Motor"
        actionHref="/owner/motors/new"
      />
    );
  }

  return (
    <div className="grid gap-4">
      {motors.map((m) => (
        <Card key={m.motorcycle_id} className="p-4 sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="relative h-20 w-28 shrink-0 overflow-hidden rounded-xl border border-border bg-slate-100">
                {m.primary_photo ? (
                  <Image
                    src={m.primary_photo}
                    alt={`${m.brand} ${m.model}`}
                    fill
                    sizes="112px"
                    className="object-cover"
                  />
                ) : (
                  <MotorPlaceholder />
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-base font-extrabold text-ink">
                    {m.brand} {m.model}
                  </h3>
                  <StatusBadge kind="rental" status={m.rental_status} />
                  {m.listing_status === "Pending" && (
                    <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-semibold text-amber-700 border border-amber-200">
                      Menunggu verifikasi admin
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs font-medium text-muted">
                  Plat: <strong className="text-ink">{m.plate_number}</strong> •{" "}
                  {formatRupiah(m.daily_price)} / hari
                </p>

                {m.active_until && (
                  <p className="mt-1.5 text-xs font-semibold text-orange-700">
                    Penyewaan aktif sampai{" "}
                    {formatIndonesianDate(m.active_until)}
                  </p>
                )}
                {!m.active_until && m.next_booking_start && (
                  <p className="mt-1.5 text-xs font-semibold text-royal">
                    Pesanan berikutnya{" "}
                    {formatIndonesianDate(m.next_booking_start)}
                  </p>
                )}
              </div>
            </div>

            <Link
              href={`/owner/motors/${m.motorcycle_id}`}
              className={cn(
                buttonVariants({ variant: "outline", size: "sm" }),
                "gap-1.5 shrink-0"
              )}
            >
              <Settings className="h-4 w-4" />
              Kelola
            </Link>
          </div>
        </Card>
      ))}
    </div>
  );
}
