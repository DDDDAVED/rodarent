import Link from "next/link";
import { Suspense } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { MotorCard, type MotorCatalogItem } from "@/components/shared/motor-card";
import { EmptyState } from "@/components/shared/empty-state";
import { CatalogFilters } from "@/components/motor/catalog-filters";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 12;

interface SearchParams {
  q?: string;
  transmission?: string;
  cc?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: string;
  page?: string;
}

export default async function MotorCatalogPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const page = Math.max(1, Number(params.page) || 1);
  const from = (page - 1) * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const supabase = await createClient();
  let query = supabase
    .from("v_motorcycle_catalog")
    .select("*", { count: "exact" });

  if (params.q?.trim()) {
    const term = params.q.trim();
    query = query.or(`brand.ilike.%${term}%,model.ilike.%${term}%`);
  }

  if (
    params.transmission === "Automatic" ||
    params.transmission === "Manual"
  ) {
    query = query.eq("transmission", params.transmission);
  }

  if (params.cc === "small") {
    query = query.lte("engine_capacity", 125);
  } else if (params.cc === "medium") {
    query = query.gte("engine_capacity", 126).lte("engine_capacity", 160);
  } else if (params.cc === "large") {
    query = query.gt("engine_capacity", 160);
  }

  if (params.minPrice && Number(params.minPrice) > 0) {
    query = query.gte("daily_price", Number(params.minPrice));
  }
  if (params.maxPrice && Number(params.maxPrice) > 0) {
    query = query.lte("daily_price", Number(params.maxPrice));
  }

  switch (params.sort) {
    case "price_asc":
      query = query.order("daily_price", { ascending: true });
      break;
    case "price_desc":
      query = query.order("daily_price", { ascending: false });
      break;
    case "rating":
      query = query.order("avg_rating", { ascending: false, nullsFirst: false });
      break;
    default:
      query = query.order("created_at", { ascending: false });
  }

  query = query.range(from, to);
  const { data: motors, count } = await query;

  const items = (motors ?? []) as MotorCatalogItem[];
  const totalCount = count ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));

  function buildPageHref(targetPage: number) {
    const next = new URLSearchParams();
    if (params.q) next.set("q", params.q);
    if (params.transmission) next.set("transmission", params.transmission);
    if (params.cc) next.set("cc", params.cc);
    if (params.minPrice) next.set("minPrice", params.minPrice);
    if (params.maxPrice) next.set("maxPrice", params.maxPrice);
    if (params.sort) next.set("sort", params.sort);
    next.set("page", String(targetPage));
    return `/motor?${next.toString()}`;
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <PageHeader
        label="Armada Kami"
        title="Katalog Sewa Motor Malang"
        description={`Menampilkan ${items.length} dari ${totalCount} motor aktif yang siap disewa.`}
      />

      <div className="mt-6">
        <Suspense fallback={<div className="h-32 rounded-[20px] bg-white animate-pulse" />}>
          <CatalogFilters />
        </Suspense>
      </div>

      <div className="mt-8">
        {items.length === 0 ? (
          <EmptyState
            title="Tidak ada motor yang cocok"
            description="Coba ubah kata kunci pencarian atau reset filter untuk melihat semua armada yang tersedia."
            actionLabel="Reset Filter"
            actionHref="/motor"
          />
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((motor) => (
              <MotorCard key={motor.motorcycle_id} motor={motor} />
            ))}
          </div>
        )}
      </div>

      {totalPages > 1 && (
        <div className="mt-10 flex items-center justify-center gap-2">
          <Link
            href={buildPageHref(Math.max(1, page - 1))}
            aria-disabled={page <= 1}
            className={cn(
              buttonVariants({ variant: "secondary", size: "sm" }),
              page <= 1 && "pointer-events-none opacity-50"
            )}
          >
            <ChevronLeft className="h-4 w-4" />
            Sebelumnya
          </Link>
          <span className="px-3 text-sm font-semibold text-muted">
            Halaman {page} dari {totalPages}
          </span>
          <Link
            href={buildPageHref(Math.min(totalPages, page + 1))}
            aria-disabled={page >= totalPages}
            className={cn(
              buttonVariants({ variant: "secondary", size: "sm" }),
              page >= totalPages && "pointer-events-none opacity-50"
            )}
          >
            Berikutnya
            <ChevronRight className="h-4 w-4" />
          </Link>
        </div>
      )}
    </div>
  );
}
