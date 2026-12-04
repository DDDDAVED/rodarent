"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Trash2 } from "lucide-react";
import { adminDeleteReviewAction } from "@/app/admin/actions";
import { Card } from "@/components/ui/primitives";
import { RatingStars } from "@/components/shared/rating-stars";
import { EmptyState } from "@/components/shared/empty-state";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { formatIndonesianDate } from "@/lib/utils";
import type { Database } from "@/types/database";

type ReviewViewRow =
  Database["public"]["Views"]["v_motorcycle_reviews"]["Row"];

export function AdminReviewsClient({
  reviews,
}: {
  reviews: ReviewViewRow[];
}) {
  const router = useRouter();
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleConfirmDelete() {
    if (!deleteId) return;
    setLoading(true);
    const res = await adminDeleteReviewAction(deleteId);
    setLoading(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Ulasan berhasil dihapus.");
    setDeleteId(null);
    router.refresh();
  }

  if (reviews.length === 0) {
    return (
      <EmptyState
        title="Belum ada ulasan"
        description="Ulasan pelanggan akan tampil di sini untuk dimoderasi."
      />
    );
  }

  return (
    <div className="space-y-4">
      {reviews.map((r) => (
        <Card key={r.review_id} className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-bold text-ink">
                  {r.reviewer_name || "Pelanggan"}
                </p>
                <span className="text-xs font-semibold text-royal">
                  • Motor #{r.motorcycle_id}
                </span>
                <span className="text-xs text-muted">
                  {formatIndonesianDate(r.created_at, true)}
                </span>
              </div>
              <RatingStars rating={r.rating} showCount={false} className="mt-1" />
              {r.comment && (
                <p className="mt-2 text-sm text-ink">{r.comment}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setDeleteId(r.review_id)}
              className="rounded-xl p-2 text-muted hover:bg-red-50 hover:text-danger cursor-pointer"
              aria-label="Hapus ulasan"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </Card>
      ))}

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Hapus Ulasan?"
        description="Ulasan yang mengandung kata kasar atau spam akan dihapus permanen."
        confirmLabel="Ya, Hapus"
        loading={loading}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
