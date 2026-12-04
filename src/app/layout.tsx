import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import { Toaster } from "sonner";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { getCurrentUser } from "@/lib/auth";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  style: ["normal", "italic"],
});

export const metadata: Metadata = {
  title: {
    default: "RentMate Malang — Marketplace Sewa Motor Terpercaya di Malang",
    template: "%s | RentMate Malang",
  },
  description:
    "Sewa motor harian dan mingguan di Kota Malang dan Batu. Pilihan armada lengkap, harga transparan, bisa antar ke lokasi, dikelola admin terverifikasi.",
  openGraph: {
    title: "RentMate Malang — Marketplace Sewa Motor Terpercaya",
    description:
      "Sewa motor di Malang jadi lebih mudah, aman, dan transparan. Pilih motor favoritmu atau daftarkan motormu sebagai mitra.",
    type: "website",
    locale: "id_ID",
    siteName: "RentMate Malang",
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { user, profile, roles } = await getCurrentUser();

  return (
    <html lang="id" className={`${plusJakarta.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col bg-page-bg text-ink">
        <Navbar
          initialUser={
            user
              ? {
                  id: user.id,
                  email: user.email,
                  fullName: profile?.full_name,
                }
              : null
          }
          initialRoles={roles}
        />
        <main className="flex-1">{children}</main>
        <Footer />
        <Toaster position="top-right" richColors closeButton />
      </body>
    </html>
  );
}
