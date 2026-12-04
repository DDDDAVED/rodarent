import Link from "next/link";
import { Bike } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <div className="flex min-h-[65vh] flex-col items-center justify-center px-4 text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-navy text-yellow">
        <Bike className="h-8 w-8" />
      </div>
      <h1 className="mt-5 text-3xl font-extrabold text-ink">
        404 — Halaman Tidak Ditemukan
      </h1>
      <p className="mt-2 max-w-md text-sm text-muted">
        Halaman atau unit motor yang Anda cari tidak tersedia atau telah
        dipindahkan.
      </p>
      <div className="mt-6 flex gap-3">
        <Link
          href="/"
          className={cn(buttonVariants({ variant: "primary", size: "md" }))}
        >
          Kembali ke Beranda
        </Link>
        <Link
          href="/motor"
          className={cn(buttonVariants({ variant: "outline", size: "md" }))}
        >
          Lihat Armada
        </Link>
      </div>
    </div>
  );
}
