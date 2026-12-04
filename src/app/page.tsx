import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CalendarCheck,
  CheckCircle2,
  Clock,
  CreditCard,
  MapPin,
  Phone,
  ShieldCheck,
  Smile,
  Sparkles,
  Star,
  Truck,
  Users,
  Wallet,
} from "lucide-react";
import { createClient } from "@/lib/supabase/server";
import { buttonVariants } from "@/components/ui/button";
import { SectionLabel } from "@/components/shared/section-label";
import { MotorCard, type MotorCatalogItem } from "@/components/shared/motor-card";
import { EmptyState } from "@/components/shared/empty-state";
import { cn, formatRupiah } from "@/lib/utils";

export const dynamic = "force-dynamic";

const FALLBACK_TESTIMONIALS = [
  {
    review_id: "fallback-1",
    reviewer_name: "Rizky Pratama",
    rating: 5,
    comment:
      "Motor NMAX-nya bersih banget, tarikan enteng buat ke Batu dan Bromo. Proses serah terima cepat dan admin sangat responsif.",
  },
  {
    review_id: "fallback-2",
    reviewer_name: "Aulia Rahma",
    rating: 5,
    comment:
      "Enak banget bisa minta diantar langsung ke Stasiun Malang Kota Baru. Harganya jelas dari awal tanpa biaya tersembunyi.",
  },
  {
    review_id: "fallback-3",
    reviewer_name: "Dimas Saputra",
    rating: 5,
    comment:
      "Status booking terpantau real-time di dashboard. Cocok banget buat mahasiswa atau wisatawan yang butuh motor dadakan.",
  },
];

