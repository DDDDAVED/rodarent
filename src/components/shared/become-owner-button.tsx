"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Store } from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";

export function BecomeOwnerButton() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  async function handleBecomeOwner() {
    setLoading(true);
    const supabase = createClient();
    const { error } = await supabase.rpc("become_owner");

    if (error) {
      setLoading(false);
      toast.error("Gagal mengaktifkan peran pemilik: " + error.message);
      return;
    }

    toast.success("Selamat! Akun Anda kini terdaftar sebagai Pemilik Motor.");
    router.push("/owner");
    router.refresh();
  }

  return (
    <Button
      type="button"
      variant="accent"
      size="sm"
      onClick={handleBecomeOwner}
      disabled={loading}
      className="gap-2"
    >
      <Store className="h-4 w-4" />
      {loading ? "Memproses..." : "Jadi Pemilik Motor"}
    </Button>
  );
}
