import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatRupiah(amount: number | null | undefined): string {
  const safe = Number.isFinite(Number(amount)) ? Number(amount) : 0;
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(safe);
}

export function formatIndonesianDate(
  dateInput: string | Date | null | undefined,
  withTime = false
): string {
  if (!dateInput) return "-";
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    ...(withTime
      ? { hour: "2-digit", minute: "2-digit", hour12: false }
      : {}),
  }).format(date);
}

export function mapDbErrorMessage(error: { code?: string; message?: string } | null | undefined): string {
  if (!error) return "Terjadi kesalahan yang tidak diketahui.";
  const msg = error.message ?? "";
  if (error.code === "23P01" || msg.includes("23P01")) {
    return "Motor sudah dipesan pada tanggal tersebut";
  }
  if (msg.toLowerCase().includes("own motorcycle")) {
    return "Anda tidak dapat menyewa motor milik Anda sendiri.";
  }
  if (msg.toLowerCase().includes("not authenticated") || msg.toLowerCase().includes("jwt")) {
    return "Silakan masuk terlebih dahulu untuk melanjutkan.";
  }
  if (msg.toLowerCase().includes("overlap")) {
    return "Rentang tanggal bertabrakan dengan pesanan atau blokir yang sudah ada.";
  }
  if (msg.toLowerCase().includes("duplicate")) {
    return "Data yang sama sudah terdaftar.";
  }
  return msg || "Operasi gagal dilakukan.";
}
