"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { mapDbErrorMessage } from "@/lib/utils";
import type { BookingStatus } from "@/types/database";

const motorSchema = z.object({
  brand: z.string().min(2, "Merek minimal 2 karakter.").max(50),
  model: z.string().min(1, "Model wajib diisi.").max(100),
  plate_number: z.string().min(3, "Nomor polisi wajib diisi.").max(15),
  production_year: z.number().int().min(1990).max(2100),
  engine_capacity: z.number().int().min(50).max(2000),
  transmission: z.enum(["Automatic", "Manual"]),
  daily_price: z.number().min(10000, "Harga sewa minimal Rp10.000."),
  description: z.string().max(1500).optional(),
});

export async function createMotorAction(input: z.infer<typeof motorSchema>) {
  const parsed = motorSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data motor tidak valid." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Silakan masuk terlebih dahulu." };

  const { data, error } = await supabase
    .from("motorcycles")
    .insert({
      owner_id: user.id,
      brand: parsed.data.brand,
      model: parsed.data.model,
      plate_number: parsed.data.plate_number.toUpperCase(),
      production_year: parsed.data.production_year,
      engine_capacity: parsed.data.engine_capacity,
      transmission: parsed.data.transmission,
      daily_price: parsed.data.daily_price,
      description: parsed.data.description || null,
    })
    .select("*")
    .single();

  if (error) return { error: mapDbErrorMessage(error) };

  revalidatePath("/owner");
  revalidatePath("/owner/motors");
  return { motor: data };
}

export async function updateMotorAction(
  motorcycleId: number,
  input: z.infer<typeof motorSchema>
) {
  const parsed = motorSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data motor tidak valid." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("motorcycles")
    .update({
      brand: parsed.data.brand,
      model: parsed.data.model,
      plate_number: parsed.data.plate_number.toUpperCase(),
      production_year: parsed.data.production_year,
      engine_capacity: parsed.data.engine_capacity,
      transmission: parsed.data.transmission,
      daily_price: parsed.data.daily_price,
      description: parsed.data.description || null,
    })
    .eq("motorcycle_id", motorcycleId);

  if (error) return { error: mapDbErrorMessage(error) };

  revalidatePath("/owner");
  revalidatePath("/owner/motors");
  revalidatePath(`/owner/motors/${motorcycleId}`);
  return { success: true };
}

export async function toggleMotorListingStatusAction(
  motorcycleId: number,
  nextStatus: "Inactive" | "Pending"
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("motorcycles")
    .update({ listing_status: nextStatus })
    .eq("motorcycle_id", motorcycleId);

  if (error) return { error: mapDbErrorMessage(error) };

  revalidatePath("/owner");
  revalidatePath("/owner/motors");
  revalidatePath(`/owner/motors/${motorcycleId}`);
  return { success: true };
}

export async function addMotorPhotoRecordAction(
  motorcycleId: number,
  photoUrl: string,
  isPrimary: boolean
) {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("motorcycle_photos")
    .insert({
      motorcycle_id: motorcycleId,
      photo_url: photoUrl,
      is_primary: isPrimary,
    })
    .select("*")
    .single();

  if (error) return { error: mapDbErrorMessage(error) };
  revalidatePath(`/owner/motors/${motorcycleId}`);
  return { photo: data };
}

export async function setPrimaryPhotoAction(
  motorcycleId: number,
  photoId: number
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("motorcycle_photos")
    .update({ is_primary: true })
    .eq("photo_id", photoId);

  if (error) return { error: mapDbErrorMessage(error) };
  revalidatePath(`/owner/motors/${motorcycleId}`);
  return { success: true };
}

export async function deleteMotorPhotoAction(
  motorcycleId: number,
  photoId: number
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("motorcycle_photos")
    .delete()
    .eq("photo_id", photoId);

  if (error) return { error: mapDbErrorMessage(error) };
  revalidatePath(`/owner/motors/${motorcycleId}`);
  return { success: true };
}

export async function blockAvailabilityAction(
  motorcycleId: number,
  startDate: string,
  endDate: string,
  reason: string
) {
  if (!startDate || !endDate || endDate < startDate) {
    return { error: "Rentang tanggal blokir tidak valid." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("motorcycle_availability").insert({
    motorcycle_id: motorcycleId,
    start_date: startDate,
    end_date: endDate,
    reason: reason.trim() || "Perawatan / Tidak tersedia",
  });

  if (error) return { error: mapDbErrorMessage(error) };
  revalidatePath(`/owner/motors/${motorcycleId}`);
  return { success: true };
}

export async function deleteAvailabilityBlockAction(
  motorcycleId: number,
  availabilityId: number
) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("motorcycle_availability")
    .delete()
    .eq("availability_id", availabilityId);

  if (error) return { error: mapDbErrorMessage(error) };
  revalidatePath(`/owner/motors/${motorcycleId}`);
  return { success: true };
}

export async function ownerUpdateBookingStatusAction(
  bookingId: number,
  nextStatus: Extract<BookingStatus, "Active" | "Completed">,
  notes?: string
) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("update_booking_status", {
    p_booking_id: bookingId,
    p_new_status: nextStatus,
    p_notes: notes || null,
  });

  if (error) return { error: mapDbErrorMessage(error) };
  revalidatePath("/owner");
  revalidatePath("/owner/bookings");
  revalidatePath("/owner/earnings");
  return { success: true };
}

const payoutSchema = z.object({
  earning_id: z.number().int().positive(),
  payout_amount: z.number().positive(),
  payout_method: z.string().min(2, "Metode / Nama Bank wajib diisi.").max(30),
  account_number: z.string().min(5, "Nomor rekening tidak valid.").max(50),
  account_name: z.string().min(3, "Nama pemilik rekening wajib diisi.").max(100),
});

export async function requestPayoutAction(input: z.infer<typeof payoutSchema>) {
  const parsed = payoutSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Data pencairan tidak valid." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Silakan masuk terlebih dahulu." };

  const { error } = await supabase.from("owner_payouts").insert({
    earning_id: parsed.data.earning_id,
    payout_method: parsed.data.payout_method,
    account_number: parsed.data.account_number,
    account_name: parsed.data.account_name,
    payout_amount: parsed.data.payout_amount,
  });

  if (error) return { error: mapDbErrorMessage(error) };
  revalidatePath("/owner/earnings");
  return { success: true };
}
