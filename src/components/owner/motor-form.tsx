"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { createMotorAction, updateMotorAction } from "@/app/owner/actions";
import { Button } from "@/components/ui/button";
import { Card, Input, Label, Select, Textarea } from "@/components/ui/primitives";
import type { Database } from "@/types/database";

const schema = z.object({
  brand: z.string().min(2, "Merek minimal 2 karakter.").max(50),
  model: z.string().min(1, "Model wajib diisi.").max(100),
  plate_number: z.string().min(3, "Nomor polisi wajib diisi.").max(15),
  production_year: z.coerce.number().int().min(1990).max(2100),
  engine_capacity: z.coerce.number().int().min(50).max(2000),
  transmission: z.enum(["Automatic", "Manual"]),
  daily_price: z.coerce.number().min(10000, "Harga sewa minimal Rp10.000."),
  description: z.string().max(1500).optional(),
});

type FormValues = z.infer<typeof schema>;
type MotorRow = Database["public"]["Tables"]["motorcycles"]["Row"];

export function MotorForm({ initialMotor }: { initialMotor?: MotorRow }) {
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolver: zodResolver(schema) as any,
    defaultValues: initialMotor
      ? {
          brand: initialMotor.brand,
          model: initialMotor.model,
          plate_number: initialMotor.plate_number,
          production_year: initialMotor.production_year,
          engine_capacity: initialMotor.engine_capacity,
          transmission:
            (initialMotor.transmission as "Automatic" | "Manual") ||
            "Automatic",
          daily_price: initialMotor.daily_price,
          description: initialMotor.description ?? "",
        }
      : {
          transmission: "Automatic",
          production_year: new Date().getFullYear(),
          engine_capacity: 125,
          daily_price: 85000,
        },
  });

  async function onSubmit(values: FormValues) {
    setSubmitting(true);
    if (initialMotor) {
      const res = await updateMotorAction(initialMotor.motorcycle_id, values);
      setSubmitting(false);
      if (res.error) {
        toast.error(res.error);
        return;
      }
      toast.success("Data motor berhasil diperbarui.");
      router.refresh();
    } else {
      const res = await createMotorAction(values);
      setSubmitting(false);
      if (res.error || !res.motor) {
        toast.error(res.error ?? "Gagal menambahkan motor.");
        return;
      }
      toast.success(
        "Motor berhasil didaftarkan! Silakan unggah foto dan tunggu verifikasi admin."
      );
      router.push(`/owner/motors/${res.motor.motorcycle_id}`);
      router.refresh();
    }
  }

  return (
    <Card className="p-6">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="brand">Merek</Label>
            <Input
              id="brand"
              placeholder="Contoh: Yamaha / Honda"
              {...register("brand")}
            />
            {errors.brand && (
              <p className="mt-1 text-xs text-danger">{errors.brand.message}</p>
            )}
          </div>
          <div>
            <Label htmlFor="model">Model</Label>
            <Input
              id="model"
              placeholder="Contoh: NMAX 155 / Vario 160"
              {...register("model")}
            />
            {errors.model && (
              <p className="mt-1 text-xs text-danger">{errors.model.message}</p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <Label htmlFor="plate_number">Nomor Polisi</Label>
            <Input
              id="plate_number"
              placeholder="N 1234 ABC"
              {...register("plate_number")}
            />
            {errors.plate_number && (
              <p className="mt-1 text-xs text-danger">
                {errors.plate_number.message}
              </p>
            )}
          </div>
          <div>
            <Label htmlFor="production_year">Tahun Produksi</Label>
            <Input
              id="production_year"
              type="number"
              {...register("production_year")}
            />
            {errors.production_year && (
              <p className="mt-1 text-xs text-danger">
                {errors.production_year.message}
              </p>
            )}
          </div>
          <div>
            <Label htmlFor="engine_capacity">Kapasitas Mesin (CC)</Label>
            <Input
              id="engine_capacity"
              type="number"
              {...register("engine_capacity")}
            />
            {errors.engine_capacity && (
              <p className="mt-1 text-xs text-danger">
                {errors.engine_capacity.message}
              </p>
            )}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <Label htmlFor="transmission">Transmisi</Label>
            <Select id="transmission" {...register("transmission")}>
              <option value="Automatic">Automatic (Matic)</option>
              <option value="Manual">Manual</option>
            </Select>
          </div>
          <div>
            <Label htmlFor="daily_price">Harga Sewa per Hari (Rp)</Label>
            <Input
              id="daily_price"
              type="number"
              step={5000}
              {...register("daily_price")}
            />
            {errors.daily_price && (
              <p className="mt-1 text-xs text-danger">
                {errors.daily_price.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <Label htmlFor="description">Deskripsi &amp; Kelengkapan</Label>
          <Textarea
            id="description"
            placeholder="Contoh: Kondisi mulus, termasuk 2 helm SNI dan 2 jas hujan."
            {...register("description")}
          />
        </div>

        <Button type="submit" disabled={submitting}>
          {submitting
            ? "Menyimpan..."
            : initialMotor
              ? "Simpan Perubahan"
              : "Daftarkan Motor"}
        </Button>
      </form>
    </Card>
  );
}
