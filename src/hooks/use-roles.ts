"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import type { RoleName } from "@/types/database";

export function useRoles() {
  const [roles, setRoles] = useState<RoleName[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const supabase = createClient();

    async function load() {
      setLoading(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;
      if (!user) {
        setUserId(null);
        setRoles([]);
        setLoading(false);
        return;
      }

      setUserId(user.id);
      const { data: roleRows } = await supabase
        .from("user_roles")
        .select("roles(role_name)")
        .eq("user_id", user.id);

      if (!active) return;
      const parsed = (roleRows ?? [])
        .map((row) => {
          const r = row.roles as unknown as { role_name?: RoleName } | null;
          return r?.role_name;
        })
        .filter((r): r is RoleName => Boolean(r));

      setRoles(parsed);
      setLoading(false);
    }

    load();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(() => {
      load();
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  return {
    userId,
    roles,
    loading,
    isAdmin: roles.includes("Admin"),
    isOwner: roles.includes("Owner"),
    isCustomer: roles.includes("Customer"),
  };
}
