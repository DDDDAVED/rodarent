"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import {
  Calendar,
  History,
  LocateFixed,
  MapPin,
  Phone,
  Plus,
  Star,
  Trash2,
  User,
  X,
} from "lucide-react";
import {
  cancelBookingAction,
  createReviewAction,
  deleteAddressAction,
  setDefaultAddressAction,
  updateProfileAction,
} from "@/app/dashboard/actions";
import { createAddressAction } from "@/app/motor/actions";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, Input, Label, Textarea } from "@/components/ui/primitives";
import { StatusBadge } from "@/components/shared/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { RatingStars } from "@/components/shared/rating-stars";
import { MALANG_DEFAULT_CENTER } from "@/lib/constants";
import { cn, formatIndonesianDate, formatRupiah } from "@/lib/utils";
import type { BookingStatus, Database } from "@/types/database";

type AddressRow = Database["public"]["Tables"]["user_addresses"]["Row"];
type ReviewRow = Database["public"]["Tables"]["reviews"]["Row"];
type HistoryRow = Database["public"]["Tables"]["booking_status_history"]["Row"];
type PaymentRow = Database["public"]["Tables"]["payments"]["Row"];
type DeliveryRow = Database["public"]["Tables"]["delivery_details"]["Row"];

export interface CustomerBookingItem {
  booking: Database["public"]["Tables"]["bookings"]["Row"];
  motor: {
    motorcycle_id: number;
    brand: string;
    model: string;
    plate_number: string;
  } | null;
  owner: {
    full_name: string;
    phone_number: string | null;
  } | null;
  payment: PaymentRow | null;
  delivery: DeliveryRow | null;
  history: HistoryRow[];
  review: ReviewRow | null;
}

interface CustomerDashboardProps {
  profile: Database["public"]["Tables"]["users"]["Row"];
  bookings: CustomerBookingItem[];
  addresses: AddressRow[];
}

type TabKey = "bookings" | "history" | "addresses" | "profile";