export default async function HomePage() {
  const supabase = await createClient();

  const [{ data: motors }, { data: reviews }] = await Promise.all([
    supabase
      .from("v_motorcycle_catalog")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(8),
    supabase
      .from("v_motorcycle_reviews")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(3),
  ]);

  const catalogMotors = (motors ?? []) as MotorCatalogItem[];
  const displayReviews =
    reviews && reviews.length > 0 ? reviews : FALLBACK_TESTIMONIALS;

  return (
    <div className="flex flex-col">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-br from-deep-navy via-navy to-royal text-white">
        <div className="hero-grid-pattern absolute inset-0 opacity-60" />
        <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-14 sm:px-6 lg:px-8 lg:pb-16 lg:pt-20">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <SectionLabel variant="dark" className="mb-5">
                Marketplace Sewa Motor #1 di Malang
              </SectionLabel>

              <h1 className="text-4xl font-extrabold italic uppercase leading-[0.95] tracking-tight sm:text-6xl lg:text-[64px]">
                RENTAL MOTOR
                <span className="mt-1 block text-yellow">MALANG</span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">
                Jelajahi Kota Malang dan Batu lebih bebas dengan armada motor
                terawat dari mitra terverifikasi. Pesan online, bisa antar ke
                lokasi Anda, dan status sewa transparan.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/motor"
                  className={cn(
                    buttonVariants({ variant: "accent", size: "lg" }),
                    "gap-2"
                  )}
                >
                  Sewa Sekarang
                  <ArrowRight className="h-5 w-5" />
                </Link>
                <a
                  href="#armada"
                  className={cn(
                    buttonVariants({ variant: "outline-light", size: "lg" })
                  )}
                >
                  Lihat Armada
                </a>
              </div>

              {/* 3 Feature Chips */}
              <div className="mt-10 flex flex-wrap items-center gap-3">
                {[
                  { icon: Sparkles, label: "Lengkap" },
                  { icon: Wallet, label: "Murah" },
                  { icon: CheckCircle2, label: "Mudah" },
                ].map((chip) => (
                  <div
                    key={chip.label}
                    className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-xs"
                  >
                    <chip.icon className="h-4 w-4 text-yellow" />
                    {chip.label}
                  </div>
                ))}
              </div>
            </div>

            {/* Hero Right: Motorcycle Image + Floating Cards */}
            <div className="relative lg:col-span-6">
              <div className="relative mx-auto max-w-lg rounded-[28px] border border-white/15 bg-white/95 p-4 shadow-2xl sm:p-6">
                <span className="absolute right-5 top-5 z-10 rounded-full bg-yellow px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-deep-navy shadow-sm">
                  BEST
                </span>

                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] bg-white">
                  <Image
                    src="/images/hero-motor.png"
                    alt="Armada Motor RentMate Malang"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 520px"
                    className="object-contain p-2"
                  />
                </div>

                {/* Floating White Mini-Card: Rating */}
                <div className="absolute -left-3 top-8 z-10 flex items-center gap-2.5 rounded-2xl border border-border bg-white px-4 py-2.5 text-ink shadow-lg sm:-left-6">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-yellow/20">
                    <Star className="h-5 w-5 fill-yellow text-yellow" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold leading-none">5.0</p>
                    <p className="mt-0.5 text-[11px] font-medium text-muted">
                      Rating Pelanggan
                    </p>
                  </div>
                </div>

                {/* Floating White Mini-Card: 2k+ Pengguna */}
                <div className="absolute -bottom-4 right-4 z-10 flex items-center gap-2.5 rounded-2xl border border-border bg-white px-4 py-2.5 text-ink shadow-lg sm:right-8">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy/10 text-navy">
                    <Users className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-extrabold leading-none">
                      2k+ Pengguna
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-muted">
                      Aktif di Malang
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. ABOUT STRIP */}
      <section className="border-b border-border bg-white">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <SectionLabel className="mb-3">Tentang Kami</SectionLabel>
              <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                RentMate Malang — Marketplace Sewa Motor
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                Kami menghubungkan wisatawan, mahasiswa, dan warga Malang dengan
                pemilik motor lokal maupun rental profesional. Setiap unit
                melewati proses verifikasi admin demi kenyamanan dan keamanan
                perjalanan Anda.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/motor"
                  className={cn(buttonVariants({ variant: "primary", size: "md" }))}
                >
                  Cari Motor Sekarang
                </Link>
                <Link
                  href="/register?role=owner"
                  className={cn(buttonVariants({ variant: "outline", size: "md" }))}
                >
                  Daftarkan Motor Anda
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 lg:col-span-6">
              {[
                { value: "50+", label: "Unit Motor Siap Pakai" },
                { value: "10K+", label: "Pelanggan Terlayani" },
                { value: "5+ Tahun", label: "Mitra Pemilik Berpengalaman" },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-[20px] border border-border bg-page-bg p-4 text-center sm:p-6"
                >
                  <p className="text-2xl font-extrabold text-navy sm:text-3xl">
                    {stat.value}
                  </p>
                  <p className="mt-1 text-xs font-medium text-muted sm:text-sm">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3. ARMADA SEWA MOTOR */}
      <section id="armada" className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <SectionLabel className="mb-3">Armada Kami</SectionLabel>
            <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Armada Sewa Motor
            </h2>
            <p className="mt-1.5 text-sm text-muted sm:text-base">
              Pilihan motor terbaru yang aktif dan siap disewa di Malang.
            </p>
          </div>
          <Link
            href="/motor"
            className={cn(buttonVariants({ variant: "outline", size: "md" }), "gap-2")}
          >
            Lihat Semua Armada
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8">
          {catalogMotors.length === 0 ? (
            <EmptyState
              title="Belum ada armada tersedia"
              description="Saat ini belum ada motor aktif di katalog. Silakan cek kembali beberapa saat lagi atau daftarkan motor Anda sebagai mitra."
              actionLabel="Jadi Mitra Pemilik"
              actionHref="/register?role=owner"
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {catalogMotors.map((motor) => (
                <MotorCard key={motor.motorcycle_id} motor={motor} />
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. SEWA DALAM 4 LANGKAH */}
      <section id="cara-sewa" className="bg-white py-16 border-y border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <SectionLabel className="mb-3">Cara Sewa</SectionLabel>
            <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
              Sewa dalam 4 Langkah
            </h2>
            <p className="mx-auto mt-2 max-w-2xl text-sm text-muted sm:text-base">
              Proses pemesanan cepat, aman, dan sepenuhnya tercatat secara digital.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                step: "01",
                icon: CalendarCheck,
                title: "Pilih motor & tanggal",
                desc: "Cari motor sesuai kebutuhan dan tentukan tanggal mulai serta selesai sewa.",
              },
              {
                step: "02",
                icon: Truck,
                title: "Pilih ambil sendiri / antar",
                desc: "Ambil langsung di lokasi atau pilih layanan antar ke alamat Anda di Malang.",
              },
              {
                step: "03",
                icon: CreditCard,
                title: "Bayar & konfirmasi",
                desc: "Pilih metode Transfer, QRIS, atau Cash lalu tunggu verifikasi admin.",
              },
              {
                step: "04",
                icon: Smile,
                title: "Nikmati perjalanan",
                desc: "Terima motor sesuai jadwal dan jelajahi Malang dengan tenang.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="relative rounded-[20px] border border-border bg-page-bg p-6 shadow-soft"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-navy text-yellow">
                    <item.icon className="h-6 w-6" />
                  </div>
                  <span className="text-2xl font-extrabold text-navy/15">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-5 text-base font-bold text-ink">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. KENAPA RENTMATE */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="text-center">
          <SectionLabel className="mb-3">Keunggulan</SectionLabel>
          <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
            Kenapa RentMate
          </h2>
          <p className="mx-auto mt-2 max-w-2xl text-sm text-muted sm:text-base">
            Dirancang khusus untuk memberikan rasa aman bagi penyewa maupun pemilik motor.
          </p>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: Users,
              title: "Multi-Owner Rental",
              desc: "Pilihan unit beragam dari berbagai pemilik individu maupun rental lokal terpercaya.",
            },
            {
              icon: MapPin,
              title: "Antar ke Lokasi",
              desc: "Layanan pengantaran dengan biaya dihitung transparan sesuai jarak jalan (Rp3.000/km).",
            },
            {
              icon: Clock,
              title: "Transparan",
              desc: "Status pembayaran, pengantaran, hingga serah terima motor terpantau real-time.",
            },
            {
              icon: ShieldCheck,
              title: "Dikelola Admin Terverifikasi",
              desc: "Setiap motor, pembayaran, dan pencairan dana diawasi oleh tim admin resmi.",
            },
          ].map((feat) => (
            <div
              key={feat.title}
              className="rounded-[20px] border border-border bg-white p-6 shadow-soft transition-transform hover:-translate-y-0.5"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-royal/10 text-royal">
                <feat.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-4 text-base font-bold text-ink">
                {feat.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                {feat.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. JADI MITRA */}
      <section id="jadi-mitra" className="bg-navy text-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SectionLabel variant="dark" className="mb-4">
                Kemitraan Pemilik Motor
              </SectionLabel>
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl">
                Punya Motor Nganggur?{" "}
                <span className="text-yellow">Jadi Mitra RentMate</span>
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-white/80">
                Daftarkan motor Anda di RentMate Malang dan dapatkan penghasilan
                pasif setiap hari. Anda bebas mengatur jadwal ketersediaan motor,
                sementara verifikasi pembayaran dikelola oleh admin.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/register?role=owner"
                  className={cn(
                    buttonVariants({ variant: "accent", size: "lg" }),
                    "gap-2"
                  )}
                >
                  Daftar Jadi Mitra
                  <ArrowRight className="h-5 w-5" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-[24px] border border-white/15 bg-deep-navy/90 p-6 shadow-xl sm:p-8">
                <div className="flex items-center gap-2 text-yellow">
                  <BadgeCheck className="h-5 w-5" />
                  <span className="text-xs font-bold uppercase tracking-wider">
                    Simulasi Pendapatan Mitra
                  </span>
                </div>
                <div className="mt-5 space-y-3.5 text-sm">
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="text-white/75">Harga Sewa Harian</span>
                    <span className="font-bold text-white">
                      {formatRupiah(100000)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-b border-white/10 pb-3">
                    <span className="text-white/75">Komisi Platform (10%)</span>
                    <span className="font-bold text-red-300">
                      -{formatRupiah(10000)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="font-semibold text-white">
                      Pendapatan Pemilik / Hari
                    </span>
                    <span className="text-xl font-extrabold text-yellow">
                      {formatRupiah(90000)}
                    </span>
                  </div>
                </div>
                <p className="mt-4 text-xs text-white/60">
                  *Biaya antar-jemput dikelola penuh oleh platform dan tidak
                  memotong pendapatan sewa Anda.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. TESTIMONI */}
      <section className="bg-deep-navy py-16 text-white border-t border-white/10">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <SectionLabel variant="dark" className="mb-3">
              Testimoni
            </SectionLabel>
            <h2 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
              Apa Kata Penyewa Kami
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-white/70 sm:text-base">
              Ulasan asli dari pelanggan yang telah menyewa melalui RentMate Malang.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {displayReviews.map((rev) => (
              <div
                key={rev.review_id}
                className="flex flex-col justify-between rounded-[20px] border border-white/15 bg-white/8 p-6 backdrop-blur-xs"
              >
                <div>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: rev.rating }).map((_, idx) => (
                      <Star
                        key={idx}
                        className="h-4 w-4 fill-yellow text-yellow"
                      />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-white/90">
                    &ldquo;{rev.comment || "Pelayanan sangat memuaskan!"}&rdquo;
                  </p>
                </div>
                <div className="mt-6 border-t border-white/10 pt-4">
                  <p className="text-sm font-bold text-white">
                    {rev.reviewer_name || "Pelanggan RentMate"}
                  </p>
                  <p className="text-xs text-yellow">Penyewa Terverifikasi</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. JAM OPERASIONAL & KONTAK */}
      <section className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-6 rounded-[24px] border border-border bg-white p-6 shadow-soft sm:p-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <SectionLabel className="mb-3">Jam Operasional</SectionLabel>
            <h2 className="text-2xl font-extrabold text-ink sm:text-3xl">
              Siap Membantu Perjalanan Anda Setiap Hari
            </h2>
            <p className="mt-2 text-sm text-muted sm:text-base">
              Tim verifikasi dan pengantaran kami beroperasi setiap hari untuk
              memastikan pesanan Anda berjalan lancar.
            </p>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-page-bg p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-muted">
                  Senin – Minggu
                </p>
                <p className="mt-1 text-lg font-extrabold text-navy">
                  07.00 – 21.00 WIB
                </p>
              </div>
              <div className="rounded-2xl bg-page-bg p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-muted">
                  Pemesanan Online
                </p>
                <p className="mt-1 text-lg font-extrabold text-navy">
                  24 Jam Otomatis
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-[20px] border border-border bg-page-bg p-6 lg:col-span-5">
            <h3 className="text-base font-bold text-ink">
              Hubungi Kantor Malang
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-muted">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-navy" />
                <span>Jl. Soekarno Hatta No. 45, Lowokwaru, Kota Malang</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-navy" />
                <span>+62 812-3456-7890 (WhatsApp &amp; Telepon)</span>
              </li>
            </ul>
            <div className="mt-6">
              <Link
                href="/motor"
                className={cn(
                  buttonVariants({ variant: "primary", size: "md" }),
                  "w-full"
                )}
              >
                Jelajahi Katalog Motor
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
