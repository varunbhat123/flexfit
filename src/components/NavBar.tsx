"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { trpc } from "@/lib/trpc";
import { MemberPassModal } from "@/components/member-pass-modal";

export function NavBar() {
  const router = useRouter();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [memberPassOpen, setMemberPassOpen] = useState(false);

  const utils = trpc.useUtils();
  const { data: user } = trpc.auth.me.useQuery();
  const { data: profile } = trpc.members.profile.useQuery(undefined, {
    enabled: !!user,
  });
  const { data: unreadCount } = trpc.notifications.unreadCount.useQuery(undefined, {
    enabled: !!user,
    refetchInterval: 30000,
  });

  const logout = trpc.auth.logout.useMutation({
    onSuccess: async () => {
      await utils.invalidate();
      router.push("/login");
    },
  });

  const isActive = (path: string) => {
    if (path === "/") return pathname === "/";
    return pathname === path || pathname.startsWith(path + "/");
  };

  const linkStyle = (path: string) =>
    `relative flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl transition-all duration-200 ${
      isActive(path)
        ? "bg-[#ccff00]/10 text-[#ccff00] border border-[#ccff00]/30 shadow-[0_0_12px_rgba(204,255,0,0.15)]"
        : "text-slate-400 hover:text-white hover:bg-slate-800/60 border border-transparent"
    }`;

  const getInitials = (name: string) => {
    const parts = name.trim().split(" ");
    if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
    return name.slice(0, 2).toUpperCase();
  };

  const isAdmin = user?.role === "admin";

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#1e2230] bg-[#090a0f]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
          {/* Brand & Desktop Navigation */}
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2 font-black tracking-wider text-white text-base">
              <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[#ccff00] text-[#090a0f] font-bold text-sm shadow-[0_0_15px_rgba(204,255,0,0.3)]">
                ⚡
              </span>
              <span>
                FLEXFIT<span className="text-[#ccff00]">.</span>
              </span>
            </Link>

            {/* Desktop Nav Links */}
            <nav className="hidden md:flex items-center gap-1.5">
              <Link href="/" className={linkStyle("/")}>
                Overview
              </Link>

              {/* Hide Schedule, Store, and My Bookings for Admin users */}
              {!isAdmin && (
                <>
                  <Link href="/schedule" className={linkStyle("/schedule")}>
                    Schedule
                  </Link>

                  <Link href="/store" className={linkStyle("/store")}>
                    Store
                    <span className="rounded-full bg-[#ccff00]/20 px-1.5 py-0.5 text-[9px] font-bold text-[#ccff00] border border-[#ccff00]/40">
                      New
                    </span>
                  </Link>
                </>
              )}

              {user && !isAdmin && (
                <>
                  <Link href="/dashboard" className={linkStyle("/dashboard")}>
                    My Bookings
                  </Link>
                  <Link href="/waitlist" className={linkStyle("/waitlist")}>
                    Waitlist
                  </Link>
                </>
              )}

              {user?.role === "trainer" && (
                <Link href="/trainer/schedule" className={linkStyle("/trainer/schedule")}>
                  My Schedule
                </Link>
              )}

              {isAdmin && (
                <>
                  <Link href="/admin" className={linkStyle("/admin")}>
                    Admin
                  </Link>
                  <Link href="/admin/attendance" className={linkStyle("/admin/attendance")}>
                    Attendance
                  </Link>
                </>
              )}

              {(isAdmin || user?.role === "trainer") && (
                <Link href="/kiosk" className={linkStyle("/kiosk")}>
                  Kiosk
                </Link>
              )}
            </nav>
          </div>

          {/* Right Section: Digital Pass, Status, Notifications & Auth */}
          <div className="flex items-center gap-3">
            {/* Digital Pass Button (Hidden for Admin users) */}
            {user && !isAdmin && (
              <button
                onClick={() => setMemberPassOpen(true)}
                className="hidden sm:flex items-center gap-1.5 rounded-xl border border-[#ccff00]/30 bg-[#ccff00]/10 px-3 py-1.5 text-xs font-bold text-[#ccff00] transition hover:bg-[#ccff00]/20 hover:border-[#ccff00] shadow-[0_0_10px_rgba(204,255,0,0.1)]"
              >
                <span>🪪</span>
                <span>Digital Pass</span>
              </button>
            )}

            {/* LIVE Indicator Badge */}
            <div className="hidden lg:flex items-center gap-1.5 rounded-full bg-emerald-950/80 px-2.5 py-1 text-[11px] font-semibold text-emerald-400 border border-emerald-800/60 shadow-sm">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>LIVE</span>
            </div>

            {/* Notification Button */}
            {user && (
              <Link
                href="/notifications"
                className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-[#12141c] border border-[#1e2230] text-slate-300 transition hover:border-[#ccff00]/40 hover:text-white"
                title="Notifications"
              >
                <span className="text-sm">🔔</span>
                {unreadCount && unreadCount > 0 ? (
                  <span className="absolute -right-1 -top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#ccff00] text-[10px] font-black text-[#090a0f] shadow-[0_0_8px_rgba(204,255,0,0.5)]">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                ) : null}
              </Link>
            )}

            {/* User Profile & Sign Out / Sign In */}
            {user ? (
              <div className="flex items-center gap-2.5">
                <div className="hidden sm:flex items-center gap-2 rounded-xl bg-[#12141c] border border-[#1e2230] px-2.5 py-1.5">
                  <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-[#ccff00]/20 text-[10px] font-bold text-[#ccff00] border border-[#ccff00]/30">
                    {getInitials(user.name)}
                  </div>
                  <span className="text-xs font-semibold text-slate-200 max-w-[120px] truncate">
                    {user.name}
                  </span>
                </div>

                <button
                  className="rounded-xl border border-[#1e2230] bg-[#181b26] px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-rose-950/60 hover:text-rose-400 hover:border-rose-800/60 disabled:opacity-50"
                  onClick={() => logout.mutate()}
                  disabled={logout.isPending}
                >
                  Sign out
                </button>
              </div>
            ) : (
              <Link
                href="/login"
                className="rounded-xl bg-[#ccff00] px-4 py-1.5 text-xs font-bold text-[#090a0f] shadow-[0_0_15px_rgba(204,255,0,0.2)] transition hover:bg-[#b3e600]"
              >
                Sign in
              </Link>
            )}

            {/* Mobile Menu Toggle Button */}
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#12141c] border border-[#1e2230] text-slate-300 md:hidden"
              aria-label="Toggle menu"
            >
              {mobileMenuOpen ? "✕" : "☰"}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Drawer */}
        {mobileMenuOpen && (
          <div className="border-t border-[#1e2230] bg-[#0c0e14] px-4 py-4 md:hidden space-y-2">
            {user && (
              <div className="flex items-center justify-between mb-3 pb-3 border-b border-[#1e2230]">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#ccff00]/20 text-xs font-bold text-[#ccff00] border border-[#ccff00]/30">
                    {getInitials(user.name)}
                  </div>
                  <div>
                    <p className="text-xs font-bold text-white">{user.name}</p>
                    <p className="text-[10px] text-slate-400 capitalize">{user.role} Account</p>
                  </div>
                </div>
                {!isAdmin && (
                  <button
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setMemberPassOpen(true);
                    }}
                    className="rounded-xl border border-[#ccff00]/40 bg-[#ccff00]/10 px-3 py-1.5 text-xs font-bold text-[#ccff00]"
                  >
                    🪪 Pass
                  </button>
                )}
              </div>
            )}

            <div className="grid gap-1">
              <Link
                href="/"
                onClick={() => setMobileMenuOpen(false)}
                className={linkStyle("/")}
              >
                Overview
              </Link>

              {!isAdmin && (
                <>
                  <Link
                    href="/schedule"
                    onClick={() => setMobileMenuOpen(false)}
                    className={linkStyle("/schedule")}
                  >
                    Schedule
                  </Link>

                  <Link
                    href="/store"
                    onClick={() => setMobileMenuOpen(false)}
                    className={linkStyle("/store")}
                  >
                    Store
                  </Link>
                </>
              )}

              {user && !isAdmin && (
                <>
                  <Link
                    href="/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className={linkStyle("/dashboard")}
                  >
                    My Bookings
                  </Link>
                  <Link
                    href="/waitlist"
                    onClick={() => setMobileMenuOpen(false)}
                    className={linkStyle("/waitlist")}
                  >
                    Waitlist
                  </Link>
                </>
              )}

              {user?.role === "trainer" && (
                <Link
                  href="/trainer/schedule"
                  onClick={() => setMobileMenuOpen(false)}
                  className={linkStyle("/trainer/schedule")}
                >
                  My Schedule
                </Link>
              )}

              {isAdmin && (
                <>
                  <Link
                    href="/admin"
                    onClick={() => setMobileMenuOpen(false)}
                    className={linkStyle("/admin")}
                  >
                    Admin
                  </Link>
                  <Link
                    href="/admin/attendance"
                    onClick={() => setMobileMenuOpen(false)}
                    className={linkStyle("/admin/attendance")}
                  >
                    Attendance
                  </Link>
                </>
              )}

              {(isAdmin || user?.role === "trainer") && (
                <Link
                  href="/kiosk"
                  onClick={() => setMobileMenuOpen(false)}
                  className={linkStyle("/kiosk")}
                >
                  Kiosk
                </Link>
              )}
            </div>
          </div>
        )}
      </header>

      {user && !isAdmin && (
        <MemberPassModal
          isOpen={memberPassOpen}
          onClose={() => setMemberPassOpen(false)}
          memberName={user.name}
          memberEmail={user.email}
          memberId={user.id}
          planName={profile?.membership?.planName ?? "FlexFit Member"}
        />
      )}
    </>
  );
}
