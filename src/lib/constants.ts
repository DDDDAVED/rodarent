import type {
  BookingStatus,
  DeliveryStatus,
  EarningStatus,
  ListingStatus,
  OwnerRentalStatus,
  PaymentMethod,
  PaymentStatus,
  PayoutStatus,
} from "@/types/database";

export const DELIVERY_PRICE_PER_KM = 3000;

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  Pending: "Menunggu Pembayaran",
  Confirmed: "Terkonfirmasi",
  Active: "Sedang Disewa",
  Completed: "Selesai",
  Cancelled: "Dibatalkan",
};

export const LISTING_STATUS_LABELS: Record<ListingStatus, string> = {
  Pending: "Menunggu Verifikasi",
  Active: "Aktif",
  Inactive: "Nonaktif",
  Rejected: "Ditolak",
};

export const PAYMENT_STATUS_LABELS: Record<PaymentStatus, string> = {
  Pending: "Menunggu Verifikasi",
  Paid: "Lunas",
  Failed: "Gagal",
  Refunded: "Dikembalikan",
};

export const DELIVERY_STATUS_LABELS: Record<DeliveryStatus, string> = {
  Pending: "Menunggu Pengantaran",
  "On Delivery": "Dalam Pengantaran",
  Delivered: "Terkirim",
};

export const EARNING_STATUS_LABELS: Record<EarningStatus, string> = {
  Pending: "Tertunda",
  Available: "Tersedia",
  Paid: "Dicairkan",
};

export const PAYOUT_STATUS_LABELS: Record<PayoutStatus, string> = {
  Pending: "Diproses Admin",
  Processed: "Selesai",
  Failed: "Gagal",
};

export const OWNER_RENTAL_STATUS_LABELS: Record<OwnerRentalStatus, string> = {
  Tersedia: "Tersedia",
  Dipesan: "Dipesan",
  "Sedang Disewa": "Sedang Disewa",
  Diblokir: "Diblokir",
  "Tidak Aktif": "Tidak Aktif",
};

export const PAYMENT_INSTRUCTIONS: Record<
  PaymentMethod,
  {
    title: string;
    subtitle: string;
    accountLabel: string;
    accountValue: string;
    accountHolder: string;
    notes: string[];
  }
> = {
  Transfer: {
    title: "Transfer Bank (BCA / BRI / Mandiri)",
    subtitle: "Transfer sesuai nominal total ke rekening resmi RentMate Malang",
    accountLabel: "BCA Virtual / Rekening",
    accountValue: "8290-4412-9081",
    accountHolder: "PT RentMate Malang Nusantara",
    notes: [
      "Pastikan nominal transfer sama persis hingga digit terakhir.",
      "Simpan bukti transfer bila diminta oleh admin untuk verifikasi.",
      "Verifikasi admin biasanya diproses dalam 5–15 menit di jam operasional.",
    ],
  },
  QRIS: {
    title: "QRIS Nasional",
    subtitle: "Scan kode QRIS melalui aplikasi e-wallet atau mobile banking",
    accountLabel: "Merchant ID",
    accountValue: "ID1020039481203 (RentMate Malang)",
    accountHolder: "RentMate Malang Official",
    notes: [
      "Mendukung GoPay, OVO, DANA, ShopeePay, dan seluruh mobile banking.",
      "Setelah membayar, klik tombol Konfirmasi Pembayaran agar masuk antrean verifikasi.",
    ],
  },
  Cash: {
    title: "Bayar Tunai di Kantor / Saat Serah Terima",
    subtitle: "Pembayaran tunai langsung kepada petugas atau admin resmi",
    accountLabel: "Lokasi Kantor",
    accountValue: "Jl. Soekarno Hatta No. 45, Lowokwaru, Kota Malang",
    accountHolder: "Kasir RentMate Malang",
    notes: [
      "Tunjukkan ID Booking Anda kepada petugas saat pembayaran tunai.",
      "Status booking akan dikonfirmasi setelah petugas/admin menandai pembayaran lunas.",
    ],
  },
};

export const MALANG_DEFAULT_CENTER = {
  lat: -7.9666,
  lng: 112.6326,
};
