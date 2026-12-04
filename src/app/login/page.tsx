"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { LogIn } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, Input, Label } from "@/components/ui/primitives";
import { SectionLabel } from "@/components/shared/section-label";

const loginSchema = z.object({
  email: z.string().email("Format email tidak valid."),
  password: z.string().min(6, "Kata sandi minimal 6 karakter."),
});

type LoginValues = z.infer<typeof loginSchema>;

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const explicitRedirect = searchParams.get("redirect");
  const redirectTo = explicitRedirect || "/dashboard";
  const errorParam = searchParams.get("error");
  const roleParam = searchParams.get("role");
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
  });

  useEffect(() => {
    if (errorParam === "suspended") {
      toast.error(
        "Akun Anda sedang dinonaktifkan (Suspended). Hubungi admin untuk informasi lebih lanjut."
      );
    } else if (errorParam === "unauthenticated") {
      toast.info("Silakan masuk terlebih dahulu untuk mengakses halaman tersebut.");
    }
  }, [errorParam]);

  async function onSubmit(values: LoginValues) {
    setSubmitting(true);
    const supabase = createClient();

    const { data, error } = await supabase.auth.signInWithPassword({
      email: values.email,
      password: values.password,
    });

    if (error) {
      setSubmitting(false);
      toast.error(
        error.message.includes("Invalid login credentials")
          ? "Email atau kata sandi salah."
          : error.message
      );
      return;
    }

    if (data.user) {
      const { data: profile } = await supabase
        .from("users")
        .select("account_status")
        .eq("user_id", data.user.id)
        .maybeSingle();

      if (profile?.account_status === "Suspended") {
        await supabase.auth.signOut();
        setSubmitting(false);
        toast.error(
          "Akun Anda sedang dinonaktifkan (Suspended). Anda telah dikeluarkan."
        );
        return;
      }

      if (roleParam === "owner") {
        const { error: ownerErr } = await supabase.rpc("become_owner");
        if (!ownerErr) {
          toast.success("Berhasil masuk dan terdaftar sebagai Pemilik Motor!");
          router.push("/owner");
          router.refresh();
          return;
        }
      }

      if (!explicitRedirect) {
        const { data: roleRows } = await supabase
          .from("user_roles")
          .select("roles(role_name)")
          .eq("user_id", data.user.id);
        const roleNames = (roleRows ?? [])
          .map((r) => (r.roles as unknown as { role_name?: string } | null)?.role_name)
          .filter(Boolean);

        toast.success("Berhasil masuk!");
        if (roleNames.includes("Admin")) {
          router.push("/admin");
        } else if (roleNames.includes("Owner")) {
          router.push("/owner");
        } else {
          router.push("/dashboard");
        }
        router.refresh();
        return;
      }
    }

    toast.success("Berhasil masuk!");
    router.push(redirectTo);
    router.refresh();
  }

  return (
    <Card className="w-full max-w-md p-6 sm:p-8">
      <div className="text-center">
        <SectionLabel className="mb-3">Masuk Akun</SectionLabel>
        <h1 className="text-2xl font-extrabold text-ink">
          Selamat Datang Kembali
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          Masuk untuk menyewa motor atau mengelola armada Anda.
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            placeholder="nama@email.com"
            autoComplete="email"
            {...register("email")}
          />
          {errors.email && (
            <p className="mt-1 text-xs text-danger">{errors.email.message}</p>
          )}
        </div>

        <div>
          <Label htmlFor="password">Kata Sandi</Label>
          <Input
            id="password"
            type="password"
            placeholder="••••••••"
            autoComplete="current-password"
            {...register("password")}
          />
          {errors.password && (
            <p className="mt-1 text-xs text-danger">
              {errors.password.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={submitting}
          className="w-full gap-2"
        >
          <LogIn className="h-4 w-4" />
          {submitting ? "Memproses..." : "Masuk"}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Belum punya akun?{" "}
        <Link
          href={roleParam ? `/register?role=${roleParam}` : "/register"}
          className="font-bold text-royal hover:underline"
        >
          Daftar sekarang
        </Link>
      </p>
    </Card>
  );
}

export default function LoginPage() {
  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center px-4 py-12">
      <Suspense fallback={<div className="text-sm text-muted">Memuat...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
