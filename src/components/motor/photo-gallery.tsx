"use client";

import Image from "next/image";
import { useState } from "react";
import { MotorPlaceholder } from "@/components/shared/motor-placeholder";
import { cn } from "@/lib/utils";

interface PhotoItem {
  photo_id: number;
  photo_url: string;
  is_primary: boolean;
}

export function PhotoGallery({
  photos,
  alt,
}: {
  photos: PhotoItem[];
  alt: string;
}) {
  const sorted = [...photos].sort(
    (a, b) => Number(b.is_primary) - Number(a.is_primary)
  );
  const [activeIndex, setActiveIndex] = useState(0);

  if (sorted.length === 0) {
    return (
      <div className="aspect-[16/10] w-full overflow-hidden rounded-[20px] border border-border bg-white">
        <MotorPlaceholder label="Belum ada foto untuk motor ini" />
      </div>
    );
  }

  const activePhoto = sorted[activeIndex] ?? sorted[0];

  return (
    <div className="space-y-3">
      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[20px] border border-border bg-white shadow-soft">
        <Image
          src={activePhoto.photo_url}
          alt={alt}
          fill
          priority
          sizes="(max-width: 1024px) 100vw, 60vw"
          className="object-cover"
        />
      </div>

      {sorted.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {sorted.map((photo, idx) => (
            <button
              key={photo.photo_id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              className={cn(
                "relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition-all cursor-pointer",
                idx === activeIndex
                  ? "border-royal ring-2 ring-royal/20"
                  : "border-border opacity-75 hover:opacity-100"
              )}
            >
              <Image
                src={photo.photo_url}
                alt={`${alt} ${idx + 1}`}
                fill
                sizes="96px"
                className="object-cover"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
