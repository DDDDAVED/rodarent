import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import {
  AdminMotorsClient,
  type AdminMotorItem,
} from "@/components/admin/admin-motors-client";

export const dynamic = "force-dynamic";

export default async function AdminMotorsPage() {
  const supabase = await createClient();
  const [{ data: motors }, { data: photos }, { data: users }] =
    await Promise.all([
      supabase
        .from("motorcycles")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase
        .from("motorcycle_photos")
        .select("motorcycle_id, photo_url, is_primary"),
      supabase.from("users").select("user_id, full_name"),
    ]);

  const ownerMap = new Map((users ?? []).map((u) => [u.user_id, u.full_name]));

  const items: AdminMotorItem[] = (motors ?? []).map((m) => ({
    motor: m,
    ownerName: ownerMap.get(m.owner_id) ?? "Pemilik",
    photos: (photos ?? [])
      .filter((p) => p.motorcycle_id === m.motorcycle_id)
      .sort((a, b) => Number(b.is_primary) - Number(a.is_primary))
      .map((p) => p.photo_url),
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        label="Verifikasi Armada"
        title="Antrean Verifikasi Motor"
        description="Setujui, tolak, atau nonaktifkan motor yang didaftarkan oleh pemilik."
      />
      <AdminMotorsClient items={items} />
    </div>
  );
}
