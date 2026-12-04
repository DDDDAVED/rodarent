"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { mapDbErrorMessage } from "@/lib/utils";

export async function cancelBookingAction(bookingId: number, notes?: string) {
  const supabase = await createClient();
  const { error } = await supabase.rpc("update_booking_status", {
    p_booking_id: bookingId,
    p_new_status: "Cancelled",
    p_notes: notes || "Dibatalkan oleh penyewa.",
  });

  if (error) {
    return { error: mapDbErrorMessage(error) };
  }

  revalidatePath("/dashboard");
  return { success: true };
}

const reviewSchema = z.object({
  bookingId: z.number().int().positive(),
  motorcycleId: z.number().int().positive(),
  rating: z.number().int().min(1).max(5),
  comment: z.string().max(500).optional(),
});

export async function createReviewAction(input: z.infer<typeof reviewSchema>) {
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Ulasan tidak valid." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Silakan masuk terlebih dahulu." };

  const { data, error } = await supabase
    .from("reviews")
    .insert({
      booking_id: parsed.data.bookingId,
      customer_id: user.id,
      rating: parsed.data.rating,
      comment: parsed.data.comment?.trim() || null,
    })
    .select("*")
    .single();

  if (error) {
    return { error: mapDbErrorMessage(error) };
  }

  revalidatePath("/dashboard");
  revalidatePath(`/motor/${parsed.data.motorcycleId}`);
  return { review: data };
}

const profileSchema = z.object({
  full_name: z.string().min(3, "Nama minimal 3 karakter.").max(100),
  phone_number: z
    .string()
    .min(9, "Nomor telepon minimal 9 digit.")
    .max(18)
    .regex(/^[0-9+\-\s]+$/, "Nomor telepon tidak valid."),
});

export async function updateProfileAction(input: z.infer<typeof profileSchema>) {
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Profil tidak valid." };
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Silakan masuk terlebih dahulu." };

  const { error } = await supabase
    .from("users")
    .update({
      full_name: parsed.data.full_name,
      phone_number: parsed.data.phone_number,
    })
    .eq("user_id", user.id);

  if (error) {
    return { error: mapDbErrorMessage(error) };
  }

  revalidatePath("/dashboard");
  return { success: true };
}

export async function deleteAddressAction(addressId: number) {
  const supabase = await createClient();
  const { error } = await supabase
    .from("user_addresses")
    .delete()
    .eq("address_id", addressId);

  if (error) return { error: mapDbErrorMessage(error) };
  revalidatePath("/dashboard");
  return { success: true };
}

export async function setDefaultAddressAction(addressId: number) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return { error: "Silakan masuk terlebih dahulu." };

  const { error } = await supabase
    .from("user_addresses")
    .update({ is_default: true })
    .eq("address_id", addressId)
    .eq("user_id", user.id);

  if (error) return { error: mapDbErrorMessage(error) };
  revalidatePath("/dashboard");
  return { success: true };
}
