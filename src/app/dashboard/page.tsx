import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import { PageHeader } from "@/components/shared/page-header";
import { BecomeOwnerButton } from "@/components/shared/become-owner-button";
import {
  CustomerDashboard,
  type CustomerBookingItem,
} from "@/components/dashboard/customer-dashboard";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { user, profile, roles } = await getCurrentUser();
  if (!user || !profile) {
    redirect("/login?redirect=/dashboard");
  }

  const supabase = await createClient();
  const [{ data: bookings }, { data: addresses }] = await Promise.all([
    supabase
      .from("bookings")
      .select("*")
      .eq("customer_id", user.id)
      .order("created_at", { ascending: false }),
    supabase
      .from("user_addresses")
      .select("*")
      .eq("user_id", user.id)
      .order("is_default", { ascending: false }),
  ]);

  const bookingIds = (bookings ?? []).map((b) => b.booking_id);
  const motorIds = Array.from(
    new Set((bookings ?? []).map((b) => b.motorcycle_id))
  );

  const [
    { data: motors },
    { data: payments },
    { data: deliveries },
    { data: histories },
    { data: reviews },
  ] = await Promise.all([
    motorIds.length > 0
      ? supabase
          .from("motorcycles")
          .select("motorcycle_id, owner_id, brand, model, plate_number")
          .in("motorcycle_id", motorIds)
      : Promise.resolve({ data: [] }),
    bookingIds.length > 0
      ? supabase.from("payments").select("*").in("booking_id", bookingIds)
      : Promise.resolve({ data: [] }),
    bookingIds.length > 0
      ? supabase
          .from("delivery_details")
          .select("*")
          .in("booking_id", bookingIds)
      : Promise.resolve({ data: [] }),
    bookingIds.length > 0
      ? supabase
          .from("booking_status_history")
          .select("*")
          .in("booking_id", bookingIds)
          .order("changed_at", { ascending: true })
      : Promise.resolve({ data: [] }),
    bookingIds.length > 0
      ? supabase.from("reviews").select("*").in("booking_id", bookingIds)
      : Promise.resolve({ data: [] }),
  ]);

  const ownerIds = Array.from(
    new Set((motors ?? []).map((m) => m.owner_id))
  );
  const { data: owners } =
    ownerIds.length > 0
      ? await supabase
          .from("users")
          .select("user_id, full_name, phone_number")
          .in("user_id", ownerIds)
      : { data: [] };

  const enrichedBookings: CustomerBookingItem[] = (bookings ?? []).map((b) => {
    const motor =
      (motors ?? []).find((m) => m.motorcycle_id === b.motorcycle_id) ?? null;
    const owner = motor
      ? (owners ?? []).find((o) => o.user_id === motor.owner_id) ?? null
      : null;
    const payment =
      (payments ?? []).find((p) => p.booking_id === b.booking_id) ?? null;
    const delivery =
      (deliveries ?? []).find((d) => d.booking_id === b.booking_id) ?? null;
    const history = (histories ?? []).filter(
      (h) => h.booking_id === b.booking_id
    );
    const review =
      (reviews ?? []).find((r) => r.booking_id === b.booking_id) ?? null;

    return {
      booking: b,
      motor: motor
        ? {
            motorcycle_id: motor.motorcycle_id,
            brand: motor.brand,
            model: motor.model,
            plate_number: motor.plate_number,
          }
        : null,
      owner: owner
        ? { full_name: owner.full_name, phone_number: owner.phone_number }
        : null,
      payment,
      delivery,
      history,
      review,
    };
  });

  const isOwner = roles.includes("Owner");

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        label="Dashboard Penyewa"
        title={`Halo, ${profile.full_name}`}
        description="Kelola pesanan sewa, alamat pengantaran, dan profil akun Anda."
        actions={
          <>
            {!isOwner ? (
              <BecomeOwnerButton />
            ) : (
              <Link
                href="/owner"
                className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
              >
                Buka Dashboard Owner
              </Link>
            )}
            <Link
              href="/motor"
              className={cn(buttonVariants({ variant: "primary", size: "sm" }))}
            >
              Sewa Motor
            </Link>
          </>
        }
      />

      <div className="mt-8">
        <Suspense fallback={<div className="h-64 animate-pulse rounded-[20px] bg-white" />}>
          <CustomerDashboard
            profile={profile}
            bookings={enrichedBookings}
            addresses={addresses ?? []}
          />
        </Suspense>
      </div>
    </div>
  );
}
