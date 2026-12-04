"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  AlertCircle,
  Calendar,
  LocateFixed,
  MapPin,
  Plus,
  Truck,
  Warehouse,
} from "lucide-react";
import {
  createAddressAction,
  createBookingAction,
  getRoadDistanceKm,
} from "@/app/motor/actions";
import { Button } from "@/components/ui/button";
import { Card, Input, Label, Select } from "@/components/ui/primitives";
import { DELIVERY_PRICE_PER_KM, MALANG_DEFAULT_CENTER } from "@/lib/constants";
import { formatIndonesianDate, formatRupiah } from "@/lib/utils";
import type { Database, DeliveryOption } from "@/types/database";

type AddressRow = Database["public"]["Tables"]["user_addresses"]["Row"];
type OfficeRow = Database["public"]["Tables"]["office_locations"]["Row"];

interface UnavailableRange {
  start_at: string;
  end_at: string;
  source: "booking" | "blocked";
}

interface BookingCardProps {
  motorcycleId: number;
  dailyPrice: number;
  unavailableRanges: UnavailableRange[];
  initialAddresses: AddressRow[];
  offices: OfficeRow[];
  isLoggedIn: boolean;
}

function toLocalInputValue(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function BookingCard({
  motorcycleId,
  dailyPrice,
  unavailableRanges,
  initialAddresses,
  offices,
  isLoggedIn,
}: BookingCardProps) {
  const router = useRouter();

  const defaultStart = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    d.setHours(9, 0, 0, 0);
    return toLocalInputValue(d);
  }, []);

  const defaultEnd = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 2);
    d.setHours(9, 0, 0, 0);
    return toLocalInputValue(d);
  }, []);

  const [startAt, setStartAt] = useState(defaultStart);
  const [endAt, setEndAt] = useState(defaultEnd);
  const [deliveryOption, setDeliveryOption] = useState<DeliveryOption>("Pickup");
  const [addresses, setAddresses] = useState<AddressRow[]>(initialAddresses);
  const [selectedAddressId, setSelectedAddressId] = useState<string>(
    String(
      initialAddresses.find((a) => a.is_default)?.address_id ??
        initialAddresses[0]?.address_id ??
        ""
    )
  );
  const [selectedOfficeId, setSelectedOfficeId] = useState<string>(
    String(offices[0]?.office_id ?? "")
  );

  // New address inline form
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newLabel, setNewLabel] = useState("");
  const [newAddressText, setNewAddressText] = useState("");
  const [newLat, setNewLat] = useState(String(MALANG_DEFAULT_CENTER.lat));
  const [newLng, setNewLng] = useState(String(MALANG_DEFAULT_CENTER.lng));
  const [savingAddress, setSavingAddress] = useState(false);

  // Distance state
  const [distanceKm, setDistanceKm] = useState<number | null>(null);
  const [calculatingDistance, setCalculatingDistance] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const overlapError = useMemo(() => {
    const s = new Date(startAt).getTime();
    const e = new Date(endAt).getTime();
    if (Number.isNaN(s) || Number.isNaN(e)) return null;
    if (e <= s) return "Waktu selesai harus setelah waktu mulai.";

    const conflict = unavailableRanges.find((r) => {
      const rs = new Date(r.start_at).getTime();
      const re = new Date(r.end_at).getTime();
      return s < re && e > rs;
    });

    if (conflict) {
      return conflict.source === "blocked"
        ? "Tanggal yang dipilih bertepatan dengan jadwal perawatan/blokir pemilik."
        : "Motor sudah dipesan pada tanggal tersebut.";
    }
    return null;
  }, [startAt, endAt, unavailableRanges]);

  const totalDays = useMemo(() => {
    const s = new Date(startAt).getTime();
    const e = new Date(endAt).getTime();
    if (Number.isNaN(s) || Number.isNaN(e) || e <= s) return 1;
    const hours = (e - s) / (1000 * 60 * 60);
    return Math.max(1, Math.ceil(hours / 24));
  }, [startAt, endAt]);

  const rentalSubtotal = totalDays * dailyPrice;
  const deliveryFee =
    deliveryOption === "Delivery" && distanceKm !== null
      ? Math.round(distanceKm * DELIVERY_PRICE_PER_KM)
      : 0;
  const totalAmount = rentalSubtotal + deliveryFee;

  useEffect(() => {
    let active = true;
    async function calc() {
      if (deliveryOption !== "Delivery") {
        setDistanceKm(null);
        return;
      }
      const addr = addresses.find(
        (a) => String(a.address_id) === selectedAddressId
      );
      const office = offices.find(
        (o) => String(o.office_id) === selectedOfficeId
      );
      if (!addr || !office) {
        setDistanceKm(null);
        return;
      }

      setCalculatingDistance(true);
      const res = await getRoadDistanceKm(
        { lat: Number(office.latitude), lng: Number(office.longitude) },
        { lat: Number(addr.latitude), lng: Number(addr.longitude) }
      );
      if (!active) return;
      setCalculatingDistance(false);
      if (res.error) {
        toast.error(res.error);
        setDistanceKm(null);
      } else if (typeof res.distanceKm === "number") {
        setDistanceKm(res.distanceKm);
      }
    }
    calc();
    return () => {
      active = false;
    };
  }, [deliveryOption, selectedAddressId, selectedOfficeId, addresses, offices]);

  function handleUseMyLocation() {
    if (!navigator.geolocation) {
      toast.error("Browser Anda tidak mendukung geolokasi.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setNewLat(pos.coords.latitude.toFixed(6));
        setNewLng(pos.coords.longitude.toFixed(6));
        toast.success("Koordinat lokasi saat ini berhasil diambil.");
      },
      () => {
        toast.error("Gagal mengambil lokasi. Pastikan izin lokasi aktif.");
      }
    );
  }

  async function handleSaveAddress() {
    if (!isLoggedIn) {
      toast.info("Silakan masuk terlebih dahulu untuk menyimpan alamat.");
      router.push(`/login?redirect=/motor/${motorcycleId}`);
      return;
    }
    setSavingAddress(true);
    const res = await createAddressAction({
      label: newLabel,
      address_detail: newAddressText,
      latitude: Number(newLat),
      longitude: Number(newLng),
      is_default: addresses.length === 0,
    });
    setSavingAddress(false);

    if (res.error || !res.address) {
      toast.error(res.error ?? "Gagal menyimpan alamat.");
      return;
    }

    setAddresses((prev) => [res.address!, ...prev]);
    setSelectedAddressId(String(res.address.address_id));
    setShowAddAddress(false);
    setNewLabel("");
    setNewAddressText("");
    toast.success("Alamat baru berhasil disimpan.");
  }

  async function handleBook() {
    if (!isLoggedIn) {
      toast.info("Silakan masuk terlebih dahulu untuk memesan motor.");
      router.push(`/login?redirect=/motor/${motorcycleId}`);
      return;
    }
    if (overlapError) {
      toast.error(overlapError);
      return;
    }
    if (deliveryOption === "Delivery" && (!selectedAddressId || distanceKm === null)) {
      toast.error("Pilih alamat pengantaran dan tunggu perhitungan jarak selesai.");
      return;
    }

    setSubmitting(true);
    const res = await createBookingAction({
      motorcycleId,
      startAt,
      endAt,
      deliveryOption,
      addressId:
        deliveryOption === "Delivery" ? Number(selectedAddressId) : null,
      officeId:
        deliveryOption === "Delivery" ? Number(selectedOfficeId) : null,
      distanceKm: deliveryOption === "Delivery" ? distanceKm : null,
    });
    setSubmitting(false);

    if (res.unauthenticated) {
      router.push(`/login?redirect=/motor/${motorcycleId}`);
      return;
    }

    if (res.error || !res.booking) {
      toast.error(res.error ?? "Gagal membuat pesanan.");
      return;
    }

    toast.success("Pesanan berhasil dibuat! Lanjutkan ke pembayaran.");
    router.push(`/checkout/${res.booking.booking_id}`);
  }

  return (
    <Card className="sticky top-24 p-6">
      <div className="flex items-baseline justify-between border-b border-border pb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-muted">
            Harga Sewa
          </p>
          <p className="text-2xl font-extrabold text-navy">
            {formatRupiah(dailyPrice)}
            <span className="text-sm font-normal text-muted"> / hari</span>
          </p>
        </div>
      </div>

      {/* Date Range */}
      <div className="mt-5 space-y-3.5">
        <div>
          <Label htmlFor="startAt">Mulai Sewa</Label>
          <Input
            id="startAt"
            type="datetime-local"
            value={startAt}
            onChange={(e) => setStartAt(e.target.value)}
          />
        </div>
        <div>
          <Label htmlFor="endAt">Selesai Sewa</Label>
          <Input
            id="endAt"
            type="datetime-local"
            value={endAt}
            onChange={(e) => setEndAt(e.target.value)}
          />
        </div>

        {overlapError && (
          <div className="flex items-start gap-2 rounded-xl border border-danger/30 bg-red-50 p-3 text-xs font-medium text-danger">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{overlapError}</span>
          </div>
        )}

        {unavailableRanges.length > 0 && (
          <div className="rounded-xl bg-page-bg p-3">
            <p className="flex items-center gap-1.5 text-xs font-bold text-navy">
              <Calendar className="h-3.5 w-3.5" />
              Jadwal Tidak Tersedia:
            </p>
            <ul className="mt-1.5 max-h-24 space-y-1 overflow-y-auto text-[11px] text-muted">
              {unavailableRanges.slice(0, 6).map((r, idx) => (
                <li key={idx}>
                  • {formatIndonesianDate(r.start_at, true)} –{" "}
                  {formatIndonesianDate(r.end_at, true)} (
                  {r.source === "blocked" ? "Diblokir" : "Dipesan"})
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Delivery Option */}
      <div className="mt-5">
        <Label>Opsi Pengambilan</Label>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setDeliveryOption("Pickup")}
            className={`flex items-center justify-center gap-2 rounded-[12px] border px-3 py-2.5 text-xs font-bold transition-all cursor-pointer ${
              deliveryOption === "Pickup"
                ? "border-navy bg-navy text-white"
                : "border-border bg-white text-ink hover:bg-page-bg"
            }`}
          >
            <Warehouse className="h-4 w-4" />
            Ambil Sendiri
          </button>
          <button
            type="button"
            onClick={() => setDeliveryOption("Delivery")}
            className={`flex items-center justify-center gap-2 rounded-[12px] border px-3 py-2.5 text-xs font-bold transition-all cursor-pointer ${
              deliveryOption === "Delivery"
                ? "border-navy bg-navy text-white"
                : "border-border bg-white text-ink hover:bg-page-bg"
            }`}
          >
            <Truck className="h-4 w-4" />
            Antar ke Lokasi
          </button>
        </div>
      </div>

      {/* Delivery Address & Distance */}
      {deliveryOption === "Delivery" && (
        <div className="mt-4 space-y-3 rounded-2xl border border-border bg-page-bg p-4">
          {offices.length > 0 && (
            <div>
              <Label htmlFor="officeId">Titik Keberangkatan (Kantor)</Label>
              <Select
                id="officeId"
                value={selectedOfficeId}
                onChange={(e) => setSelectedOfficeId(e.target.value)}
              >
                {offices.map((o) => (
                  <option key={o.office_id} value={String(o.office_id)}>
                    {o.office_name}
                  </option>
                ))}
              </Select>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <Label className="mb-0">Alamat Pengantaran</Label>
              <button
                type="button"
                onClick={() => setShowAddAddress((v) => !v)}
                className="inline-flex items-center gap-1 text-xs font-bold text-royal hover:underline cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                {showAddAddress ? "Tutup" : "Tambah Alamat"}
              </button>
            </div>

            {addresses.length > 0 ? (
              <Select
                value={selectedAddressId}
                onChange={(e) => setSelectedAddressId(e.target.value)}
              >
                {addresses.map((addr) => (
                  <option key={addr.address_id} value={String(addr.address_id)}>
                    {addr.label} — {addr.address_detail}
                  </option>
                ))}
              </Select>
            ) : (
              <p className="text-xs text-muted">
                Belum ada alamat tersimpan. Tambahkan alamat baru di bawah ini.
              </p>
            )}
          </div>

          {showAddAddress && (
            <div className="space-y-2.5 rounded-xl border border-border bg-white p-3">
              <Input
                placeholder="Label (mis. Kos / Hotel / Stasiun)"
                value={newLabel}
                onChange={(e) => setNewLabel(e.target.value)}
              />
              <Input
                placeholder="Alamat lengkap di Malang"
                value={newAddressText}
                onChange={(e) => setNewAddressText(e.target.value)}
              />
              <div className="grid grid-cols-2 gap-2">
                <Input
                  placeholder="Latitude"
                  value={newLat}
                  onChange={(e) => setNewLat(e.target.value)}
                />
                <Input
                  placeholder="Longitude"
                  value={newLng}
                  onChange={(e) => setNewLng(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleUseMyLocation}
                  className="gap-1.5 text-xs"
                >
                  <LocateFixed className="h-3.5 w-3.5" />
                  Gunakan Lokasi Saya
                </Button>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={handleSaveAddress}
                  disabled={savingAddress}
                >
                  {savingAddress ? "Menyimpan..." : "Simpan Alamat"}
                </Button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between text-xs text-muted pt-1">
            <span className="flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5 text-royal" />
              Jarak Rute Jalan
            </span>
            <span className="font-bold text-ink">
              {calculatingDistance
                ? "Menghitung..."
                : distanceKm !== null
                  ? `${distanceKm} km × Rp3.000/km`
                  : "-"}
            </span>
          </div>
        </div>
      )}

      {/* Price Breakdown */}
      <div className="mt-5 space-y-2 border-t border-border pt-4 text-sm">
        <div className="flex items-center justify-between text-muted">
          <span>
            Sewa ({totalDays} hari × {formatRupiah(dailyPrice)})
          </span>
          <span className="font-semibold text-ink">
            {formatRupiah(rentalSubtotal)}
          </span>
        </div>
        {deliveryOption === "Delivery" && (
          <div className="flex items-center justify-between text-muted">
            <span>
              Biaya Antar{" "}
              {distanceKm !== null ? `(${distanceKm} km × Rp3.000)` : ""}
            </span>
            <span className="font-semibold text-ink">
              {formatRupiah(deliveryFee)}
            </span>
          </div>
        )}
        <div className="flex items-center justify-between border-t border-border pt-2.5 text-base font-extrabold text-navy">
          <span>Total Pembayaran</span>
          <span>{formatRupiah(totalAmount)}</span>
        </div>
      </div>

      <Button
        type="button"
        variant="accent"
        size="lg"
        onClick={handleBook}
        disabled={submitting || Boolean(overlapError)}
        className="mt-5 w-full"
      >
        {submitting ? "Memproses Pesanan..." : "Pesan Sekarang"}
      </Button>
    </Card>
  );
}
