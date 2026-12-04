"use server";

import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { DELIVERY_PRICE_PER_KM } from "@/lib/constants";
import { mapDbErrorMessage } from "@/lib/utils";
import type { DeliveryOption, PaymentMethod } from "@/types/database";

const coordsSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

export async function getRoadDistanceKm(
  origin: { lat: number; lng: number },
  destination: { lat: number; lng: number }
): Promise<{ distanceKm?: number; error?: string }> {
  const parsedOrigin = coordsSchema.safeParse(origin);
  const parsedDest = coordsSchema.safeParse(destination);
  if (!parsedOrigin.success || !parsedDest.success) {
    return { error: "Koordinat asal atau tujuan tidak valid." };
  }

  const googleKey = process.env.GOOGLE_MAPS_API_KEY;
  if (googleKey) {
    try {
      const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${origin.lat},${origin.lng}&destination=${destination.lat},${destination.lng}&mode=driving&key=${googleKey}`;
      const res = await fetch(url, { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        const meters = json?.routes?.[0]?.legs?.[0]?.distance?.value;
        if (typeof meters === "number") {
          return { distanceKm: Math.max(0.5, Number((meters / 1000).toFixed(2))) };
        }
      }
    } catch {
      // Fall through to OSRM
    }
  }

  try {
    const osrmUrl = `https://router.project-osrm.org/route/v1/driving/${origin.lng},${origin.lat};${destination.lng},${destination.lat}?overview=false`;
    const res = await fetch(osrmUrl, { cache: "no-store" });
    if (!res.ok) {
      return { error: "Gagal menghitung jarak rute jalan. Coba lagi nanti." };
    }
    const json = await res.json();
    const meters = json?.routes?.[0]?.distance;
    if (typeof meters !== "number") {
      return { error: "Rute jalan tidak ditemukan untuk koordinat tersebut." };
    }
    return { distanceKm: Math.max(0.5, Number((meters / 1000).toFixed(2))) };
  } catch {
    return { error: "Layanan penghitung jarak jalan tidak dapat dijangkau." };
  }
}

const addressSchema = z.object({
  label: z.string().min(2, "Label alamat minimal 2 karakter.").max(50),
  address_detail: z.string().min(5, "Alamat lengkap minimal 5 karakter.").max(300),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  is_default: z.boolean().optional(),
});

export async function createAddressAction(input: z.infer<typeof addressSchema>) {
  const parsed = addressSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data alamat tidak valid." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "Silakan masuk terlebih dahulu." };
  }

  const { data, error } = await supabase
    .from("user_addresses")
    .insert({
      user_id: user.id,
      label: parsed.data.label,
      address_detail: parsed.data.address_detail,
      latitude: parsed.data.latitude,
      longitude: parsed.data.longitude,
      is_default: Boolean(parsed.data.is_default),
    })
    .select("*")
    .single();

  if (error) {
    return { error: mapDbErrorMessage(error) };
  }

  return { address: data };
}

const createBookingSchema = z.object({
  motorcycleId: z.number().int().positive("ID motor tidak valid."),
  startAt: z.string().min(1, "Tanggal mulai wajib diisi."),
  endAt: z.string().min(1, "Tanggal selesai wajib diisi."),
  deliveryOption: z.enum(["Pickup", "Delivery"]),
  addressId: z.number().int().positive().nullable().optional(),
  officeId: z.number().int().positive().nullable().optional(),
  distanceKm: z.number().min(0).nullable().optional(),
});

export async function createBookingAction(
  input: z.infer<typeof createBookingSchema>
) {
  const parsed = createBookingSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Data pemesanan tidak valid.",
    };
  }

  const start = new Date(parsed.data.startAt);
  const end = new Date(parsed.data.endAt);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    return { error: "Format tanggal tidak valid." };
  }
  if (end <= start) {
    return { error: "Waktu selesai harus setelah waktu mulai sewa." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      error: "Silakan masuk terlebih dahulu untuk melakukan pemesanan.",
      unauthenticated: true,
    };
  }

  if (parsed.data.deliveryOption === "Delivery") {
    if (!parsed.data.addressId || !parsed.data.officeId) {
      return {
        error: "Pilih alamat pengantaran dan lokasi kantor untuk layanan antar.",
      };
    }
    if (
      parsed.data.distanceKm === null ||
      parsed.data.distanceKm === undefined
    ) {
      return { error: "Jarak pengantaran belum dihitung." };
    }
  }

  const { data, error } = await supabase.rpc("create_booking", {
    p_motorcycle_id: parsed.data.motorcycleId,
    p_start: start.toISOString(),
    p_end: end.toISOString(),
    p_delivery_option: parsed.data.deliveryOption as DeliveryOption,
    p_address_id:
      parsed.data.deliveryOption === "Delivery"
        ? (parsed.data.addressId ?? null)
        : null,
    p_office_id:
      parsed.data.deliveryOption === "Delivery"
        ? (parsed.data.officeId ?? null)
        : null,
    p_distance_km:
      parsed.data.deliveryOption === "Delivery"
        ? (parsed.data.distanceKm ?? null)
        : null,
    p_price_per_km: DELIVERY_PRICE_PER_KM,
  });

  if (error) {
    return { error: mapDbErrorMessage(error) };
  }

  return { booking: data };
}

const submitPaymentSchema = z.object({
  bookingId: z.number().int().positive(),
  paymentMethod: z.enum(["Transfer", "QRIS", "Cash"]),
  amount: z.number().positive(),
  transactionReference: z.string().max(100).optional().or(z.literal("")),
});

export async function submitPaymentAction(
  input: z.infer<typeof submitPaymentSchema>
) {
  const parsed = submitPaymentSchema.safeParse(input);
  if (!parsed.success) {
    return {
      error: parsed.error.issues[0]?.message ?? "Data pembayaran tidak valid.",
    };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return { error: "Silakan masuk terlebih dahulu." };
  }

  const { data, error } = await supabase
    .from("payments")
    .insert({
      booking_id: parsed.data.bookingId,
      payment_method: parsed.data.paymentMethod as PaymentMethod,
      amount: parsed.data.amount,
      transaction_reference: parsed.data.transactionReference || null,
    })
    .select("*")
    .single();

  if (error) {
    return { error: mapDbErrorMessage(error) };
  }

  return { payment: data };
}
