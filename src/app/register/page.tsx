"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { UserPlus } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { Button } from "@/components/ui/button";
import { Card, Input, Label } from "@/components/ui/primitives";
import { SectionLabel } from "@/components/shared/section-label";

const registerSchema = z.object({
  full_name: z
    .string()
    .min(3, "Nama lengkap minimal 3 karakter.")
    .max(100, "Nama terlalu panjang."),
  email: z.string().email("Format email tidak valid."),
  phone_number: z
    .string()
    .min(9, "Nomor telepon minimal 9 digit.")
    .max(18, "Nomor telepon terlalu panjang.")
    .regex(/^[0-9+\-\s]+$/, "Nomor telepon hanya boleh berisi angka."),
  password: z.string().min(6, "Kata sandi minimal 6 karakter."),
});

type RegisterValues = z.infer<typeof registerSchema>;

function RegisterForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const isOwnerIntent = searchParams.get("role") === "owner";
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
  });

  async function onSubmit(values: RegisterValues) {
    setSubmitting(true);
    const supabase = createClient();

    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: {
          full_name: values.full_name,
          phone_number: values.phone_number,
        },
      },
    });

    if (error) {
      setSubmitting(false);
      toast.error(
        error.message.includes("already registered")
          ? "Email ini sudah terdaftar. Silakan masuk."
          : error.message
      );
      return;
    }

    if (isOwnerIntent && data.session) {
      const { error: ownerError } = await supabase.rpc("become_owner");
      if (ownerError) {
        toast.warning(
          "Akun berhasil dibuat, namun aktivasi peran Owner gagal: " +
            ownerError.message
        );
        router.push("/dashboard");
        router.refresh();
        return;
      }
      toast.success("Pendaftaran berhasil! Anda kini terdaftar sebagai Mitra Pemilik.");
      router.push("/owner");
      router.refresh();
      return;
    }

    if (!data.session) {
      toast.success(
        "Pendaftaran berhasil! Silakan cek email untuk verifikasi lalu masuk."
      );
      router.push(isOwnerIntent ? "/login?role=owner" : "/login");
      return;
    }

    toast.success("Pendaftaran berhasil! Selamat datang di RentMate Malang.");
    router.push("/dashboard");
    router.refresh();
  }

  return (
    <Card className="w-full max-w-md p-6 sm:p-8">
      <div className="text-center">
        <SectionLabel className="mb-3">
          {isOwnerIntent ? "Daftar Mitra Pemilik" : "Daftar Akun Baru"}
        </SectionLabel>
        <h1 className="text-2xl font-extrabold text-ink">
          {isOwnerIntent ? "Gabung Sebagai Pemilik Motor" : "Buat Akun RentMate"}
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          {isOwnerIntent
            ? "Daftarkan akun Anda dan mulai sewakan motor di Malang."
            : "Daftar gratis untuk mulai menyewa motor di Malang."}
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
        <div>
          <Label htmlFor="full_name">Nama Lengkap</Label>
          <Input
            id="full_name"
            placeholder="Contoh: Budi Santoso"
            autoComplete="name"
            {...register("full_name")}
          />
          {errors.full_name && (
            <p className="mt-1 text-xs text-danger">
              {errors.full_name.message}
            </p>
          )}
        </div>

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
          <Label htmlFor="phone_number">Nomor WhatsApp / Telepon</Label>
          <Input
            id="phone_number"
            placeholder="081234567890"
            autoComplete="tel"
            {...register("phone_number")}
          />
          {errors.phone_number && (
            <p className="mt-1 text-xs text-danger">
              {errors.phone_number.message}
            </p>
          )}
        </div>

        <div>
          <Label htmlFor="password">Kata Sandi</Label>
          <Input
            id="password"
            type="password"
            placeholder="Minimal 6 karakter"
            autoComplete="new-password"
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
          variant={isOwnerIntent ? "accent" : "primary"}
          size="lg"
          disabled={submitting}
          className="w-full gap-2"
        >
          <UserPlus className="h-4 w-4" />
          {submitting
            ? "Mendaftarkan..."
            : isOwnerIntent
              ? "Daftar & Jadi Mitra"
              : "Daftar Sekarang"}
        </Button>

        <p className="text-center text-xs leading-relaxed text-muted">
          Dengan mendaftar, Anda menyetujui{" "}
          <Link href="/terms" className="font-semibold text-royal hover:underline">
            Syarat &amp; Ketentuan
          </Link>{" "}
          RentMate Malang.
        </p>
      </form>

      <p className="mt-6 text-center text-sm text-muted">
        Sudah punya akun?{" "}
        <Link
          href={isOwnerIntent ? "/login?role=owner" : "/login"}
          className="font-bold text-royal hover:underline"
        >
          Masuk di sini
        </Link>
      </p>
    </Card>
  );
}

export default function RegisterPage() {
  return (
    <div className="flex min-h-[calc(100vh-12rem)] items-center justify-center px-4 py-12">
      <Suspense fallback={<div className="text-sm text-muted">Memuat...</div>}>
        <RegisterForm />
      </Suspense>
    </div>
  );
}
