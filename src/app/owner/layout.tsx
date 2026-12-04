import Link from "next/link";
import { redirect } from "next/navigation";
import { Bike, CalendarCheck, LayoutDashboard, Wallet } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";

export default async function OwnerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, roles } = await getCurrentUser();
  if (!user) redirect("/login?redirect=/owner");
  if (!roles.includes("Owner")) redirect("/dashboard?error=forbidden_owner");

  const navItems = [
    { href: "/owner", label: "Ringkasan", icon: LayoutDashboard },
    { href: "/owner/motors", label: "Motor Saya", icon: Bike },
    { href: "/owner/bookings", label: "Pesanan Masuk", icon: CalendarCheck },
    { href: "/owner/earnings", label: "Pendapatan", icon: Wallet },
  ];

  return (
    <div className="min-h-[calc(100vh-10rem)]">
      <div className="border-b border-border bg-white">
        <div className="mx-auto flex max-w-7xl items-center gap-2 overflow-x-auto px-4 py-3 sm:px-6 lg:px-8">
          <span className="mr-2 rounded-full bg-navy/10 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-navy">
            Area Pemilik
          </span>
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold text-ink/80 hover:bg-page-bg hover:text-navy transition-colors"
            >
              <item.icon className="h-4 w-4 text-royal" />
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
