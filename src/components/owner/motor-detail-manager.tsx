"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import {
  CalendarX2,
  ImagePlus,
  Star,
  Trash2,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  addMotorPhotoRecordAction,
  blockAvailabilityAction,
  deleteAvailabilityBlockAction,
  deleteMotorPhotoAction,
  setPrimaryPhotoAction,
  toggleMotorListingStatusAction,
} from "@/app/owner/actions";
import { MotorForm } from "@/components/owner/motor-form";
import { StatusBadge } from "@/components/shared/status-badge";
import { Button } from "@/components/ui/button";
import { Card, Input, Label } from "@/components/ui/primitives";
import { formatIndonesianDate } from "@/lib/utils";
import type { Database } from "@/types/database";

type MotorRow = Database["public"]["Tables"]["motorcycles"]["Row"];
type PhotoRow = Database["public"]["Tables"]["motorcycle_photos"]["Row"];
type AvailabilityRow =
  Database["public"]["Tables"]["motorcycle_availability"]["Row"];

interface UnavailableRange {
  start_at: string;
  end_at: string;
  source: "booking" | "blocked";
}

interface MotorDetailManagerProps {
  userId: string;
  motor: MotorRow;
  photos: PhotoRow[];
  blocks: AvailabilityRow[];
  unavailableRanges: UnavailableRange[];
}

