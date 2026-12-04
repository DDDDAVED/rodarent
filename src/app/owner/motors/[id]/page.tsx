import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import { PageHeader } from "@/components/shared/page-header";
import { MotorDetailManager } from "@/components/owner/motor-detail-manager";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function OwnerMotorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const motorId = Number(id);
  if (!Number.isFinite(motorId)) notFound();

  const { user } = await getCurrentUser();
  if (!user) redirect(`/login?redirect=/owner/motors/${id}`);

  const supabase = await createClient();
  const { data: motor } = await supabase
    .from("motorcycles")
    .select("*")
    .eq("motorcycle_id", motorId)
    .eq("owner_id", user.id)
    .maybeSingle();

  if (!motor) notFound();

  const [{ data: photos }, { data: blocks }, { data: unavailableRanges }] =
    await Promise.all([
      supabase
        .from("motorcycle_photos")
        .select("*")
        .eq("motorcycle_id", motorId)
        .order("is_primary", { ascending: false }),
      supabase
        .from("motorcycle_availability")
        .select("*")
        .eq("motorcycle_id", motorId)
        .order("start_date", { ascending: true }),
      supabase.rpc("get_unavailable_ranges", { p_motorcycle_id: motorId }),
    ]);

  return (
    <div className="space-y-6">
      <PageHeader
        label="Kelola Motor"
        title={`${motor.brand} ${motor.model}`}
        description={`Plat ${motor.plate_number}`}
        actions={
          <Link
            href="/owner/motors"
            className={cn(buttonVariants({ variant: "secondary", size: "sm" }), "gap-1.5")}
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali ke Daftar
          </Link>
        }
      />

      <MotorDetailManager
        userId={user.id}
        motor={motor}
        photos={photos ?? []}
        blocks={blocks ?? []}
        unavailableRanges={unavailableRanges ?? []}
      />
    </div>
  );
}
