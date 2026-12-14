import Link from "next/link";
import { Bike, Mail, MapPin, Phone } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-deep-navy text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-yellow text-deep-navy">
                <Bike className="h-5 w-5" />
              </div>
              <div>
                <p className="text-lg font-extrabold tracking-tight">
                  RentMate <span className="text-yellow">Malang</span>
                </p>
                <p className="text-xs text-white/60">
                  Marketplace Sewa Motor Kota Malang &amp; Batu
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/75">
              Platform penyewaan motor terpercaya di Malang yang menghubungkan
              penyewa dengan pemilik motor terverifikasi. Proses transparan,
              opsi antar-jemput, dan dukungan admin setiap hari.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-yellow">
              Navigasi
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-white/75">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Beranda
                </Link>
              </li>
              <li>
                <Link href="/motor" className="hover:text-white transition-colors">
                  Armada Motor
                </Link>
              </li>
              <li>
                <Link href="/#cara-sewa" className="hover:text-white transition-colors">
                  Cara Sewa
                </Link>
              </li>
              <li>
                <Link href="/register?role=owner" className="hover:text-white transition-colors">
                  Jadi Mitra Pemilik
                </Link>
              </li>
              <li>
                <Link href="/terms" className="hover:text-white transition-colors">
                  Syarat &amp; Ketentuan
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-yellow">
              Kontak Kami
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-white/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-yellow" />
                <span>Jl. Soekarno Hatta No. 45, Lowokwaru, Kota Malang</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-yellow" />
                <span>+62 812-3456-7890</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-yellow" />
                <span>halo@rentmatemalang.id</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/55 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} RentMate Malang. Seluruh hak cipta dilindungi.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/terms" className="hover:text-white transition-colors">
              Syarat &amp; Ketentuan
            </Link>
            <span aria-hidden="true" className="text-white/25">&bull;</span>
            <p>Dikelola dengan standar keamanan &amp; verifikasi admin.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
