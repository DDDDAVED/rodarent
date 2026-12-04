"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Bike,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  Store,
  User,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { RoleName } from "@/types/database";

interface NavbarProps {
  initialUser: {
    id: string;
    email?: string;
    fullName?: string;
  } | null;
  initialRoles: RoleName[];
}

const NAV_LINKS = [
  { href: "/", label: "Beranda" },
  { href: "/motor", label: "Armada" },
  { href: "/#cara-sewa", label: "Cara Sewa" },
  { href: "/#jadi-mitra", label: "Jadi Mitra" },
];

export function Navbar({ initialUser, initialRoles }: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isOwner = initialRoles.includes("Owner");
  const isAdmin = initialRoles.includes("Admin");

  async function handleLogout() {
    setLoggingOut(true);
    const supabase = createClient();
    await supabase.auth.signOut();
    setMenuOpen(false);
    setMobileOpen(false);
    toast.success("Berhasil keluar dari akun.");
    router.push("/");
    router.refresh();
    setLoggingOut(false);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-yellow shadow-xs">
            <Bike className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="block text-base font-extrabold tracking-tight text-navy">
              RentMate <span className="text-royal">Malang</span>
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-muted">
              Sewa Motor Terpercaya
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden items-center gap-7 md:flex">
          {NAV_LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "text-sm font-semibold transition-colors",
                  active ? "text-royal" : "text-ink/80 hover:text-royal"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Auth / Role Menu */}
        <div className="hidden items-center gap-2.5 md:flex">
          {!initialUser ? (
            <>
              <Link
                href="/login"
                className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
              >
                Masuk
              </Link>
              <Link
                href="/register"
                className={cn(buttonVariants({ variant: "primary", size: "sm" }))}
              >
                Daftar
              </Link>
            </>
          ) : (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 rounded-[12px] border border-border bg-page-bg px-3.5 py-2 text-sm font-semibold text-ink hover:border-navy/30 cursor-pointer"
              >
                <User className="h-4 w-4 text-navy" />
                <span className="max-w-[140px] truncate">
                  {initialUser.fullName || initialUser.email || "Akun Saya"}
                </span>
                <ChevronDown className="h-4 w-4 text-muted" />
              </button>

              {menuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setMenuOpen(false)}
                  />
                  <div className="absolute right-0 z-20 mt-2 w-56 rounded-[16px] border border-border bg-white p-1.5 shadow-xl">
                    <Link
                      href="/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink hover:bg-page-bg"
                    >
                      <LayoutDashboard className="h-4 w-4 text-navy" />
                      Dashboard
                    </Link>
                    {isOwner && (
                      <Link
                        href="/owner"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink hover:bg-page-bg"
                      >
                        <Store className="h-4 w-4 text-royal" />
                        Dashboard Owner
                      </Link>
                    )}
                    {isAdmin && (
                      <Link
                        href="/admin"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-ink hover:bg-page-bg"
                      >
                        <ShieldCheck className="h-4 w-4 text-success" />
                        Admin Panel
                      </Link>
                    )}
                    <div className="my-1 border-t border-border" />
                    <button
                      type="button"
                      disabled={loggingOut}
                      onClick={handleLogout}
                      className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-danger hover:bg-red-50 cursor-pointer"
                    >
                      <LogOut className="h-4 w-4" />
                      {loggingOut ? "Keluar..." : "Keluar"}
                    </button>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-border text-ink md:hidden"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-border bg-white px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2.5 text-sm font-semibold text-ink hover:bg-page-bg"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="mt-4 border-t border-border pt-4">
            {!initialUser ? (
              <div className="grid grid-cols-2 gap-2.5">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className={cn(buttonVariants({ variant: "outline", size: "sm" }))}
                >
                  Masuk
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className={cn(buttonVariants({ variant: "primary", size: "sm" }))}
                >
                  Daftar
                </Link>
              </div>
            ) : (
              <div className="flex flex-col gap-1.5">
                <Link
                  href="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-ink hover:bg-page-bg"
                >
                  <LayoutDashboard className="h-4 w-4 text-navy" />
                  Dashboard
                </Link>
                {isOwner && (
                  <Link
                    href="/owner"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-ink hover:bg-page-bg"
                  >
                    <Store className="h-4 w-4 text-royal" />
                    Dashboard Owner
                  </Link>
                )}
                {isAdmin && (
                  <Link
                    href="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-ink hover:bg-page-bg"
                  >
                    <ShieldCheck className="h-4 w-4 text-success" />
                    Admin Panel
                  </Link>
                )}
                <button
                  type="button"
                  disabled={loggingOut}
                  onClick={handleLogout}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-semibold text-danger hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" />
                  {loggingOut ? "Keluar..." : "Keluar"}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
