"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Banknote,
  CheckCircle2,
  Clock,
  CreditCard,
  QrCode,
  RefreshCw,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { submitPaymentAction } from "@/app/motor/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/primitives";
import { StatusBadge } from "@/components/shared/status-badge";
import { PAYMENT_INSTRUCTIONS } from "@/lib/constants";
import { cn, formatIndonesianDate, formatRupiah } from "@/lib/utils";
import type { Database, PaymentMethod } from "@/types/database";

type BookingRow = Database["public"]["Tables"]["bookings"]["Row"];
type PaymentRow = Database["public"]["Tables"]["payments"]["Row"];

interface CheckoutClientProps {
  booking: BookingRow;
  motorName: string;
  initialPayment: PaymentRow | null;
}

const METHODS: { id: PaymentMethod; label: string; icon: typeof CreditCard }[] = [
  { id: "Transfer", label: "Transfer Bank", icon: CreditCard },
  { id: "QRIS", label: "QRIS", icon: QrCode },
  { id: "Cash", label: "Tunai (Cash)", icon: Banknote },
];

export function CheckoutClient({
  booking,
  motorName,
  initialPayment,
}: CheckoutClientProps) {
  const router = useRouter();
  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>(
    initialPayment?.payment_method ?? "Transfer"
  );
  const [payment, setPayment] = useState<PaymentRow | null>(initialPayment);
  const [bookingStatus, setBookingStatus] = useState(booking.booking_status);
  const [submitting, setSubmitting] = useState(false);

  // Realtime + 10s polling fallback
  useEffect(() => {
    const supabase = createClient();

    async function refreshStatus() {
      const [{ data: b }, { data: p }] = await Promise.all([
        supabase
          .from("bookings")
          .select("booking_status")
          .eq("booking_id", booking.booking_id)
          .maybeSingle(),
        supabase
          .from("payments")
          .select("*")
          .eq("booking_id", booking.booking_id)
          .order("payment_id", { ascending: false })
          .limit(1)
          .maybeSingle(),
      ]);

      if (b) setBookingStatus(b.booking_status);
      if (p) setPayment(p);
    }

    const channel = supabase
      .channel(`checkout-${booking.booking_id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "payments",
          filter: `booking_id=eq.${booking.booking_id}`,
        },
        () => {
          refreshStatus();
          router.refresh();
        }
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "bookings",
          filter: `booking_id=eq.${booking.booking_id}`,
        },
        () => {
          refreshStatus();
          router.refresh();
        }
      )
      .subscribe();

    const interval = setInterval(refreshStatus, 10000);

    return () => {
      clearInterval(interval);
      supabase.removeChannel(channel);
    };
  }, [booking.booking_id, router]);

  async function handleSubmitPayment() {
    setSubmitting(true);
    const res = await submitPaymentAction({
      bookingId: booking.booking_id,
      paymentMethod: selectedMethod,
      amount: booking.total_amount,
    });
    setSubmitting(false);

    if (res.error || !res.payment) {
      toast.error(res.error ?? "Gagal mengirim konfirmasi pembayaran.");
      return;
    }

    setPayment(res.payment);
    toast.success("Pembayaran tercatat! Menunggu verifikasi admin.");
    router.refresh();
  }

  const instructions = PAYMENT_INSTRUCTIONS[selectedMethod];
  const isPaid = payment?.payment_status === "Paid" || bookingStatus === "Confirmed";

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      {/* Left: Payment Method & Instructions */}
      <div className="space-y-6 lg:col-span-7">
        {isPaid ? (
          <Card className="border-emerald-200 bg-emerald-50/70 p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-success text-white">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-xl font-extrabold text-ink">
                  Pembayaran Terverifikasi!
                </h2>
                <p className="mt-1 text-sm text-muted">
                  Pesanan Anda telah dikonfirmasi. Anda dapat memantau detail
                  serah terima motor di Dashboard.
                </p>
                <div className="mt-5">
                  <Link
                    href="/dashboard"
                    className={cn(buttonVariants({ variant: "primary", size: "md" }))}
                  >
                    Ke Dashboard Saya
                  </Link>
                </div>
              </div>
            </div>
          </Card>
        ) : payment && payment.payment_status === "Pending" ? (
          <Card className="border-amber-200 bg-amber-50/70 p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-yellow text-deep-navy">
                <Clock className="h-6 w-6" />
              </div>
              <div className="flex-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-xl font-extrabold text-ink">
                    Menunggu Verifikasi Admin
                  </h2>
                  <StatusBadge kind="payment" status={payment.payment_status} />
                </div>
                <p className="mt-1.5 text-sm text-muted">
                  Permintaan pembayaran via{" "}
                  <strong className="text-ink">{payment.payment_method}</strong>{" "}
                  sebesar{" "}
                  <strong className="text-navy">
                    {formatRupiah(payment.amount)}
                  </strong>{" "}
                  sudah diterima. Halaman ini akan diperbarui otomatis setelah
                  admin memverifikasi.
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => router.refresh()}
                    className="gap-1.5"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Cek Status
                  </Button>
                  <Link
                    href="/dashboard"
                    className={cn(
                      buttonVariants({ variant: "outline", size: "sm" })
                    )}
                  >
                    Lihat di Dashboard
                  </Link>
                </div>
              </div>
            </div>
          </Card>
        ) : (
          <Card className="p-6 sm:p-8">
            <h2 className="text-lg font-extrabold text-ink">
              Pilih Metode Pembayaran
            </h2>
            <p className="mt-1 text-sm text-muted">
              Pilih metode yang paling nyaman, ikuti instruksi, lalu konfirmasi.
            </p>

            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              {METHODS.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMethod(m.id)}
                  className={`flex flex-col items-center justify-center gap-2 rounded-[16px] border p-4 text-sm font-bold transition-all cursor-pointer ${
                    selectedMethod === m.id
                      ? "border-navy bg-navy text-white shadow-sm"
                      : "border-border bg-white text-ink hover:bg-page-bg"
                  }`}
                >
                  <m.icon className="h-5 w-5" />
                  <span>{m.label}</span>
                </button>
              ))}
            </div>

            <div className="mt-6 rounded-[16px] border border-border bg-page-bg p-5">
              <h3 className="text-base font-bold text-navy">
                {instructions.title}
              </h3>
              <p className="mt-1 text-xs text-muted">{instructions.subtitle}</p>

              <div className="mt-4 rounded-xl border border-border bg-white p-4">
                <p className="text-xs font-semibold text-muted">
                  {instructions.accountLabel}
                </p>
                <p className="mt-0.5 text-lg font-extrabold text-ink">
                  {instructions.accountValue}
                </p>
                <p className="text-xs text-muted">
                  a.n. {instructions.accountHolder}
                </p>
              </div>

              <ul className="mt-4 space-y-1.5 text-xs text-muted">
                {instructions.notes.map((n, idx) => (
                  <li key={idx}>• {n}</li>
                ))}
              </ul>
            </div>

            <Button
              type="button"
              variant="accent"
              size="lg"
              onClick={handleSubmitPayment}
              disabled={submitting}
              className="mt-6 w-full"
            >
              {submitting
                ? "Mengirim Konfirmasi..."
                : `Konfirmasi Pembayaran (${formatRupiah(booking.total_amount)})`}
            </Button>
          </Card>
        )}
      </div>

      {/* Right: Booking Summary */}
      <div className="lg:col-span-5">
        <Card className="p-6">
          <div className="flex items-center justify-between border-b border-border pb-4">
            <h2 className="text-base font-extrabold text-ink">
              Ringkasan Pesanan
            </h2>
            <StatusBadge kind="booking" status={bookingStatus} />
          </div>

          <div className="mt-4 space-y-3 text-sm">
            <div>
              <p className="text-xs text-muted">Motor</p>
              <p className="font-bold text-ink">{motorName}</p>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-muted">Mulai Sewa</p>
                <p className="font-semibold text-ink">
                  {formatIndonesianDate(booking.start_date, true)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted">Selesai Sewa</p>
                <p className="font-semibold text-ink">
                  {formatIndonesianDate(booking.end_date, true)}
                </p>
              </div>
            </div>
            <div>
              <p className="text-xs text-muted">Pengambilan</p>
              <p className="font-semibold text-ink">
                {booking.delivery_option === "Delivery"
                  ? "Antar ke Lokasi"
                  : "Ambil Sendiri"}
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between text-muted">
              <span>
                Sewa ({booking.rental_days} hari ×{" "}
                {formatRupiah(booking.daily_price)})
              </span>
              <span className="font-semibold text-ink">
                {formatRupiah(booking.rental_subtotal)}
              </span>
            </div>
            {Number(booking.total_amount) > Number(booking.rental_subtotal) && (
              <div className="flex justify-between text-muted">
                <span>Biaya Antar</span>
                <span className="font-semibold text-ink">
                  {formatRupiah(
                    Number(booking.total_amount) - Number(booking.rental_subtotal)
                  )}
                </span>
              </div>
            )}
            <div className="flex justify-between border-t border-border pt-2.5 text-base font-extrabold text-navy">
              <span>Total Tagihan</span>
              <span>{formatRupiah(booking.total_amount)}</span>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
