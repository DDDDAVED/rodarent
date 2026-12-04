import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import {
  AdminDeliveriesClient,
  type AdminDeliveryItem,
} from "@/components/admin/admin-deliveries-client";

export const dynamic = "force-dynamic";

export default async function AdminDeliveriesPage() {
  const supabase = await createClient();
  const [{ data: deliveries }, { data: bookings }, { data: addresses }, { data: users }] =
    await Promise.all([
      supabase
        .from("delivery_details")
        .select("*")
        .order("delivery_id", { ascending: false }),
      supabase.from("bookings").select("booking_id, customer_id"),
      supabase.from("user_addresses").select("address_id, label, address_detail"),
      supabase.from("users").select("user_id, full_name"),
    ]);

  const bookingMap = new Map((bookings ?? []).map((b) => [b.booking_id, b]));
  const addrMap = new Map((addresses ?? []).map((a) => [a.address_id, a]));
  const userMap = new Map((users ?? []).map((u) => [u.user_id, u.full_name]));

  const items: AdminDeliveryItem[] = (deliveries ?? []).map((d) => {
    const b = bookingMap.get(d.booking_id);
    const addr = d.address_id ? addrMap.get(d.address_id) : null;
    return {
      delivery: d,
      customerName: b ? (userMap.get(b.customer_id) ?? "Pelanggan") : "Pelanggan",
      addressText: addr ? `${addr.label} — ${addr.address_detail}` : "Alamat Pengantaran",
    };
  });

  return (
    <div className="space-y-6">
      <PageHeader
        label="Pengantaran"
        title="Manajemen Pengantaran Motor"
        description="Perbarui status pengantaran dari Pending ke On Delivery hingga Delivered."
      />
      <AdminDeliveriesClient items={items} />
    </div>
  );
}
