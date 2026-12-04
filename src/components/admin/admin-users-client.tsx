"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Search } from "lucide-react";
import {
  adminToggleUserRoleAction,
  adminToggleUserStatusAction,
} from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Card, Input, Select } from "@/components/ui/primitives";
import { ConfirmDialog } from "@/components/shared/confirm-dialog";
import { formatIndonesianDate } from "@/lib/utils";
import type { AccountStatus, Database, RoleName } from "@/types/database";

export interface AdminUserItem {
  user: Database["public"]["Tables"]["users"]["Row"];
  roles: RoleName[];
}

const PAGE_SIZE = 10;

export function AdminUsersClient({ items }: { items: AdminUserItem[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [page, setPage] = useState(1);
  const [confirmState, setConfirmState] = useState<{
    title: string;
    desc: string;
    action: () => Promise<void>;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const filtered = items.filter((item) => {
    const matchesSearch =
      !search.trim() ||
      item.user.full_name.toLowerCase().includes(search.toLowerCase()) ||
      item.user.email.toLowerCase().includes(search.toLowerCase());
    const matchesStatus =
      statusFilter === "ALL" || item.user.account_status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paged = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  function askToggleStatus(userId: string, fullName: string, current: AccountStatus) {
    const next: AccountStatus = current === "Active" ? "Suspended" : "Active";
    setConfirmState({
      title: next === "Suspended" ? "Nonaktifkan Akun?" : "Aktifkan Akun?",
      desc:
        next === "Suspended"
          ? `Akun ${fullName} akan ditangguhkan dan tidak bisa masuk.`
          : `Akun ${fullName} akan diaktifkan kembali.`,
      action: async () => {
        const res = await adminToggleUserStatusAction(userId, next);
        if (res.error) toast.error(res.error);
        else {
          toast.success(`Status akun diperbarui menjadi ${next}.`);
          router.refresh();
        }
      },
    });
  }

  function askToggleRole(
    userId: string,
    fullName: string,
    roleName: RoleName,
    hasRole: boolean
  ) {
    setConfirmState({
      title: hasRole ? `Cabut Peran ${roleName}?` : `Berikan Peran ${roleName}?`,
      desc: `${hasRole ? "Hapus" : "Tambahkan"} peran ${roleName} untuk ${fullName}.`,
      action: async () => {
        const res = await adminToggleUserRoleAction(userId, roleName, !hasRole);
        if (res.error) toast.error(res.error);
        else {
          toast.success(`Peran ${roleName} berhasil diperbarui.`);
          router.refresh();
        }
      },
    });
  }

  return (
    <Card className="p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-3.5 h-4 w-4 text-muted" />
          <Input
            placeholder="Cari nama atau email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="pl-9"
          />
        </div>
        <Select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="w-full sm:w-44"
        >
          <option value="ALL">Semua Status</option>
          <option value="Active">Active</option>
          <option value="Suspended">Suspended</option>
        </Select>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-border text-xs uppercase text-muted">
              <th className="py-2.5 pr-4">Pengguna</th>
              <th className="py-2.5 pr-4">Terdaftar</th>
              <th className="py-2.5 pr-4">Peran</th>
              <th className="py-2.5 pr-4">Status</th>
              <th className="py-2.5">Aksi</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {paged.map(({ user, roles }) => (
              <tr key={user.user_id}>
                <td className="py-3 pr-4">
                  <p className="font-bold text-ink">{user.full_name}</p>
                  <p className="text-xs text-muted">
                    {user.email} • {user.phone_number || "-"}
                  </p>
                </td>
                <td className="py-3 pr-4 text-xs text-muted">
                  {formatIndonesianDate(user.created_at)}
                </td>
                <td className="py-3 pr-4">
                  <div className="flex flex-wrap gap-1.5">
                    {(["Customer", "Owner", "Admin"] as RoleName[]).map((r) => {
                      const has = roles.includes(r);
                      return (
                        <button
                          key={r}
                          type="button"
                          onClick={() =>
                            askToggleRole(user.user_id, user.full_name, r, has)
                          }
                          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold border cursor-pointer ${
                            has
                              ? "bg-navy text-white border-navy"
                              : "bg-white text-muted border-border hover:border-navy/40"
                          }`}
                        >
                          {has ? `✓ ${r}` : `+ ${r}`}
                        </button>
                      );
                    })}
                  </div>
                </td>
                <td className="py-3 pr-4">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      user.account_status === "Active"
                        ? "bg-emerald-50 text-success"
                        : "bg-red-50 text-danger"
                    }`}
                  >
                    {user.account_status}
                  </span>
                </td>
                <td className="py-3">
                  <Button
                    type="button"
                    variant={
                      user.account_status === "Active" ? "danger" : "primary"
                    }
                    size="sm"
                    onClick={() =>
                      askToggleStatus(
                        user.user_id,
                        user.full_name,
                        user.account_status
                      )
                    }
                  >
                    {user.account_status === "Active" ? "Suspend" : "Aktifkan"}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-2 text-xs text-muted">
          <span>
            Halaman {page} dari {totalPages}
          </span>
          <div className="flex gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Sebelumnya
            </Button>
            <Button
              type="button"
              variant="secondary"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Berikutnya
            </Button>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmState)}
        title={confirmState?.title ?? ""}
        description={confirmState?.desc ?? ""}
        variant="primary"
        loading={loading}
        onConfirm={async () => {
          if (!confirmState) return;
          setLoading(true);
          await confirmState.action();
          setLoading(false);
          setConfirmState(null);
        }}
        onCancel={() => setConfirmState(null)}
      />
    </Card>
  );
}
