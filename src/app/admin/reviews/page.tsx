import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { AdminReviewsClient } from "@/components/admin/admin-reviews-client";

export const dynamic = "force-dynamic";

export default async function AdminReviewsPage() {
  const supabase = await createClient();
  const { data: reviews } = await supabase
    .from("v_motorcycle_reviews")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <div className="space-y-6">
      <PageHeader
        label="Moderasi Ulasan"
        title="Daftar Ulasan Pelanggan"
        description="Hapus ulasan yang tidak pantas atau melanggar ketentuan."
      />
      <AdminReviewsClient reviews={reviews ?? []} />
    </div>
  );
}
