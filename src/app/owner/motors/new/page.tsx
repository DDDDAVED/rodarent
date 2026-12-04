import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { MotorForm } from "@/components/owner/motor-form";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function NewOwnerMotorPage() {
  return (
    <div className="space-y-6 max-w-3xl">
      <PageHeader
        label="Tambah Armada"
        title="Daftarkan Motor Baru"
        description="Isi detail motor dengan lengkap. Motor baru akan berstatus Menunggu Verifikasi Admin."
        actions={
          <Link
            href="/owner/motors"
            className={cn(buttonVariants({ variant: "secondary", size: "sm" }), "gap-1.5")}
          >
            <ArrowLeft className="h-4 w-4" />
            Kembali
          </Link>
        }
      />
      <MotorForm />
    </div>
  );
}