export function MotorDetailManager({
  userId,
  motor,
  photos,
  blocks,
  unavailableRanges,
}: MotorDetailManagerProps) {
  const router = useRouter();
  const [uploading, setUploading] = useState(false);
  const [togglingStatus, setTogglingStatus] = useState(false);

  // Availability form
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [reason, setReason] = useState("");
  const [savingBlock, setSavingBlock] = useState(false);

  async function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setUploading(true);
    const supabase = createClient();
    let hasPrimary = photos.some((p) => p.is_primary);

    for (const file of Array.from(files)) {
      const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
      const path = `${userId}/${crypto.randomUUID()}-${safeName}`;
      const { error: uploadErr } = await supabase.storage
        .from("motorcycle-photos")
        .upload(path, file, { upsert: false });

      if (uploadErr) {
        toast.error(`Gagal unggah ${file.name}: ${uploadErr.message}`);
        continue;
      }

      const { data: urlData } = supabase.storage
        .from("motorcycle-photos")
        .getPublicUrl(path);

      const res = await addMotorPhotoRecordAction(
        motor.motorcycle_id,
        urlData.publicUrl,
        !hasPrimary
      );
      if (res.error) {
        toast.error(res.error);
      } else {
        hasPrimary = true;
      }
    }

    setUploading(false);
    e.target.value = "";
    toast.success("Proses unggah foto selesai.");
    router.refresh();
  }

  async function handleSetPrimary(photoId: number) {
    const res = await setPrimaryPhotoAction(motor.motorcycle_id, photoId);
    if (res.error) toast.error(res.error);
    else {
      toast.success("Foto utama diperbarui.");
      router.refresh();
    }
  }

  async function handleDeletePhoto(photoId: number) {
    const res = await deleteMotorPhotoAction(motor.motorcycle_id, photoId);
    if (res.error) toast.error(res.error);
    else {
      toast.success("Foto dihapus.");
      router.refresh();
    }
  }

  async function handleToggleStatus() {
    const nextStatus =
      motor.listing_status === "Inactive" ? "Pending" : "Inactive";
    setTogglingStatus(true);
    const res = await toggleMotorListingStatusAction(
      motor.motorcycle_id,
      nextStatus
    );
    setTogglingStatus(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success(
      nextStatus === "Inactive"
        ? "Motor dinonaktifkan sementara."
        : "Motor diajukan kembali untuk verifikasi admin."
    );
    router.refresh();
  }

  async function handleAddBlock(e: React.FormEvent) {
    e.preventDefault();
    setSavingBlock(true);
    const res = await blockAvailabilityAction(
      motor.motorcycle_id,
      startAt,
      endAt,
      reason
    );
    setSavingBlock(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Jadwal blokir berhasil ditambahkan.");
    setStartAt("");
    setEndAt("");
    setReason("");
    router.refresh();
  }

  async function handleDeleteBlock(availabilityId: number) {
    const res = await deleteAvailabilityBlockAction(
      motor.motorcycle_id,
      availabilityId
    );
    if (res.error) toast.error(res.error);
    else {
      toast.success("Blokir jadwal dihapus.");
      router.refresh();
    }
  }

  const bookedRanges = unavailableRanges.filter((r) => r.source === "booking");

  return (
    <div className="space-y-8">
      {/* Status Banner */}
      <Card className="p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-ink">Status Listing:</span>
          <StatusBadge kind="listing" status={motor.listing_status} />
          {motor.listing_status === "Pending" && (
            <span className="text-xs text-amber-700 font-medium">
              (Menunggu verifikasi admin)
            </span>
          )}
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleToggleStatus}
          disabled={togglingStatus}
        >
          {motor.listing_status === "Inactive"
            ? "Ajukan Aktif Kembali (Pending)"
            : "Nonaktifkan Sementara"}
        </Button>
      </Card>

      {/* Edit Form */}
      <MotorForm initialMotor={motor} />

      {/* Photo Manager */}
      <Card className="p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-extrabold text-ink">Foto Motor</h2>
            <p className="text-xs text-muted">
              Unggah beberapa foto motor dan pilih satu sebagai foto utama.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-[12px] bg-navy px-4 py-2 text-xs font-bold text-white hover:bg-royal">
            <ImagePlus className="h-4 w-4" />
            {uploading ? "Mengunggah..." : "Unggah Foto"}
            <input
              type="file"
              accept="image/*"
              multiple
              disabled={uploading}
              onChange={handleFileUpload}
              className="hidden"
            />
          </label>
        </div>

        {photos.length === 0 ? (
          <p className="mt-4 text-sm text-muted">Belum ada foto diunggah.</p>
        ) : (
          <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {photos.map((p) => (
              <div
                key={p.photo_id}
                className="overflow-hidden rounded-2xl border border-border bg-page-bg"
              >
                <div className="relative aspect-[4/3] w-full">
                  <Image
                    src={p.photo_url}
                    alt="Foto motor"
                    fill
                    sizes="240px"
                    className="object-cover"
                  />
                  {p.is_primary && (
                    <span className="absolute left-2 top-2 rounded-full bg-yellow px-2.5 py-0.5 text-[10px] font-extrabold text-deep-navy">
                      Utama
                    </span>
                  )}
                </div>
                <div className="flex items-center justify-between p-2">
                  {!p.is_primary ? (
                    <button
                      type="button"
                      onClick={() => handleSetPrimary(p.photo_id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-royal hover:underline cursor-pointer"
                    >
                      <Star className="h-3.5 w-3.5" />
                      Jadikan Utama
                    </button>
                  ) : (
                    <span className="text-[11px] font-semibold text-muted">
                      Foto Utama
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeletePhoto(p.photo_id)}
                    className="rounded-lg p-1 text-muted hover:bg-red-50 hover:text-danger cursor-pointer"
                    aria-label="Hapus foto"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Availability Manager */}
      <Card className="p-6">
        <div className="flex items-center gap-2">
          <CalendarX2 className="h-5 w-5 text-navy" />
          <h2 className="text-lg font-extrabold text-ink">
            Kelola Ketersediaan &amp; Blokir Jadwal
          </h2>
        </div>
        <p className="mt-1 text-xs text-muted">
          Blokir tanggal jika motor sedang servis atau dipakai pribadi. Sistem
          akan menolak blokir yang bertabrakan dengan pesanan aktif.
        </p>

        <form onSubmit={handleAddBlock} className="mt-5 grid gap-3 sm:grid-cols-4">
          <div>
            <Label htmlFor="blkStart">Mulai Blokir</Label>
            <Input
              id="blkStart"
              type="date"
              required
              value={startAt}
              onChange={(e) => setStartAt(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="blkEnd">Selesai Blokir</Label>
            <Input
              id="blkEnd"
              type="date"
              required
              value={endAt}
              onChange={(e) => setEndAt(e.target.value)}
            />
          </div>
          <div>
            <Label htmlFor="blkReason">Alasan</Label>
            <Input
              id="blkReason"
              placeholder="Servis berkala / Dipakai sendiri"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
            />
          </div>
          <div className="flex items-end">
            <Button type="submit" disabled={savingBlock} className="w-full">
              {savingBlock ? "Menyimpan..." : "Blokir Jadwal"}
            </Button>
          </div>
        </form>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          <div>
            <h3 className="text-sm font-bold text-ink">
              Jadwal Diblokir Pemilik ({blocks.length})
            </h3>
            {blocks.length === 0 ? (
              <p className="mt-2 text-xs text-muted">Belum ada blokir jadwal.</p>
            ) : (
              <ul className="mt-2 space-y-2">
                {blocks.map((b) => (
                  <li
                    key={b.availability_id}
                    className="flex items-center justify-between rounded-xl border border-border bg-page-bg p-3 text-xs"
                  >
                    <div>
                      <p className="font-bold text-ink">
                        {formatIndonesianDate(b.start_date)} –{" "}
                        {formatIndonesianDate(b.end_date)}
                      </p>
                      <p className="text-muted">{b.reason || "Diblokir"}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteBlock(b.availability_id)}
                      className="rounded-lg p-1.5 text-muted hover:bg-red-50 hover:text-danger cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <h3 className="text-sm font-bold text-ink">
              Jadwal Terpesan ({bookedRanges.length})
            </h3>
            {bookedRanges.length === 0 ? (
              <p className="mt-2 text-xs text-muted">
                Belum ada pesanan aktif pada motor ini.
              </p>
            ) : (
              <ul className="mt-2 space-y-2">
                {bookedRanges.map((r, idx) => (
                  <li
                    key={idx}
                    className="rounded-xl border border-blue-200 bg-blue-50 p-3 text-xs text-navy font-medium"
                  >
                    {formatIndonesianDate(r.start_at, true)} –{" "}
                    {formatIndonesianDate(r.end_at, true)}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </Card>
    </div>
  );
}
