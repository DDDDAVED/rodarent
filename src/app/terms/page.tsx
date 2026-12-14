import type { Metadata } from "next";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Bike,
  CheckCircle2,
  CreditCard,
  FileText,
  Mail,
  Scale,
  ShieldCheck,
  Truck,
  Users,
} from "lucide-react";
import { SectionLabel } from "@/components/shared/section-label";
import { Card } from "@/components/ui/primitives";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Syarat & Ketentuan",
  description:
    "Syarat dan ketentuan penggunaan platform serta penyewaan motor di RentMate Malang untuk penyewa dan mitra pemilik kendaraan.",
};

const LAST_UPDATED = "14 Desember 2026";

const SECTIONS = [
  {
    id: "ketentuan-umum",
    number: "01",
    title: "Ketentuan Umum & Definisi",
    icon: FileText,
    items: [
      "RentMate Malang adalah platform marketplace penyewaan sepeda motor di wilayah Kota Malang, Kota Batu, dan sekitarnya yang menghubungkan Penyewa dengan Mitra Pemilik Motor terverifikasi.",
      "Dengan mengakses, mendaftar, atau melakukan pemesanan melalui situs web RentMate Malang, Anda menyatakan telah membaca, memahami, dan menyetujui seluruh Syarat & Ketentuan ini.",
      "\"Penyewa\" adalah pengguna terdaftar yang melakukan pemesanan dan penyewaan unit sepeda motor melalui platform.",
      "\"Mitra Pemilik\" adalah pihak pemilik kendaraan yang mendaftarkan unit sepeda motornya untuk disewakan dan telah melalui proses verifikasi Admin.",
    ],
  },
  {
    id: "persyaratan-penyewa",
    number: "02",
    title: "Persyaratan Penyewa",
    icon: ShieldCheck,
    items: [
      "Penyewa wajib berusia minimal 17 tahun dan memiliki Kartu Tanda Penduduk (KTP) atau paspor yang masih berlaku serta Surat Izin Mengemudi (SIM C) aktif.",
      "Data diri yang didaftarkan pada akun (nama lengkap, email, dan nomor WhatsApp/telepon aktif) wajib benar dan dapat dipertanggungjawabkan.",
      "Mitra Pemilik atau Admin berhak meminta verifikasi identitas asli (KTP/SIM C/kartu mahasiswa) saat serah terima unit berlangsung.",
      "RentMate Malang berhak menolak atau menangguhkan akun apabila ditemukan indikasi pemalsuan identitas, pelanggaran aturan, atau riwayat sewa bermasalah.",
    ],
  },
  {
    id: "pemesanan-pembayaran",
    number: "03",
    title: "Pemesanan, Harga & Pembayaran",
    icon: CreditCard,
    items: [
      "Tarif sewa yang tertera pada halaman katalog adalah harga sewa harian per unit dalam mata uang Rupiah (IDR), belum termasuk biaya antar-jemput apabila memilih layanan pengantaran.",
      "Pemesanan dianggap aktif setelah Penyewa menyelesaikan pengisian detail sewa dan melakukan pembayaran sesuai instruksi pada halaman checkout.",
      "Seluruh transaksi pembayaran dipantau dan diverifikasi oleh sistem serta Admin RentMate Malang demi keamanan Penyewa dan Mitra Pemilik.",
      "Tidak ada biaya tersembunyi di luar rincian yang ditampilkan pada ringkasan pemesanan sebelum pembayaran dilakukan.",
    ],
  },
  {
    id: "serah-terima",
    number: "04",
    title: "Penyerahan, Antar-Jemput & Pengembalian",
    icon: Truck,
    items: [
      "Penyewa dapat memilih pengambilan unit langsung di lokasi kantor/mitra atau layanan antar-jemput ke alamat tujuan (seperti Stasiun Malang, terminal, hotel, atau kampus) sesuai ketersediaan.",
      "Saat serah terima unit, Penyewa wajib memeriksa kondisi fisik kendaraan, kelengkapan surat (STNK), serta perlengkapan standar (minimal 2 helm dan jas hujan jika tersedia) bersama petugas atau Mitra Pemilik.",
      "Pengembalian unit wajib dilakukan tepat waktu sesuai tanggal dan jam berakhirnya masa sewa yang tertera pada detail booking.",
      "Apabila Penyewa ingin memperpanjang masa sewa, konfirmasi wajib dilakukan minimal 6 jam sebelum masa sewa berakhir dan bergantung pada ketersediaan unit.",
    ],
  },
  {
    id: "penggunaan-larangan",
    number: "05",
    title: "Penggunaan Kendaraan & Larangan",
    icon: Bike,
    items: [
      "Kendaraan hanya boleh dikendarai oleh Penyewa yang terdaftar dan memiliki SIM C yang sah, serta wajib mematuhi seluruh peraturan lalu lintas yang berlaku.",
      "Area penggunaan standar mencakup wilayah Malang Raya (Kota Malang, Kabupaten Malang, dan Kota Batu). Penggunaan ke luar wilayah Malang Raya (misalnya ke kawasan Bromo atau luar kota) wajib mendapatkan izin tertulis terlebih dahulu dari Mitra Pemilik/Admin.",
      "Dilarang keras memindahtangankan, menyewakan kembali, menggadaikan, atau menggunakan unit untuk kegiatan ilegal, balapan liar, atau pengangkutan barang berbahaya.",
      "Penyewa bertanggung jawab penuh atas pengisian bahan bakar selama masa sewa serta menjaga kebersihan dan keamanan kendaraan (termasuk mengunci setang dan memarkir di tempat aman).",
    ],
  },
  {
    id: "kerusakan-denda",
    number: "06",
    title: "Kerusakan, Kehilangan & Keterlambatan",
    icon: AlertTriangle,
    items: [
      "Keterlambatan pengembalian unit tanpa konfirmasi atau persetujuan perpanjangan dapat dikenakan biaya tambahan sesuai tarif keterlambatan yang berlaku.",
      "Kerusakan ringan maupun berat akibat kelalaian Penyewa selama masa sewa menjadi tanggung jawab Penyewa untuk biaya perbaikan di bengkel resmi atau sesuai kesepakatan dengan Mitra Pemilik.",
      "Apabila terjadi kehilangan unit kendaraan, STNK, kunci, atau helm akibat kelalaian Penyewa, Penyewa wajib segera melapor kepada Admin dan Mitra Pemilik serta bertanggung jawab atas penggantian sesuai nilai kerugian yang wajar.",
      "Segala bentuk tilang elektronik (ETLE) atau pelanggaran lalu lintas yang terjadi selama masa sewa menjadi tanggung jawab penuh Penyewa.",
    ],
  },
  {
    id: "pembatalan-refund",
    number: "07",
    title: "Pembatalan & Pengembalian Dana",
    icon: CheckCircle2,
    items: [
      "Pembatalan pesanan yang diajukan minimal 24 jam sebelum waktu mulai sewa berhak mendapatkan pengembalian dana sesuai kebijakan verifikasi Admin.",
      "Pembatalan mendadak (kurang dari 24 jam sebelum waktu mulai sewa) atau ketidakhadiran Penyewa saat serah terima dapat dikenakan potongan biaya pembatalan.",
      "Apabila pembatalan disebabkan oleh kendala teknis mendadak dari pihak Mitra Pemilik sehingga unit tidak tersedia, Penyewa berhak memilih penggantian unit setara atau pengembalian dana penuh (100%).",
    ],
  },
  {
    id: "ketentuan-mitra",
    number: "08",
    title: "Ketentuan Mitra Pemilik Motor",
    icon: Users,
    items: [
      "Mitra Pemilik wajib menyediakan unit sepeda motor dalam kondisi prima, aman dikendarai, bersih, dan dilengkapi surat-surat kendaraan (STNK) serta pajak yang masih berlaku.",
      "Informasi foto, spesifikasi, harga sewa, dan ketersediaan unit yang dicantumkan pada platform harus akurat dan selalu diperbarui.",
      "Pendapatan hasil sewa akan diproses ke saldo Mitra Pemilik setelah masa sewa selesai dan terverifikasi tanpa sengketa, sesuai jadwal pencairan (payout) platform.",
    ],
  },
  {
    id: "hukum-perubahan",
    number: "09",
    title: "Batasan Tanggung Jawab & Perubahan Ketentuan",
    icon: Scale,
    items: [
      "RentMate Malang berperan sebagai fasilitator platform dan pengelola verifikasi transaksi antara Penyewa dan Mitra Pemilik, serta tidak bertanggung jawab atas kecelakaan lalu lintas atau kerugian pribadi akibat kelalaian berkendara.",
      "Sengketa yang timbul antara Penyewa dan Mitra Pemilik akan dimediasi terlebih dahulu oleh Admin RentMate Malang secara adil dan transparan.",
      "RentMate Malang berhak memperbarui Syarat & Ketentuan ini sewaktu-waktu. Perubahan akan mulai berlaku sejak tanggal pembaruan yang tercantum pada halaman ini.",
    ],
  },
] as const;

