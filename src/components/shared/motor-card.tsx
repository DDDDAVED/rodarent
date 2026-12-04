import Image from "next/image";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { RatingStars } from "@/components/shared/rating-stars";
import { PriceText } from "@/components/shared/price-text";
import { MotorPlaceholder } from "@/components/shared/motor-placeholder";
import { cn } from "@/lib/utils";

export interface MotorCatalogItem {
  motorcycle_id: number;
  brand: string;
  model: string;
  production_year: number;
  engine_capacity: number;
  transmission: string;
  daily_price: number;
  primary_photo: string | null;
  avg_rating: number | null;
  review_count: number | null;
  owner_name?: string | null;
}

export function MotorCard({ motor }: { motor: MotorCatalogItem }) {
  const detailHref = `/motor/${motor.motorcycle_id}`;

  return (
    <article className="group flex flex-col overflow-hidden rounded-[20px] border border-border bg-white shadow-soft transition-all duration-200 hover:-translate-y-1 hover:border-royal/30">
      <Link
        href={detailHref}
        className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100"
      >
        {motor.primary_photo ? (
          <Image
            src={motor.primary_photo}
            alt={`${motor.brand} ${motor.model}`}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <MotorPlaceholder label="Foto belum tersedia" />
        )}
        <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-navy shadow-xs backdrop-blur-xs">
          {motor.transmission}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-2">
          <Link href={detailHref} className="min-w-0 flex-1">
            <h3 className="truncate text-lg font-extrabold text-ink group-hover:text-royal transition-colors">
              {motor.brand} {motor.model}
            </h3>
          </Link>
        </div>

        <p className="mt-1 text-xs font-medium text-muted">
          {motor.engine_capacity} cc • {motor.transmission} • {motor.production_year}
        </p>

        <div className="mt-3">
          <RatingStars
            rating={motor.avg_rating}
            reviewCount={motor.review_count ?? 0}
          />
        </div>

        <div className="mt-4 border-t border-border pt-4">
          <p className="text-xs text-muted">Mulai dari</p>
          <p className="text-lg font-extrabold text-navy">
            <PriceText amount={motor.daily_price} suffix=" / hari" />
          </p>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <Link
            href={detailHref}
            className={cn(buttonVariants({ variant: "primary", size: "sm" }))}
          >
            Sewa
          </Link>
          <Link
            href={detailHref}
            className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
          >
            Detail
          </Link>
        </div>
      </div>
    </article>
  );
}
