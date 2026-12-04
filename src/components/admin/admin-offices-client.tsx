"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { MapPin, Pencil, Plus, Trash2 } from "lucide-react";
import {
  adminDeleteOfficeAction,
  adminUpsertOfficeAction,
} from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Card, Input, Label } from "@/components/ui/primitives";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { MALANG_DEFAULT_CENTER } from "@/lib/constants";
import type { Database } from "@/types/database";

type OfficeRow = Database["public"]["Tables"]["office_locations"]["Row"];

export function AdminOfficesClient({ offices }: { offices: OfficeRow[] }) {
  const router = useRouter();
  const [editingId, setEditingId] = useState<number | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [lat, setLat] = useState(String(MALANG_DEFAULT_CENTER.lat));
  const [lng, setLng] = useState(String(MALANG_DEFAULT_CENTER.lng));
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  function startNew() {
    setEditingId(null);
    setName("");
    setAddress("");
    setLat(String(MALANG_DEFAULT_CENTER.lat));
    setLng(String(MALANG_DEFAULT_CENTER.lng));
    setIsActive(true);
    setShowForm(true);
  }

  function startEdit(o: OfficeRow) {
    setEditingId(o.office_id);
    setName(o.office_name);
    setAddress(o.address);
    setLat(String(o.latitude));
    setLng(String(o.longitude));
    setIsActive(o.is_active);
    setShowForm(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const res = await adminUpsertOfficeAction(editingId, {
      office_name: name,
      address,
      latitude: Number(lat),
      longitude: Number(lng),
      is_active: isActive,
    });
    setSaving(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success(
      editingId ? "Lokasi kantor diperbarui." : "Lokasi kantor ditambahkan."
    );
    setShowForm(false);
    router.refresh();
  }

  async function handleConfirmDelete() {
    if (!deleteId) return;
    setDeleting(true);
    const res = await adminDeleteOfficeAction(deleteId);
    setDeleting(false);
    if (res.error) {
      toast.error(res.error);
      return;
    }
    toast.success("Lokasi kantor dihapus.");
    setDeleteId(null);
    router.refresh();
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-end">
        <Button type="button" size="sm" onClick={startNew} className="gap-1.5">
          <Plus className="h-4 w-4" />
          Tambah Kantor
        </Button>
      </div>

      {showForm && (
        <Card className="p-6 max-w-2xl">
          <h3 className="text-base font-extrabold text-ink">
            {editingId ? "Edit Lokasi Kantor" : "Tambah Lokasi Kantor"}
          </h3>
          <form onSubmit={handleSubmit} className="mt-4 space-y-3.5">
            <div>
              <Label htmlFor="offName">Nama Kantor / Hub</Label>
              <Input
                id="offName"
                required
                placeholder="RentMate Hub Lowokwaru"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="offAddr">Alamat Lengkap</Label>
              <Input
                id="offAddr"
                required
                placeholder="Jl. Soekarno Hatta No. 45, Malang"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
            </div>
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <Label htmlFor="offLat">Latitude</Label>
                <Input
                  id="offLat"
                  required
                  value={lat}
                  onChange={(e) => setLat(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="offLng">Longitude</Label>
                <Input
                  id="offLng"
                  required
                  value={lng}
                  onChange={(e) => setLng(e.target.value)}
                />
              </div>
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-ink">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              Aktif digunakan untuk titik pengantaran
            </label>
            <div className="flex gap-2">
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setShowForm(false)}
              >
                Batal
              </Button>
              <Button type="submit" size="sm" disabled={saving}>
                {saving ? "Menyimpan..." : "Simpan"}
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        {offices.map((o) => (
          <Card key={o.office_id} className="p-5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-navy" />
                  <h3 className="font-bold text-ink">{o.office_name}</h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                      o.is_active
                        ? "bg-emerald-50 text-success"
                        : "bg-slate-100 text-muted"
                    }`}
                  >
                    {o.is_active ? "Aktif" : "Nonaktif"}
                  </span>
                </div>
                <p className="mt-1 text-sm text-muted">{o.address}</p>
                <p className="mt-1 text-xs text-muted">
                  Koordinat: {o.latitude}, {o.longitude}
                </p>
              </div>
              <div className="flex gap-1">
                <button
                  type="button"
                  onClick={() => startEdit(o)}
                  className="rounded-lg p-1.5 text-muted hover:bg-page-bg hover:text-navy cursor-pointer"
                  aria-label="Edit"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteId(o.office_id)}
                  className="rounded-lg p-1.5 text-muted hover:bg-red-50 hover:text-danger cursor-pointer"
                  aria-label="Hapus"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <ConfirmDialog
        open={Boolean(deleteId)}
        title="Hapus Lokasi Kantor?"
        description="Lokasi kantor ini akan dihapus permanen."
        confirmLabel="Ya, Hapus"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
