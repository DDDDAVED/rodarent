import { notFound } from "next/navigation";
import { Calendar, Gauge, Settings2, ShieldCheck, User } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import { PhotoGallery } from "@/components/motor/photo-gallery";
import { BookingCard } from "@/components/motor/booking-card";
import { RatingStars } from "@/components/shared/rating-stars";
import { SectionLabel } from "@/components/shared/section-label";
import { Card } from "@/components/ui/primitives";
import { formatIndonesianDate } from "@/lib/utils";
import type { Database } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function MotorDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const motorId = Number(id);
  if (!Number.isFinite(motorId)) {
    notFound();
  }

  const supabase = await createClient();
  const { user } = await getCurrentUser();

  const [
    { data: motor },
    { data: photos },
    { data: reviews },
    { data: unavailableRanges },
    { data: offices },
  ] = await Promise.all([
    supabase
      .from("v_motorcycle_catalog")
      .select("*")
      .eq("motorcycle_id", motorId)
      .maybeSingle(),
    supabase
      .from("motorcycle_photos")
      .select("*")
      .eq("motorcycle_id", motorId)
      .order("is_primary", { ascending: false }),
    supabase
      .from("v_motorcycle_reviews")
      .select("*")
      .eq("motorcycle_id", motorId)
      .order("created_at", { ascending: false }),
    supabase.rpc("get_unavailable_ranges", { p_motorcycle_id: motorId }),
    supabase
      .from("office_locations")
      .select("*")
      .eq("is_active", true)
      .order("office_id", { ascending: true }),
  ]);

  if (!motor) {
    notFound();
  }

  let userAddresses: Database["public"]["Tables"]["user_addresses"]["Row"][] = [];
  if (user) {
    const { data } = await supabase
      .from("user_addresses")
      .select("*")
      .eq("user_id", user.id)
      .order("is_default", { ascending: false });
    userAddresses = data ?? [];
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-12">
        {/* Left Column: Gallery, Specs, Reviews */}
        <div className="space-y-8 lg:col-span-7">
          <PhotoGallery
            photos={photos ?? []}
            alt={`${motor.brand} ${motor.model}`}
          />

          <Card className="p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <SectionLabel className="mb-2">
                  {motor.transmission}
                </SectionLabel>
                <h1 className="text-2xl font-extrabold text-ink sm:text-3xl">
                  {motor.brand} {motor.model}
                </h1>
                <div className="mt-2 flex flex-wrap items-center gap-4 text-sm text-muted">
                  <RatingStars
                    rating={motor.avg_rating}
                    reviewCount={motor.review_count ?? 0}
                    size="md"
                  />
                  <span className="inline-flex items-center gap-1.5">
                    <User className="h-4 w-4 text-navy" />
                    Pemilik:{" "}
                    <strong className="text-ink">
                      {motor.owner_name || "Mitra RentMate"}
                    </strong>
                  </span>
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3">
              <div className="rounded-2xl bg-page-bg p-4">
                <Gauge className="h-5 w-5 text-royal" />
                <p className="mt-2 text-xs text-muted">Kapasitas Mesin</p>
                <p className="text-sm font-bold text-ink">
                  {motor.engine_capacity} cc
                </p>
              </div>
              <div className="rounded-2xl bg-page-bg p-4">
                <Settings2 className="h-5 w-5 text-royal" />
                <p className="mt-2 text-xs text-muted">Transmisi</p>
                <p className="text-sm font-bold text-ink">
                  {motor.transmission}
                </p>
              </div>
              <div className="rounded-2xl bg-page-bg p-4">
                <Calendar className="h-5 w-5 text-royal" />
                <p className="mt-2 text-xs text-muted">Tahun</p>
                <p className="text-sm font-bold text-ink">
                  {motor.production_year}
                </p>
              </div>
            </div>

            {motor.description && (
              <div className="mt-6 border-t border-border pt-6">
                <h2 className="text-base font-bold text-ink">
                  Deskripsi Unit
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted">
                  {motor.description}
                </p>
              </div>
            )}

            <div className="mt-6 flex items-center gap-3 rounded-2xl bg-emerald-50 p-4 text-xs font-medium text-success">
              <ShieldCheck className="h-5 w-5 shrink-0" />
              <span>
                Unit ini telah diverifikasi oleh tim admin RentMate Malang dan
                siap disewa.
              </span>
            </div>
          </Card>

          {/* Reviews */}
          <Card className="p-6 sm:p-8">
            <h2 className="text-lg font-extrabold text-ink">
              Ulasan Penyewa ({reviews?.length ?? 0})
            </h2>
            {!reviews || reviews.length === 0 ? (
              <p className="mt-3 text-sm text-muted">
                Belum ada ulasan untuk motor ini. Jadilah penyewa pertama yang
                memberikan ulasan!
              </p>
            ) : (
              <div className="mt-4 divide-y divide-border">
                {reviews.map((rev) => (
                  <div key={rev.review_id} className="py-4 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-ink">
                        {rev.reviewer_name || "Pelanggan"}
                      </p>
                      <span className="text-xs text-muted">
                        {formatIndonesianDate(rev.created_at)}
                      </span>
                    </div>
                    <RatingStars
                      rating={rev.rating}
                      showCount={false}
                      className="mt-1"
                    />
                    {rev.comment && (
                      <p className="mt-2 text-sm text-muted">{rev.comment}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right Column: Sticky Booking Card */}
        <div className="lg:col-span-5">
          <BookingCard
            motorcycleId={motor.motorcycle_id}
            dailyPrice={motor.daily_price}
            unavailableRanges={unavailableRanges ?? []}
            initialAddresses={userAddresses ?? []}
            offices={offices ?? []}
            isLoggedIn={Boolean(user)}
          />
        </div>
      </div>
    </div>
  );
}
