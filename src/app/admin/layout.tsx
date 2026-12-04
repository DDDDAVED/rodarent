import Link from "next/link";
import { redirect } from "next/navigation";
import {
  Banknote,
  Bike,
  CalendarCheck,
  CreditCard,
  LayoutDashboard,
  MapPin,
  MessageSquareWarning,
  Truck,
  Users,
} from "lucide-react";
import { getCurrentUser } from "@/lib/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, roles } = await getCurrentUser();
  if (!user) redirect("/login?redirect=/admin");
  if (!roles.includes("Admin")) redirect("/dashboard?error=forbidden_admin");

  const navItems = [
    { href: "/admin", label: "Ringkasan", icon: LayoutDashboard },
    { href: "/admin/users", label: "Pengguna", icon: Users },
    { href: "/admin/motors", label: "Verifikasi Motor", icon: Bike },
    { href: "/admin/bookings", label: "Pesanan", icon: CalendarCheck },
    { href: "/admin/payments", label: "Pembayaran", icon: CreditCard },
    { href: "/admin/deliveries", label: "Pengantaran", icon: Truck },
    { href: "/admin/payouts", label: "Pencairan", icon: Banknote },
    { href: "/admin/reviews", label: "Ulasan", icon: MessageSquareWarning },
    { href: "/admin/offices", label: "Kantor", icon: MapPin },
  ];

  return (
    <div className="min-h-[calc(100vh-10rem)]">
      <div className="border-b border-border bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-1.5 overflow-x-auto px-4 py-3 sm:px-6 lg:px-8">
          <span className="mr-2 shrink-0 rounded-full bg-navy px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-yellow">
            Admin Panel
          </span>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold text-ink/80 hover:bg-page-bg hover:text-navy transition-colors"
            >
              <item.icon className="h-3.5 w-3.5 text-royal" />
              {item.label}
            </Link>
          ))}
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {children}
      </div>
    </div>
  );
}
