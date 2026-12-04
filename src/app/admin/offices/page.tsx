import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import { AdminOfficesClient } from "@/components/admin/admin-offices-client";

export const dynamic = "force-dynamic";

export default async function AdminOfficesPage() {
  const supabase = await createClient();
  const { data: offices } = await supabase
    .from("office_locations")
    .select("*")
    .order("office_id", { ascending: true });

  return (
    <div className="space-y-6">
      <PageHeader
        label="Lokasi Kantor"
        title="Manajemen Lokasi Kantor / Hub"
        description="Titik asal perhitungan jarak pengantaran motor ke lokasi pelanggan."
      />
      <AdminOfficesClient offices={offices ?? []} />
    </div>
  );
}