export default function TermsPage() {
  return (
    <div className="flex flex-col">
      {/* Header Banner */}
      <section className="relative overflow-hidden bg-gradient-to-br from-deep-navy via-navy to-royal text-white">
        <div className="hero-grid-pattern absolute inset-0 opacity-50" />
        <div className="relative mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
          <SectionLabel variant="dark" className="mb-4">
            Dokumen Legal &amp; Kebijakan
          </SectionLabel>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl">
            Syarat &amp; Ketentuan{" "}
            <span className="text-yellow">RentMate Malang</span>
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
            Panduan lengkap mengenai hak, kewajiban, serta aturan penggunaan
            layanan sewa motor bagi Penyewa dan Mitra Pemilik di platform
            RentMate Malang.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium text-white/85">
            Terakhir diperbarui: {LAST_UPDATED}
          </p>
        </div>
      </section>

      {/* Content */}
      <section className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        {/* Quick Navigation */}
        <Card className="mb-8 p-5 sm:p-6">
          <p className="text-xs font-bold uppercase tracking-wider text-royal">
            Daftar Isi
          </p>
          <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {SECTIONS.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="flex items-center gap-2 rounded-xl px-2.5 py-1.5 text-sm font-medium text-ink transition-colors hover:bg-page-bg hover:text-royal"
              >
                <span className="text-xs font-extrabold text-royal">
                  {section.number}.
                </span>
                <span className="truncate">{section.title}</span>
              </a>
            ))}
          </div>
        </Card>

        {/* Sections */}
        <div className="space-y-6">
          {SECTIONS.map((section) => {
            const Icon = section.icon;
            return (
              <Card
                key={section.id}
                id={section.id}
                className="scroll-mt-24 p-6 sm:p-8"
              >
                <div className="flex items-start gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-navy/8 text-royal">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-royal">
                        Pasal {section.number}
                      </span>
                    </div>
                    <h2 className="mt-0.5 text-lg font-extrabold text-ink sm:text-xl">
                      {section.title}
                    </h2>
                    <ul className="mt-4 space-y-3">
                      {section.items.map((item, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-sm leading-relaxed text-muted sm:text-[15px]"
                        >
                          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-yellow" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Bottom CTA */}
        <Card className="mt-10 border-navy/15 bg-gradient-to-br from-deep-navy to-navy p-6 text-white sm:p-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <h2 className="text-lg font-extrabold sm:text-xl">
                Punya pertanyaan terkait syarat &amp; ketentuan?
              </h2>
              <p className="mt-1.5 text-sm text-white/75">
                Tim admin RentMate Malang siap membantu Anda setiap hari melalui
                email atau WhatsApp.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href="mailto:halo@rentmatemalang.id"
                className={cn(
                  buttonVariants({ variant: "outline", size: "md" }),
                  "border-white/25 bg-white/10 text-white hover:bg-white/20"
                )}
              >
                <Mail className="mr-2 h-4 w-4" />
                Hubungi Admin
              </a>
              <Link
                href="/motor"
                className={cn(
                  buttonVariants({ variant: "accent", size: "md" }),
                  "gap-2"
                )}
              >
                Lihat Armada Motor
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
}
