import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import { PageHeader } from "@/components/shared/page-header";
import { OwnerEarningsClient } from "@/components/owner/owner-earnings-client";

export const dynamic = "force-dynamic";

export default async function OwnerEarningsPage() {
  const { user } = await getCurrentUser();
  if (!user) redirect("/login?redirect=/owner/earnings");

  const supabase = await createClient();

  const [{ data: earnings }, { data: payouts }, { data: motors }] =
    await Promise.all([
      supabase
        .from("owner_earnings")
        .select("*")
        .eq("owner_id", user.id)
        .order("created_at", { ascending: false }),
      supabase
        .from("owner_payouts")
        .select("*")
        .order("payout_id", { ascending: false }),
      supabase
        .from("motorcycles")
        .select("motorcycle_id, brand, model")
        .eq("owner_id", user.id),
    ]);

  const bookingIds = Array.from(
    new Set((earnings ?? []).map((e) => e.booking_id))
  );
  const { data: bookings } =
    bookingIds.length > 0
      ? await supabase
          .from("bookings")
          .select("booking_id, motorcycle_id")
          .in("booking_id", bookingIds)
      : { data: [] };

  const motorMap = new Map(
    (motors ?? []).map((m) => [m.motorcycle_id, `${m.brand} ${m.model}`])
  );
  const bookingMotorMap = new Map(
    (bookings ?? []).map((b) => [b.booking_id, b.motorcycle_id])
  );
  const payoutEarningIds = new Set((payouts ?? []).map((p) => p.earning_id));

  const enrichedEarnings = (earnings ?? []).map((e) => {
    const motorId = bookingMotorMap.get(e.booking_id);
    return {
      ...e,
      motorName: motorId ? (motorMap.get(motorId) ?? "Motor") : "Motor",
      hasPayout: payoutEarningIds.has(e.earning_id),
    };
  });

  return (
    <div className="space-y-6">
      <PageHeader
        label="Pendapatan"
        title="Pendapatan & Pencairan Dana"
        description="Pantau komisi, saldo tersedia, dan ajukan pencairan ke rekening Anda."
      />
      <OwnerEarningsClient
        earnings={enrichedEarnings}
        payouts={payouts ?? []}
      />
    </div>
  );
}