export function CustomerDashboard({
  profile,
  bookings,
  addresses,
}: CustomerDashboardProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");

  const [activeTab, setActiveTab] = useState<TabKey>("bookings");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [drawerItem, setDrawerItem] = useState<CustomerBookingItem | null>(null);

  // Cancel confirm
  const [cancelTarget, setCancelTarget] = useState<CustomerBookingItem | null>(
    null
  );
  const [cancelling, setCancelling] = useState(false);

  // Review state
  const [reviewTarget, setReviewTarget] = useState<CustomerBookingItem | null>(
    null
  );
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [savingReview, setSavingReview] = useState(false);

  // Address state
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [addrLabel, setAddrLabel] = useState("");
  const [addrText, setAddrText] = useState("");
  const [addrLat, setAddrLat] = useState(String(MALANG_DEFAULT_CENTER.lat));
  const [addrLng, setAddrLng] = useState(String(MALANG_DEFAULT_CENTER.lng));
  const [addrDefault, setAddrDefault] = useState(false);
  const [savingAddr, setSavingAddr] = useState(false);

  // Profile state
  const [fullName, setFullName] = useState(profile.full_name);
  const [phoneNumber, setPhoneNumber] = useState(profile.phone_number ?? "");
  const [savingProfile, setSavingProfile] = useState(false);

  useEffect(() => {
    if (errorParam === "forbidden_owner") {
      toast.error(
        "Akses ditolak: Anda belum terdaftar sebagai Pemilik Motor."
      );
    } else if (errorParam === "forbidden_admin") {
      toast.error("Akses ditolak: Halaman tersebut khusus Admin.");
    }
  }, [errorParam]);

  const filteredBookings = bookings.filter((item) =>
    statusFilter === "ALL"
      ? true
      : item.booking.booking_status === (statusFilter as BookingStatus)
  );

  const completedBookings = bookings.filter(
    (item) => item.booking.booking_status === "Completed"
  );

  async function handleConfirmCancel() {
    if (!cancelTarget) return;
    setCancelling(true);
    const res = await cancelBookingAction(cancelTarget.booking.booking_id);
    setCancelling(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Pesanan berhasil dibatalkan.");
    setCancelTarget(null);
    setDrawerItem(null);
    router.refresh();
  }

  async function handleSubmitReview() {
    if (!reviewTarget || !reviewTarget.motor) return;
    setSavingReview(true);
    const res = await createReviewAction({
      bookingId: reviewTarget.booking.booking_id,
      motorcycleId: reviewTarget.motor.motorcycle_id,
      rating,
      comment,
    });
    setSavingReview(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Terima kasih! Ulasan Anda telah disimpan.");
    setReviewTarget(null);
    setComment("");
    setRating(5);
    router.refresh();
  }

  function handleLocateMe() {
    if (!navigator.geolocation) {
      toast.error("Browser Anda tidak mendukung geolokasi.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setAddrLat(pos.coords.latitude.toFixed(6));
        setAddrLng(pos.coords.longitude.toFixed(6));
        toast.success("Koordinat lokasi saat ini diambil.");
      },
      () => toast.error("Gagal mengambil lokasi.")
    );
  }

  async function handleSaveAddress(e: React.FormEvent) {
    e.preventDefault();
    setSavingAddr(true);
    const res = await createAddressAction({
      label: addrLabel,
      address_detail: addrText,
      latitude: Number(addrLat),
      longitude: Number(addrLng),
      is_default: addrDefault,
    });
    setSavingAddr(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Alamat berhasil ditambahkan.");
    setShowAddAddress(false);
    setAddrLabel("");
    setAddrText("");
    setAddrDefault(false);
    router.refresh();
  }

  async function handleDeleteAddress(id: number) {
    const res = await deleteAddressAction(id);
    if (res.error) toast.error(res.error);
    else {
      toast.success("Alamat dihapus.");
      router.refresh();
    }
  }

  async function handleSetDefault(id: number) {
    const res = await setDefaultAddressAction(id);
    if (res.error) toast.error(res.error);
    else {
      toast.success("Alamat utama diperbarui.");
      router.refresh();
    }
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSavingProfile(true);
    const res = await updateProfileAction({
      full_name: fullName,
      phone_number: phoneNumber,
    });
    setSavingProfile(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Profil berhasil diperbarui.");
    router.refresh();
  }

  const tabs: { key: TabKey; label: string; icon: typeof Calendar }[] = [
    { key: "bookings", label: "Booking Saya", icon: Calendar },
    { key: "history", label: "Riwayat Sewa", icon: History },
    { key: "addresses", label: "Alamat", icon: MapPin },
    { key: "profile", label: "Profil", icon: User },
  ];

  return (
    <div className="space-y-6">
      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setActiveTab(t.key)}
            className={cn(
              "inline-flex items-center gap-2 rounded-[12px] px-4 py-2 text-sm font-bold transition-all cursor-pointer",
              activeTab === t.key
                ? "bg-navy text-white shadow-xs"
                : "bg-white text-ink border border-border hover:bg-page-bg"
            )}
          >
            <t.icon className="h-4 w-4" />
            {t.label}
          </button>
        ))}
      </div>

      {/* TAB 1: BOOKING SAYA */}
      {activeTab === "bookings" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {["ALL", "Pending", "Confirmed", "Active", "Completed", "Cancelled"].map(
              (st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors cursor-pointer",
                    statusFilter === st
                      ? "bg-royal text-white"
                      : "bg-white border border-border text-muted hover:text-ink"
                  )}
                >
                  {st === "ALL" ? "Semua" : st}
                </button>
              )
            )}
          </div>

          {filteredBookings.length === 0 ? (
            <EmptyState
              title="Belum ada pesanan"
              description="Anda belum memiliki pesanan sewa motor pada kategori ini."
              actionLabel="Cari Motor Sekarang"
              actionHref="/motor"
            />
          ) : (
            <div className="grid gap-4">
              {filteredBookings.map((item) => {
                const { booking, motor, owner, payment } = item;
                const canPay =
                  booking.booking_status === "Pending" &&
                  payment?.payment_status !== "Paid";
                const canCancel =
                  booking.booking_status === "Pending" ||
                  booking.booking_status === "Confirmed";
                const showOwnerContact =
                  (booking.booking_status === "Confirmed" ||
                    booking.booking_status === "Active") &&
                  owner;

                return (
                  <Card key={booking.booking_id} className="p-5">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="text-base font-extrabold text-ink">
                            {motor
                              ? `${motor.brand} ${motor.model}`
                              : "Motor Sewa"}
                          </h3>
                          <StatusBadge
                            kind="booking"
                            status={booking.booking_status}
                          />
                          {payment && (
                            <StatusBadge
                              kind="payment"
                              status={payment.payment_status}
                            />
                          )}
                        </div>
                        <p className="mt-1 text-xs text-muted">
                          {formatIndonesianDate(booking.start_date, true)} –{" "}
                          {formatIndonesianDate(booking.end_date, true)} (
                          {booking.rental_days} hari)
                        </p>
                        {showOwnerContact && (
                          <p className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-navy">
                            <Phone className="h-3.5 w-3.5" />
                            Kontak Pemilik ({owner.full_name}):{" "}
                            {owner.phone_number || "-"}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-col items-start gap-2 sm:items-end">
                        <p className="text-lg font-extrabold text-navy">
                          {formatRupiah(booking.total_amount)}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <Button
                            type="button"
                            variant="secondary"
                            size="sm"
                            onClick={() => setDrawerItem(item)}
                          >
                            Detail
                          </Button>
                          {canPay && (
                            <Link
                              href={`/checkout/${booking.booking_id}`}
                              className={cn(
                                buttonVariants({ variant: "accent", size: "sm" })
                              )}
                            >
                              Bayar
                            </Link>
                          )}
                          {canCancel && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={() => setCancelTarget(item)}
                              className="text-danger border-danger/30 hover:bg-red-50"
                            >
                              Batalkan
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: RIWAYAT SEWA */}
      {activeTab === "history" && (
        <div className="space-y-4">
          {completedBookings.length === 0 ? (
            <EmptyState
              title="Belum ada riwayat sewa selesai"
              description="Pesanan yang sudah selesai akan muncul di sini dan dapat diberi ulasan."
            />
          ) : (
            completedBookings.map((item) => (
              <Card key={item.booking.booking_id} className="p-5">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="text-base font-extrabold text-ink">
                      {item.motor
                        ? `${item.motor.brand} ${item.motor.model}`
                        : "Motor Sewa"}
                    </h3>
                    <p className="mt-1 text-xs text-muted">
                      {formatIndonesianDate(item.booking.start_date)} –{" "}
                      {formatIndonesianDate(item.booking.end_date)} •{" "}
                      {formatRupiah(item.booking.total_amount)}
                    </p>

                    {item.review ? (
                      <div className="mt-3 rounded-xl bg-page-bg p-3">
                        <RatingStars
                          rating={item.review.rating}
                          showCount={false}
                        />
                        {item.review.comment && (
                          <p className="mt-1 text-xs text-ink">
                            &ldquo;{item.review.comment}&rdquo;
                          </p>
                        )}
                      </div>
                    ) : null}
                  </div>

                  {!item.review && (
                    <Button
                      type="button"
                      variant="accent"
                      size="sm"
                      onClick={() => setReviewTarget(item)}
                    >
                      Beri Ulasan
                    </Button>
                  )}
                </div>
              </Card>
            ))
          )}
        </div>
      )}

      {/* TAB 3: ALAMAT */}
      {activeTab === "addresses" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button
              type="button"
              variant="primary"
              size="sm"
              onClick={() => setShowAddAddress((v) => !v)}
              className="gap-1.5"
            >
              <Plus className="h-4 w-4" />
              {showAddAddress ? "Tutup Form" : "Tambah Alamat"}
            </Button>
          </div>

          {showAddAddress && (
            <Card className="p-5">
              <form onSubmit={handleSaveAddress} className="space-y-3.5">
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="addrLabel">Label Alamat</Label>
                    <Input
                      id="addrLabel"
                      required
                      placeholder="Kos / Rumah / Stasiun"
                      value={addrLabel}
                      onChange={(e) => setAddrLabel(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="addrText">Alamat Lengkap</Label>
                    <Input
                      id="addrText"
                      required
                      placeholder="Jl. Veteran No. 10, Malang"
                      value={addrText}
                      onChange={(e) => setAddrText(e.target.value)}
                    />
                  </div>
                </div>
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <div>
                    <Label htmlFor="addrLat">Latitude</Label>
                    <Input
                      id="addrLat"
                      required
                      value={addrLat}
                      onChange={(e) => setAddrLat(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label htmlFor="addrLng">Longitude</Label>
                    <Input
                      id="addrLng"
                      required
                      value={addrLng}
                      onChange={(e) => setAddrLng(e.target.value)}
                    />
                  </div>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink">
                    <input
                      type="checkbox"
                      checked={addrDefault}
                      onChange={(e) => setAddrDefault(e.target.checked)}
                    />
                    Jadikan alamat utama
                  </label>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleLocateMe}
                      className="gap-1.5"
                    >
                      <LocateFixed className="h-3.5 w-3.5" />
                      Gunakan Lokasi Saya
                    </Button>
                    <Button type="submit" size="sm" disabled={savingAddr}>
                      {savingAddr ? "Menyimpan..." : "Simpan Alamat"}
                    </Button>
                  </div>
                </div>
              </form>
            </Card>
          )}

          {addresses.length === 0 ? (
            <EmptyState
              title="Belum ada alamat tersimpan"
              description="Tambahkan alamat untuk memudahkan pengantaran motor di Malang."
            />
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {addresses.map((addr) => (
                <Card key={addr.address_id} className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-ink">{addr.label}</h3>
                        {addr.is_default && (
                          <span className="rounded-full bg-navy/10 px-2.5 py-0.5 text-[11px] font-bold text-navy">
                            Utama
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-sm text-muted">
                        {addr.address_detail}
                      </p>
                      <p className="mt-1 text-xs text-muted">
                        Koordinat: {addr.latitude}, {addr.longitude}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteAddress(addr.address_id)}
                      className="rounded-lg p-1.5 text-muted hover:bg-red-50 hover:text-danger cursor-pointer"
                      aria-label="Hapus alamat"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  {!addr.is_default && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleSetDefault(addr.address_id)}
                      className="mt-3"
                    >
                      Jadikan Utama
                    </Button>
                  )}
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: PROFIL */}
      {activeTab === "profile" && (
        <Card className="max-w-xl p-6">
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div>
              <Label htmlFor="profEmail">Email</Label>
              <Input id="profEmail" value={profile.email} disabled />
            </div>
            <div>
              <Label htmlFor="profName">Nama Lengkap</Label>
              <Input
                id="profName"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="profPhone">Nomor Telepon / WhatsApp</Label>
              <Input
                id="profPhone"
                required
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value)}
              />
            </div>
            <Button type="submit" disabled={savingProfile}>
              {savingProfile ? "Menyimpan..." : "Simpan Perubahan"}
            </Button>
          </form>
        </Card>
      )}

      {/* DETAIL DRAWER */}
      {drawerItem && (
        <div className="fixed inset-0 z-50 flex justify-end bg-ink/40 backdrop-blur-xs">
          <div className="h-full w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <h2 className="text-lg font-extrabold text-ink">
                Detail Pesanan
              </h2>
              <button
                type="button"
                onClick={() => setDrawerItem(null)}
                className="rounded-lg p-1.5 text-muted hover:bg-page-bg cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-5 space-y-5 text-sm">
              <div className="flex items-center justify-between">
                <span className="font-bold text-ink">
                  {drawerItem.motor
                    ? `${drawerItem.motor.brand} ${drawerItem.motor.model} (${drawerItem.motor.plate_number})`
                    : "Motor"}
                </span>
                <StatusBadge
                  kind="booking"
                  status={drawerItem.booking.booking_status}
                />
              </div>

              <div className="rounded-2xl bg-page-bg p-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted">Sewa ({drawerItem.booking.rental_days} hari)</span>
                  <span className="font-semibold">
                    {formatRupiah(drawerItem.booking.rental_subtotal)}
                  </span>
                </div>
                {Number(drawerItem.booking.total_amount) >
                  Number(drawerItem.booking.rental_subtotal) && (
                  <div className="flex justify-between">
                    <span className="text-muted">
                      Biaya Antar ({drawerItem.delivery?.distance_km ?? 0} km)
                    </span>
                    <span className="font-semibold">
                      {formatRupiah(
                        Number(drawerItem.booking.total_amount) -
                          Number(drawerItem.booking.rental_subtotal)
                      )}
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t border-border pt-2 font-extrabold text-navy">
                  <span>Total</span>
                  <span>{formatRupiah(drawerItem.booking.total_amount)}</span>
                </div>
              </div>

              {drawerItem.delivery && (
                <div>
                  <h3 className="font-bold text-ink">Status Pengantaran</h3>
                  <div className="mt-1.5 flex items-center gap-2">
                    <StatusBadge
                      kind="delivery"
                      status={drawerItem.delivery.delivery_status}
                    />
                    <span className="text-xs text-muted">
                      Jarak {drawerItem.delivery.distance_km} km
                    </span>
                  </div>
                </div>
              )}

              <div>
                <h3 className="font-bold text-ink">Riwayat Status</h3>
                <ul className="mt-2 space-y-2.5 border-l-2 border-navy/20 pl-4">
                  {drawerItem.history.map((h) => (
                    <li key={h.history_id} className="text-xs">
                      <span className="font-bold text-ink">{h.new_status}</span>
                      <span className="ml-2 text-muted">
                        {formatIndonesianDate(h.changed_at, true)}
                      </span>
                      {h.notes && (
                        <p className="mt-0.5 text-muted">{h.notes}</p>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REVIEW MODAL */}
      {reviewTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4">
          <Card className="w-full max-w-md p-6">
            <h3 className="text-lg font-extrabold text-ink">
              Beri Ulasan untuk {reviewTarget.motor?.brand}{" "}
              {reviewTarget.motor?.model}
            </h3>
            <div className="mt-4 flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="cursor-pointer"
                >
                  <Star
                    className={`h-7 w-7 ${
                      star <= rating
                        ? "fill-yellow text-yellow"
                        : "text-slate-300"
                    }`}
                  />
                </button>
              ))}
            </div>
            <div className="mt-4">
              <Label htmlFor="revComment">Komentar (opsional)</Label>
              <Textarea
                id="revComment"
                placeholder="Bagaimana kondisi motor dan pelayanannya?"
                value={comment}
                onChange={(e) => setComment(e.target.value)}
              />
            </div>
            <div className="mt-5 flex justify-end gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setReviewTarget(null)}
              >
                Batal
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleSubmitReview}
                disabled={savingReview}
              >
                {savingReview ? "Mengirim..." : "Kirim Ulasan"}
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* CANCEL CONFIRM */}
      <ConfirmDialog
        open={Boolean(cancelTarget)}
        title="Batalkan Pesanan?"
        description={
          cancelTarget?.booking.booking_status === "Confirmed" &&
          cancelTarget?.payment?.payment_status === "Paid"
            ? "Pesanan ini sudah terkonfirmasi & lunas. Jika dibatalkan, silakan hubungi admin untuk proses refund."
            : "Apakah Anda yakin ingin membatalkan pesanan sewa motor ini?"
        }
        confirmLabel="Ya, Batalkan"
        loading={cancelling}
        onConfirm={handleConfirmCancel}
        onCancel={() => setCancelTarget(null)}
      />
    </div>
  );
}
