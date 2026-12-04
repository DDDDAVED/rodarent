"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import { mapDbErrorMessage } from "@/lib/utils";
import type {
  AccountStatus,
  BookingStatus,
  DeliveryStatus,
  ListingStatus,
  PaymentStatus,
  PayoutStatus,
  RoleName,
} from "@/types/database";

async function requireAdmin() {
  const { user, roles } = await getCurrentUser();
  if (!user || !roles.includes("Admin")) {
    throw new Error("Akses ditolak: hanya Admin yang diizinkan.");
  }
  return user;
}

export async function adminToggleUserStatusAction(
  userId: string,
  nextStatus: AccountStatus
) {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const { error } = await supabase
      .from("users")
      .update({ account_status: nextStatus })
      .eq("user_id", userId);
    if (error) return { error: mapDbErrorMessage(error) };
    revalidatePath("/admin/users");
    return { success: true };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function adminToggleUserRoleAction(
  userId: string,
  roleName: RoleName,
  assign: boolean
) {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const { data: roleRow } = await supabase
      .from("roles")
      .select("role_id")
      .eq("role_name", roleName)
      .single();

    if (!roleRow) return { error: "Peran tidak ditemukan." };

    if (assign) {
      const { error } = await supabase
        .from("user_roles")
        .insert({ user_id: userId, role_id: roleRow.role_id });
      if (error) return { error: mapDbErrorMessage(error) };
    } else {
      const { error } = await supabase
        .from("user_roles")
        .delete()
        .eq("user_id", userId)
        .eq("role_id", roleRow.role_id);
      if (error) return { error: mapDbErrorMessage(error) };
    }

    revalidatePath("/admin/users");
    return { success: true };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function adminSetMotorStatusAction(
  motorcycleId: number,
  status: ListingStatus
) {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const { error } = await supabase
      .from("motorcycles")
      .update({ listing_status: status })
      .eq("motorcycle_id", motorcycleId);
    if (error) return { error: mapDbErrorMessage(error) };
    revalidatePath("/admin/motors");
    revalidatePath("/motor");
    return { success: true };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function adminUpdateBookingStatusAction(
  bookingId: number,
  nextStatus: BookingStatus,
  notes?: string
) {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const { error } = await supabase.rpc("update_booking_status", {
      p_booking_id: bookingId,
      p_new_status: nextStatus,
      p_notes: notes || "Diperbarui oleh Admin.",
    });
    if (error) return { error: mapDbErrorMessage(error) };
    revalidatePath("/admin/bookings");
    revalidatePath("/admin");
    return { success: true };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function adminVerifyPaymentAction(
  paymentId: number,
  status: PaymentStatus
) {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const { error } = await supabase
      .from("payments")
      .update({
        payment_status: status,
        paid_at: status === "Paid" ? new Date().toISOString() : null,
      })
      .eq("payment_id", paymentId);
    if (error) return { error: mapDbErrorMessage(error) };
    revalidatePath("/admin/payments");
    revalidatePath("/admin/bookings");
    revalidatePath("/admin");
    return { success: true };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function adminUpdateDeliveryStatusAction(
  deliveryId: number,
  status: DeliveryStatus
) {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const { error } = await supabase
      .from("delivery_details")
      .update({
        delivery_status: status,
        delivered_at: status === "Delivered" ? new Date().toISOString() : null,
      })
      .eq("delivery_id", deliveryId);
    if (error) return { error: mapDbErrorMessage(error) };
    revalidatePath("/admin/deliveries");
    return { success: true };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function adminMakeEarningAvailableAction(earningId: number) {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const { error } = await supabase
      .from("owner_earnings")
      .update({ earning_status: "Available" })
      .eq("earning_id", earningId);
    if (error) return { error: mapDbErrorMessage(error) };
    revalidatePath("/admin/payouts");
    return { success: true };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function adminProcessPayoutAction(
  payoutId: number,
  status: Extract<PayoutStatus, "Processed" | "Failed">
) {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const { error } = await supabase
      .from("owner_payouts")
      .update({
        payout_status: status,
        paid_at: status === "Processed" ? new Date().toISOString() : null,
      })
      .eq("payout_id", payoutId);
    if (error) return { error: mapDbErrorMessage(error) };
    revalidatePath("/admin/payouts");
    return { success: true };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function adminDeleteReviewAction(reviewId: number) {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const { error } = await supabase
      .from("reviews")
      .delete()
      .eq("review_id", reviewId);
    if (error) return { error: mapDbErrorMessage(error) };
    revalidatePath("/admin/reviews");
    return { success: true };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

const officeSchema = z.object({
  office_name: z.string().min(2, "Nama kantor minimal 2 karakter.").max(100),
  address: z.string().min(5, "Alamat lengkap wajib diisi.").max(300),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  is_active: z.boolean(),
});

export async function adminUpsertOfficeAction(
  officeId: number | null,
  input: z.infer<typeof officeSchema>
) {
  try {
    await requireAdmin();
    const parsed = officeSchema.safeParse(input);
    if (!parsed.success) {
      return {
        error: parsed.error.issues[0]?.message ?? "Data kantor tidak valid.",
      };
    }

    const supabase = await createClient();
    if (officeId) {
      const { error } = await supabase
        .from("office_locations")
        .update(parsed.data)
        .eq("office_id", officeId);
      if (error) return { error: mapDbErrorMessage(error) };
    } else {
      const { error } = await supabase
        .from("office_locations")
        .insert(parsed.data);
      if (error) return { error: mapDbErrorMessage(error) };
    }
    revalidatePath("/admin/offices");
    return { success: true };
  } catch (e) {
    return { error: (e as Error).message };
  }
}

export async function adminDeleteOfficeAction(officeId: number) {
  try {
    await requireAdmin();
    const supabase = await createClient();
    const { error } = await supabase
      .from("office_locations")
      .delete()
      .eq("office_id", officeId);
    if (error) return { error: mapDbErrorMessage(error) };
    revalidatePath("/admin/offices");
    return { success: true };
  } catch (e) {
    return { error: (e as Error).message };
  }
}
