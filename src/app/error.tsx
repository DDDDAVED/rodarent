"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center px-4 text-center">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-danger">
        <AlertTriangle className="h-7 w-7" />
      </div>
      <h2 className="mt-4 text-2xl font-extrabold text-ink">
        Terjadi Kesalahan
      </h2>
      <p className="mt-2 max-w-md text-sm text-muted">
        Maaf, halaman mengalami kendala saat dimuat. Silakan coba lagi atau
        kembali ke beranda.
      </p>
      <div className="mt-6 flex gap-3">
        <Button type="button" onClick={reset} variant="primary" size="sm">
          Coba Lagi
        </Button>
        <Link
          href="/"
          className={cn(buttonVariants({ variant: "secondary", size: "sm" }))}
        >
          Ke Beranda
        </Link>
      </div>
    </div>
  );
}
