import { createClient } from "@/lib/supabase/server";
import type { Database, RoleName } from "@/types/database";

export type UserProfile = Database["public"]["Tables"]["users"]["Row"];

export interface CurrentUserResult {
  user: { id: string; email?: string } | null;
  profile: UserProfile | null;
  roles: RoleName[];
}

export async function getCurrentUser(): Promise<CurrentUserResult> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { user: null, profile: null, roles: [] };
  }

  const [{ data: profile }, { data: roleRows }] = await Promise.all([
    supabase
      .from("users")
      .select("*")
      .eq("user_id", user.id)
      .maybeSingle(),
    supabase
      .from("user_roles")
      .select("roles(role_name)")
      .eq("user_id", user.id),
  ]);

  if (profile?.account_status === "Suspended") {
    await supabase.auth.signOut();
    return { user: null, profile: null, roles: [] };
  }

  const roles = (roleRows ?? [])
    .map((row) => {
      const r = row.roles as unknown as { role_name?: RoleName } | null;
      return r?.role_name;
    })
    .filter((r): r is RoleName => Boolean(r));

  return {
    user: { id: user.id, email: user.email },
    profile: profile ?? null,
    roles,
  };
}
