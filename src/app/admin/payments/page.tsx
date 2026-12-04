import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import {
  AdminPaymentsClient,
  type AdminPaymentItem,
} from "@/components/admin/admin-payments-client";

export const dynamic = "force-dynamic";

export default async function AdminPaymentsPage() {
  const supabase = await createClient();
  const [{ data: payments }, { data: bookings }, { data: users }] =
    await Promise.all([
      supabase
        .from("payments")
        .select("*")
        .order("payment_id", { ascending: false }),
      supabase.from("bookings").select("booking_id, customer_id, total_amount"),
      supabase.from("users").select("user_id, full_name"),
    ]);

  const bookingMap = new Map(
    (bookings ?? []).map((b) => [b.booking_id, b])
  );
  const userMap = new Map((users ?? []).map((u) => [u.user_id, u.full_name]));

  const items: AdminPaymentItem[] = (payments ?? []).map((p) => {
    const b = bookingMap.get(p.booking_id);
    return {
      payment: p,
      bookingTotal: b?.total_amount ?? p.amount,
      customerName: b ? (userMap.get(b.customer_id) ?? "Pelanggan") : "Pelanggan",
    };
  });

  return (
    <div className="space-y-6">
      <PageHeader
        label="Verifikasi Pembayaran"
        title="Daftar Pembayaran"
        description="Verifikasi pembayaran masuk. Menandai Lunas (Paid) otomatis mengonfirmasi pesanan."
      />
      <AdminPaymentsClient items={items} />
    </div>
  );
}
