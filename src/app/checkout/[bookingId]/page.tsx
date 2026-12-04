import { notFound, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import { PageHeader } from "@/components/shared/page-header";
import { CheckoutClient } from "@/components/checkout/checkout-client";

export const dynamic = "force-dynamic";

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ bookingId: string }>;
}) {
  const { bookingId } = await params;
  const numericBookingId = Number(bookingId);
  if (!Number.isFinite(numericBookingId)) {
    notFound();
  }

  const { user } = await getCurrentUser();
  if (!user) {
    redirect(`/login?redirect=/checkout/${bookingId}`);
  }

  const supabase = await createClient();
  const { data: booking } = await supabase
    .from("bookings")
    .select("*")
    .eq("booking_id", numericBookingId)
    .maybeSingle();

  if (!booking) {
    notFound();
  }

  const [{ data: motor }, { data: payment }] = await Promise.all([
    supabase
      .from("motorcycles")
      .select("brand, model")
      .eq("motorcycle_id", booking.motorcycle_id)
      .maybeSingle(),
    supabase
      .from("payments")
      .select("*")
      .eq("booking_id", numericBookingId)
      .order("payment_id", { ascending: false })
      .limit(1)
      .maybeSingle(),
  ]);

  const motorName = motor ? `${motor.brand} ${motor.model}` : "Motor Sewa";

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        label="Checkout Pembayaran"
        title="Selesaikan Pembayaran"
        description={`ID Pesanan: #${booking.booking_id}`}
      />
      <div className="mt-8">
        <CheckoutClient
          booking={booking}
          motorName={motorName}
          initialPayment={payment ?? null}
        />
      </div>
    </div>
  );
}
