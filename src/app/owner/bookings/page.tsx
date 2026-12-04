import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import { PageHeader } from "@/components/shared/page-header";
import {
  OwnerBookingsClient,
  type OwnerBookingItem,
} from "@/components/owner/owner-bookings-client";

export const dynamic = "force-dynamic";

export default async function OwnerBookingsPage() {
  const { user } = await getCurrentUser();
  if (!user) redirect("/login?redirect=/owner/bookings");

  const supabase = await createClient();
  const { data: myMotors } = await supabase
    .from("motorcycles")
    .select("motorcycle_id, brand, model, plate_number")
    .eq("owner_id", user.id);

  const motorIds = (myMotors ?? []).map((m) => m.motorcycle_id);

  const { data: bookings } =
    motorIds.length > 0
      ? await supabase
          .from("bookings")
          .select("*")
          .in("motorcycle_id", motorIds)
          .order("created_at", { ascending: false })
      : { data: [] };

  const bookingIds = (bookings ?? []).map((b) => b.booking_id);
  const customerIds = Array.from(
    new Set((bookings ?? []).map((b) => b.customer_id))
  );

  const [{ data: customers }, { data: histories }] = await Promise.all([
    customerIds.length > 0
      ? supabase
          .from("users")
          .select("user_id, full_name, phone_number")
          .in("user_id", customerIds)
      : Promise.resolve({ data: [] }),
    bookingIds.length > 0
      ? supabase
          .from("booking_status_history")
          .select("*")
          .in("booking_id", bookingIds)
          .order("changed_at", { ascending: true })
      : Promise.resolve({ data: [] }),
  ]);

  const items: OwnerBookingItem[] = (bookings ?? []).map((b) => {
    const motor = (myMotors ?? []).find(
      (m) => m.motorcycle_id === b.motorcycle_id
    );
    const cust = (customers ?? []).find((c) => c.user_id === b.customer_id);
    const history = (histories ?? []).filter(
      (h) => h.booking_id === b.booking_id
    );

    return {
      booking: b,
      motorName: motor ? `${motor.brand} ${motor.model}` : "Motor",
      plateNumber: motor?.plate_number ?? "-",
      customerName: cust?.full_name ?? "Pelanggan",
      customerPhone: cust?.phone_number ?? null,
      history,
    };
  });

  return (
    <div className="space-y-6">
      <PageHeader
        label="Pesanan Masuk"
        title="Kelola Pesanan Motor Saya"
        description="Konfirmasi serah terima dan pengembalian motor dari penyewa."
      />
      <OwnerBookingsClient items={items} />
    </div>
  );
}
