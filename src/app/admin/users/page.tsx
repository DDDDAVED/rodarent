import { createClient } from "@/lib/supabase/server";
import { PageHeader } from "@/components/shared/page-header";
import {
  AdminUsersClient,
  type AdminUserItem,
} from "@/components/admin/admin-users-client";
import type { RoleName } from "@/types/database";

export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const supabase = await createClient();
  const [{ data: users }, { data: userRoles }] = await Promise.all([
    supabase
      .from("users")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.from("user_roles").select("user_id, roles(role_name)"),
  ]);

  const roleMap = new Map<string, RoleName[]>();
  for (const row of userRoles ?? []) {
    const roleName = (row.roles as unknown as { role_name?: RoleName } | null)
      ?.role_name;
    if (!roleName) continue;
    const prev = roleMap.get(row.user_id) ?? [];
    roleMap.set(row.user_id, [...prev, roleName]);
  }

  const items: AdminUserItem[] = (users ?? []).map((u) => ({
    user: u,
    roles: roleMap.get(u.user_id) ?? [],
  }));

  return (
    <div className="space-y-6">
      <PageHeader
        label="Manajemen Pengguna"
        title="Daftar Pengguna & Peran"
        description="Kelola status akun dan peran (Customer, Owner, Admin)."
      />
      <AdminUsersClient items={items} />
    </div>
  );
}
