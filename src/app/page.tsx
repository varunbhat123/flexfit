"use client";

import { useState } from "react";
import Link from "next/link";
import { trpc } from "@/lib/trpc";
import { formatMoney } from "@/lib/format";
import { MemberPassModal } from "@/components/member-pass-modal";

export default function HomePage() {
  const [memberPassOpen, setMemberPassOpen] = useState(false);

  const { data: user } = trpc.auth.me.useQuery();
  const { data: profile } = trpc.members.profile.useQuery(undefined, {
    enabled: !!user,
  });
  const { data: stats } = trpc.admin.stats.useQuery(undefined, {
    enabled: user?.role === "admin",
  });
  const { data: utilisation } = trpc.admin.classUtilisation.useQuery(
    { limit: 4 },
    { enabled: user?.role === "admin" }
  );

  const rooms = [
    {
      name: "Studio A",
      blurb: "Yoga, vinyasa and mobility sessions",
      icon: "🧘",
      tag: "Mind & Body",
      capacity: "18 Max Capacity",
    },
    {
      name: "Studio B",
      blurb: "HIIT, boxing and circuit training",
      icon: "🥊",
      tag: "High Energy",
      capacity: "14 Max Capacity",
    },
    {
      name: "Spin Room",
      blurb: "20 bikes with immersive sound & light formats",
      icon: "🚲",
      tag: "Endurance",
      capacity: "20 Max Capacity",
    },
  ];

  // --------------------------------------------------------------------------
  // DEDICATED PROFESSIONAL ADMIN LANDING PAGE
  // --------------------------------------------------------------------------
  if (user?.role === "admin") {
    return (
      <div className="space-y-10 py-2">
        {/* Executive Admin Hero Banner */}
        <section className="relative overflow-hidden rounded-3xl border border-[#1e2230] bg-gradient-to-br from-[#12141c] via-[#161a26] to-[#0d0e14] p-8 sm:p-12 shadow-2xl">
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-[#ccff00]/10 blur-3xl" />
          <div className="pointer-events-none absolute -left-20 -bottom-20 h-72 w-72 rounded-full bg-[#ccff00]/5 blur-3xl" />

          <div className="relative z-10 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#ccff00]/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#ccff00] border border-[#ccff00]/30 shadow-[0_0_12px_rgba(204,255,0,0.15)]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ccff00] animate-ping" />
              <span>FLEXFIT EXECUTIVE COMMAND PORTAL</span>
            </div>

            <div>
              <h1 className="text-4xl font-black uppercase tracking-tight text-white sm:text-6xl leading-tight">
                Studio Operations <span className="text-[#ccff00]">Console.</span>
              </h1>
              <p className="mt-3 text-base text-slate-300 sm:text-lg leading-relaxed max-w-2xl">
                Welcome, {user.name} 👋 Manage studio facilities, monitor real-time class utilization, view member check-ins, and inspect financial metrics.
              </p>
            </div>

            {/* Quick Admin Actions Grid */}
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 pt-2">
              <Link
                href="/admin"
                className="group flex items-center justify-between rounded-2xl border border-[#1e2230] bg-[#181b26] p-4 text-xs font-bold text-white shadow-lg transition-all hover:border-[#ccff00] hover:bg-[#232738]"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ccff00]/10 text-base text-[#ccff00] border border-[#ccff00]/30">
                    📊
                  </span>
                  <span>Analytics &amp; Heatmap</span>
                </div>
                <span className="text-slate-500 group-hover:text-[#ccff00] transition-colors">↗</span>
              </Link>

              <Link
                href="/admin/attendance"
                className="group flex items-center justify-between rounded-2xl border border-[#1e2230] bg-[#181b26] p-4 text-xs font-bold text-white shadow-lg transition-all hover:border-[#ccff00] hover:bg-[#232738]"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-base text-emerald-400 border border-emerald-500/30">
                    📋
                  </span>
                  <span>Attendance Logs</span>
                </div>
                <span className="text-slate-500 group-hover:text-[#ccff00] transition-colors">↗</span>
              </Link>

              <Link
                href="/kiosk"
                className="group flex items-center justify-between rounded-2xl border border-[#1e2230] bg-[#181b26] p-4 text-xs font-bold text-white shadow-lg transition-all hover:border-[#ccff00] hover:bg-[#232738]"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10 text-base text-blue-400 border border-blue-500/30">
                    🖥️
                  </span>
                  <span>Front Desk Kiosk</span>
                </div>
                <span className="text-slate-500 group-hover:text-[#ccff00] transition-colors">↗</span>
              </Link>

              <Link
                href="/admin/announcements"
                className="group flex items-center justify-between rounded-2xl border border-[#ccff00]/30 bg-[#ccff00]/10 p-4 text-xs font-black text-[#ccff00] shadow-lg transition-all hover:bg-[#ccff00]/20"
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ccff00] text-base text-[#090a0f]">
                    📢
                  </span>
                  <span>Broadcast Message</span>
                </div>
                <span>↗</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Live Admin Executive Metrics Snapshot */}
        {stats && (
          <section className="space-y-4">
            <h2 className="text-xs font-bold uppercase tracking-widest text-[#ccff00]">
              Operational Intelligence Snapshot
            </h2>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-[#1e2230] bg-[#12141c] p-5 shadow-lg space-y-1">
                <span className="text-xs font-bold text-slate-400">Gross Studio Revenue</span>
                <p className="text-2xl font-black text-[#ccff00]">{formatMoney(stats.revenueCents)}</p>
                <p className="text-[10px] text-slate-500">Total settled payments</p>
              </div>

              <div className="rounded-2xl border border-[#1e2230] bg-[#12141c] p-5 shadow-lg space-y-1">
                <span className="text-xs font-bold text-slate-400">Total Studio Members</span>
                <p className="text-2xl font-black text-white">{stats.totalMembers}</p>
                <p className="text-[10px] text-slate-500">{stats.activeMemberships} active memberships</p>
              </div>

              <div className="rounded-2xl border border-[#1e2230] bg-[#12141c] p-5 shadow-lg space-y-1">
                <span className="text-xs font-bold text-slate-400">Studio Check-ins</span>
                <p className="text-2xl font-black text-white">{stats.totalCheckins}</p>
                <p className="text-[10px] text-slate-500">Checked-in members</p>
              </div>

              <div className="rounded-2xl border border-[#1e2230] bg-[#12141c] p-5 shadow-lg space-y-1">
                <span className="text-xs font-bold text-slate-400">Upcoming Sessions</span>
                <p className="text-2xl font-black text-white">{stats.upcomingClasses}</p>
                <p className="text-[10px] text-slate-500">Scheduled studio classes</p>
              </div>
            </div>
          </section>
        )}

        {/* Live Studio Class Utilisation Overview */}
        {utilisation && utilisation.length > 0 && (
          <section className="rounded-3xl border border-[#1e2230] bg-[#12141c] p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xs font-bold uppercase tracking-widest text-[#ccff00]">
                  LIVE UTILISATION
                </h2>
                <h3 className="text-lg font-bold text-white mt-0.5">Class Fill-Rate Ratios</h3>
              </div>
              <Link href="/admin" className="text-xs font-bold text-[#ccff00] hover:underline">
                View All Analytics →
              </Link>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              {utilisation.map((c) => {
                const pct = Math.round(c.utilisation * 100);
                return (
                  <div
                    key={c.id}
                    className="flex items-center justify-between gap-4 rounded-2xl border border-[#1e2230] bg-[#090a0f] p-4 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="font-bold text-white truncate">{c.name}</p>
                      <p className="text-[11px] text-slate-400">{c.booked}/{c.capacity} spots filled</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-16 rounded-full bg-[#181b26] overflow-hidden border border-[#1e2230]">
                        <div className="h-full bg-[#ccff00]" style={{ width: `${pct}%` }} />
                      </div>
                      <span className="font-mono font-black text-[#ccff00]">{pct}%</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Studio Facilities Overview */}
        <section className="space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-300">
            Studio Facilities Status
          </h2>
          <div className="grid gap-5 sm:grid-cols-3">
            {rooms.map((room) => (
              <div
                key={room.name}
                className="rounded-2xl border border-[#1e2230] bg-[#12141c] p-6 shadow-lg space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#181b26] text-xl border border-[#1e2230]">
                    {room.icon}
                  </div>
                  <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
                    Active
                  </span>
                </div>
                <div>
                  <h4 className="text-base font-bold text-white">{room.name}</h4>
                  <p className="text-xs text-slate-400 mt-1">{room.blurb}</p>
                  <p className="text-[11px] font-mono text-slate-500 mt-2">{room.capacity}</p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  // --------------------------------------------------------------------------
  // MEMBER & VISITOR OVERVIEW LANDING PAGE
  // --------------------------------------------------------------------------
  return (
    <div className="space-y-10 py-2">
      {/* Top Welcome / Hero Banner Card */}
      <section className="relative overflow-hidden rounded-3xl border border-[#1e2230] bg-gradient-to-r from-[#12141c] via-[#161a26] to-[#12141c] p-6 sm:p-10 shadow-2xl">
        <div className="pointer-events-none absolute -right-16 -top-16 h-60 w-60 rounded-full bg-[#ccff00]/10 blur-3xl" />

        <div className="relative z-10 space-y-5">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#ccff00]">
              WELCOME BACK &bull; MEMBER SPACE
            </span>

            {user && (
              <button
                onClick={() => setMemberPassOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl border border-[#ccff00]/40 bg-[#ccff00]/10 px-4 py-2 text-xs font-bold text-[#ccff00] transition-all hover:bg-[#ccff00]/20 hover:scale-[1.02]"
              >
                <span>💳 Digital Pass &amp; Guest Referral</span>
              </button>
            )}
          </div>

          <div>
            <h1 className="text-3xl font-black uppercase tracking-tight text-white sm:text-5xl">
              Make Today <span className="text-[#ccff00]">Count.</span>
            </h1>
            <p className="mt-2 text-sm text-slate-300 sm:text-base max-w-2xl leading-relaxed">
              Hello, {user ? user.name.split(" ")[0] : "Athlete"} 👋 Your dashboard is ready for your next strong session. Keep your momentum going, one intentional rep at a time.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/schedule"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#ccff00] px-5 py-2.5 text-xs font-black text-[#090a0f] shadow-[0_0_15px_rgba(204,255,0,0.25)] transition hover:bg-[#b3e600]"
            >
              <span>Explore classes</span>
              <span>↗</span>
            </Link>

            <Link
              href="/plans"
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#1e2230] bg-[#181b26] px-5 py-2.5 text-xs font-bold text-white transition hover:bg-[#232738]"
            >
              View membership
            </Link>
          </div>
        </div>
      </section>

      {/* Studio Rooms Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xs font-bold uppercase tracking-widest text-[#ccff00]">
              Training Facilities
            </h2>
            <h3 className="text-xl font-bold tracking-tight text-white sm:text-2xl mt-0.5">
              Explore Our Studios
            </h3>
          </div>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          {rooms.map((room) => (
            <div
              key={room.name}
              className="group relative flex flex-col justify-between rounded-2xl border border-[#1e2230] bg-[#12141c] p-6 shadow-lg transition-all duration-300 hover:border-[#ccff00]/40 hover:bg-[#161924] hover:shadow-[0_8px_30px_rgba(0,0,0,0.5)]"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#181b26] text-2xl border border-[#1e2230] group-hover:border-[#ccff00]/40 group-hover:bg-[#ccff00]/10 transition-colors">
                    {room.icon}
                  </div>
                  <span className="rounded-full bg-[#181b26] px-2.5 py-0.5 text-[10px] font-semibold text-slate-400 border border-[#1e2230]">
                    {room.tag}
                  </span>
                </div>

                <div>
                  <h4 className="text-lg font-bold text-white group-hover:text-[#ccff00] transition-colors">
                    {room.name}
                  </h4>
                  <p className="mt-1 text-sm text-slate-400 leading-relaxed">
                    {room.blurb}
                  </p>
                </div>
              </div>

              <div className="mt-6 pt-4 border-t border-[#1e2230]/60 flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1.5 text-emerald-400 font-medium">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Available for booking
                </span>
                <span className="group-hover:translate-x-1 transition-transform text-[#ccff00] font-bold">
                  →
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Member Digital Pass Modal */}
      {user && (
        <MemberPassModal
          isOpen={memberPassOpen}
          onClose={() => setMemberPassOpen(false)}
          memberName={user.name}
          memberEmail={user.email}
          memberId={user.id}
          planName={profile?.membership?.planName ?? "FlexFit Member"}
        />
      )}
    </div>
  );
}
