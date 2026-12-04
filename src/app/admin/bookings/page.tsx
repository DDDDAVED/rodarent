import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import {
  AdminBookingsClient,
  type AdminBookingItem,
} from "@/components/admin/admin-bookings-client";

export const dynamic = "force-dynamic";

export default async function AdminBookingsPage() {
  const supabase = await createClient();
  const [{ data: bookings }, { data: motors }, { data: users }, { data: histories }] =
    await Promise.all([
      supabase
        .from("bookings")
        .select("*")
        .order("created_at", { ascending: false }),
      supabase.from("motorcycles").select("motorcycle_id, brand, model"),
      supabase.from("users").select("user_id, full_name"),
      supabase
        .from("booking_status_history")
        .select("*")
        .order("changed_at", { ascending: true }),
    ]);

  const motorMap = new Map(
    (motors ?? []).map((m) => [m.motorcycle_id, `${m.brand} ${m.model}`])
  );
  const userMap = new Map((users ?? []).map((u) => [u.user_id, u.full_name]));

  const items: AdminBookingItem[] = (bookings ?? []).map((b) => ({
    booking: b,
    motorName: motorMap.get(b.motorcycle_id) ?? "Motor",
    customerName: userMap.get(b.customer_id) ?? "Pelanggan",
    history: (histories ?? []).filter((h) => h.booking_id === b.booking_id),
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        label="Manajemen Pesanan"
        title="Semua Pesanan Sewa"
        description="Pantau dan ubah status pesanan sesuai transisi yang valid."
      />
      <AdminBookingsClient items={items} />
    </div>
  );
}
