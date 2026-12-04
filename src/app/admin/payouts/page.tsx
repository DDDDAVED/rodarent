import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { AdminPayoutsClient } from "@/components/admin/admin-payouts-client";

export const dynamic = "force-dynamic";

export default async function AdminPayoutsPage() {
  const supabase = await createClient();
  const [{ data: earnings }, { data: payouts }, { data: users }] =
    await Promise.all([
      supabase
        .from("owner_earnings")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("owner_payouts")
        .select("*")
        .order("payout_id", { ascending: false }),
      supabase.from("users").select("user_id, full_name"),
    ]);

  const userMap = new Map((users ?? []).map((u) => [u.user_id, u.full_name]));
  const earningOwnerMap = new Map(
    (earnings ?? []).map((e) => [e.earning_id, e.owner_id])
  );

  return (
    <div className="space-y-6">
      <PageHeader
        label="Keuangan & Pencairan"
        title="Pendapatan Pemilik & Pencairan Dana"
        description="Ubah pendapatan Pending menjadi Available dan proses permintaan pencairan."
      />
      <AdminPayoutsClient
        earnings={(earnings ?? []).map((e) => ({
          earning: e,
          ownerName: userMap.get(e.owner_id) ?? "Pemilik",
        }))}
        payouts={(payouts ?? []).map((p) => {
          const ownerId = earningOwnerMap.get(p.earning_id);
          return {
            payout: p,
            ownerName: ownerId ? (userMap.get(ownerId) ?? "Pemilik") : "Pemilik",
          };
        })}
      />
    </div>
  );
}
