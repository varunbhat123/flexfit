"use client";

import { useState } from "react";
import Link from "next/link";
import { trpc } from "@/lib/trpc";
import { formatMoney, formatDateTime } from "@/lib/format";

export default function AdminPage() {
  const { data: stats, isLoading, error } = trpc.admin.stats.useQuery(undefined, {
    retry: false,
  });
  const { data: utilisation } = trpc.admin.classUtilisation.useQuery({ limit: 10 });
  const { data: revenueByMonth } = trpc.admin.revenueByMonth.useQuery();
  const { data: revenueByMethod } = trpc.admin.revenueByMethod.useQuery();
  const { data: heatmap } = trpc.admin.occupancyHeatmap.useQuery();
  const { data: payments } = trpc.payments.all.useQuery({ limit: 8 });

  const [hoveredCell, setHoveredCell] = useState<{
    day: string;
    time: string;
    booked: number;
    capacity: number;
    rate: number;
  } | null>(null);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-[#1e2230] bg-[#12141c]">
        <div className="flex items-center gap-3 text-sm font-semibold text-slate-400">
          <span className="h-2.5 w-2.5 rounded-full bg-[#ccff00] animate-ping" />
          Loading admin analytics dashboard...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-500/40 bg-rose-950/40 p-4 text-xs font-semibold text-rose-400">
        ⚠️ {error.message}
      </div>
    );
  }

  const statCards: Array<{ label: string; value: string; icon: string; highlight?: boolean }> = [
    { label: "Members", value: String(stats?.totalMembers ?? 0), icon: "👥" },
    { label: "Active Memberships", value: String(stats?.activeMemberships ?? 0), icon: "💳" },
    { label: "Upcoming Classes", value: String(stats?.upcomingClasses ?? 0), icon: "🗓️" },
    { label: "Total Revenue", value: formatMoney(stats?.revenueCents ?? 0), icon: "💰", highlight: true },
    { label: "Total Check-ins", value: String(stats?.totalCheckins ?? 0), icon: "📍" },
    { label: "Pending Payments", value: String(stats?.pendingPayments ?? 0), icon: "⏳" },
  ];

  // Revenue chart calculations
  const maxRevenue = revenueByMonth?.reduce((max, r) => Math.max(max, r.totalCents), 0) ?? 0;
  const totalMethodCents = revenueByMethod?.reduce((sum, r) => sum + r.totalCents, 0) ?? 0;

  // Days and Hours for Peak-Hour Heatmap
  const daysOfWeek = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const timeSlots = [
    { hour: 6, label: "6 AM" },
    { hour: 8, label: "8 AM" },
    { hour: 10, label: "10 AM" },
    { hour: 12, label: "12 PM" },
    { hour: 14, label: "2 PM" },
    { hour: 16, label: "4 PM" },
    { hour: 18, label: "6 PM" },
    { hour: 20, label: "8 PM" },
  ];

  const getHeatmapColor = (rate: number, capacity: number) => {
    if (capacity === 0) return "bg-[#161924] border-[#1e2230]";
    if (rate === 0) return "bg-[#181b26] border-[#1e2230]";
    if (rate < 0.35) return "bg-emerald-950/80 border-emerald-800/40 text-emerald-400";
    if (rate < 0.7) return "bg-emerald-800/60 border-emerald-600/50 text-emerald-300";
    if (rate < 0.9) return "bg-emerald-500/80 border-emerald-400 text-slate-950";
    return "bg-[#ccff00] border-[#d4ff33] text-[#090a0f] shadow-[0_0_12px_rgba(204,255,0,0.4)] animate-pulse";
  };

  return (
    <div className="space-y-10 py-2">
      {/* Header & Control Center */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#ccff00]/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#ccff00] border border-[#ccff00]/30 shadow-[0_0_10px_rgba(204,255,0,0.1)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ccff00] animate-ping" />
            <span>STUDIO INTELLIGENCE & ANALYTICS</span>
          </div>
          <h1 className="text-3xl font-black uppercase tracking-tight text-white sm:text-4xl">
            Admin Command Center
          </h1>
          <p className="text-xs text-slate-400 sm:text-sm">
            Live revenue breakdown, class fill-rate metrics, and peak-hour studio occupancy heatmaps.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/companies"
            className="rounded-xl border border-[#1e2230] bg-[#181b26] px-4 py-2 text-xs font-bold text-slate-200 transition hover:bg-[#232738] hover:border-[#2e3448] hover:text-[#ccff00]"
          >
            🏢 Corporate Accounts
          </Link>
          <Link
            href="/admin/attendance"
            className="rounded-xl border border-[#1e2230] bg-[#181b26] px-4 py-2 text-xs font-bold text-slate-200 transition hover:bg-[#232738] hover:border-[#2e3448] hover:text-[#ccff00]"
          >
            📋 Attendance Logs
          </Link>
          <Link
            href="/admin/announcements"
            className="rounded-xl bg-[#ccff00] px-4 py-2 text-xs font-black text-[#090a0f] shadow-[0_0_15px_rgba(204,255,0,0.25)] transition hover:bg-[#b3e600]"
          >
            📢 Send Broadcast
          </Link>
        </div>
      </div>

      {/* Top Metrics Cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {statCards.map((card) => (
          <div
            key={card.label}
            className={`group rounded-2xl border p-5 shadow-lg transition-all ${
              card.highlight
                ? "border-[#ccff00]/40 bg-gradient-to-br from-[#161a26] via-[#12141c] to-[#0d0e14] shadow-[0_0_20px_rgba(204,255,0,0.08)]"
                : "border-[#1e2230] bg-[#12141c] hover:border-[#ccff00]/30"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                {card.label}
              </span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#181b26] text-base border border-[#1e2230] group-hover:border-[#ccff00]/40 transition-colors">
                {card.icon}
              </div>
            </div>

            <p
              className={`mt-3 text-2xl font-black ${
                card.highlight ? "text-[#ccff00]" : "text-white"
              }`}
            >
              {card.value}
            </p>
          </div>
        ))}
      </section>

      {/* SECTION 1: VISUAL REVENUE CHARTS */}
      <section className="rounded-3xl border border-[#1e2230] bg-[#12141c] p-6 shadow-2xl space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="text-xs font-black uppercase tracking-widest text-[#ccff00]">
              📈 REVENUE TRENDS & PAYMENT CHANNELS
            </h2>
            <h3 className="text-xl font-bold tracking-tight text-white mt-0.5">
              Financial Performance Analytics
            </h3>
          </div>
          <span className="rounded-full bg-[#181b26] px-3 py-1 text-xs font-bold text-slate-300 border border-[#1e2230]">
            Total Revenue: <strong className="text-[#ccff00]">{formatMoney(stats?.revenueCents ?? 0)}</strong>
          </span>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Monthly Revenue Bar Chart (2 columns) */}
          <div className="lg:col-span-2 rounded-2xl border border-[#1e2230] bg-[#090a0f] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase text-slate-300">
                Monthly Gross Earnings ($)
              </h4>
              <span className="text-[10px] text-slate-500">Last 6 Months</span>
            </div>

            {revenueByMonth && revenueByMonth.length > 0 ? (
              <div className="flex h-48 items-end gap-3 pt-6 pb-2 px-2 border-b border-[#1e2230]">
                {revenueByMonth.slice(0, 6).reverse().map((r) => {
                  const barHeight = Math.max(12, Math.round((r.totalCents / maxRevenue) * 100));
                  return (
                    <div
                      key={r.month}
                      className="group flex flex-1 flex-col items-center gap-2 h-full justify-end"
                    >
                      <span className="text-[10px] font-mono font-bold text-[#ccff00] opacity-0 group-hover:opacity-100 transition-opacity">
                        {formatMoney(r.totalCents)}
                      </span>
                      <div className="w-full rounded-t-xl bg-[#181b26] overflow-hidden border border-[#1e2230] group-hover:border-[#ccff00]/40 transition-colors h-full flex items-end">
                        <div
                          className="w-full rounded-t-xl bg-gradient-to-t from-[#88b300] to-[#ccff00] shadow-[0_0_12px_rgba(204,255,0,0.2)] transition-all duration-500 group-hover:brightness-125"
                          style={{ height: `${barHeight}%` }}
                        />
                      </div>
                      <span className="text-[10px] font-bold text-slate-400 group-hover:text-white">
                        {r.month}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex h-40 items-center justify-center text-xs text-slate-500">
                No monthly revenue logs recorded yet.
              </div>
            )}
          </div>

          {/* Payment Method Distribution Breakdown (1 column) */}
          <div className="rounded-2xl border border-[#1e2230] bg-[#090a0f] p-5 space-y-4">
            <h4 className="text-xs font-bold uppercase text-slate-300">
              Payment Method Breakdown
            </h4>

            {revenueByMethod && revenueByMethod.length > 0 ? (
              <div className="space-y-3 pt-1">
                {revenueByMethod.map((m) => {
                  const pct = Math.round((m.totalCents / totalMethodCents) * 100);
                  return (
                    <div key={m.method} className="space-y-1.5">
                      <div className="flex justify-between items-center text-xs">
                        <span className="font-bold text-white capitalize">{m.method}</span>
                        <span className="font-mono text-[11px] text-slate-300">
                          {formatMoney(m.totalCents)} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#181b26] overflow-hidden border border-[#1e2230]">
                        <div
                          className="h-full rounded-full bg-[#ccff00] transition-all duration-500"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="flex h-40 items-center justify-center text-xs text-slate-500">
                No payment methods logged.
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SECTION 2: PEAK-HOUR OCCUPANCY HEATMAP */}
      <section className="rounded-3xl border border-[#1e2230] bg-[#12141c] p-6 shadow-2xl space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div>
            <h2 className="text-xs font-black uppercase tracking-widest text-[#ccff00]">
              🕒 STUDIO DEMAND INTENSITY
            </h2>
            <h3 className="text-xl font-bold tracking-tight text-white mt-0.5">
              Peak-Hour Occupancy Heatmap
            </h3>
            <p className="text-xs text-slate-400 mt-1">
              Studio utilization pattern across days of the week &amp; workout time slots.
            </p>
          </div>

          {/* Heatmap Legend */}
          <div className="flex items-center gap-2 text-[10px] font-bold text-slate-400 bg-[#090a0f] border border-[#1e2230] px-3 py-1.5 rounded-xl">
            <span>Low (0%)</span>
            <div className="h-3 w-3 rounded bg-[#181b26] border border-[#1e2230]" />
            <div className="h-3 w-3 rounded bg-emerald-950 border border-emerald-800" />
            <div className="h-3 w-3 rounded bg-emerald-600" />
            <div className="h-3 w-3 rounded bg-[#ccff00] shadow-[0_0_8px_rgba(204,255,0,0.5)]" />
            <span className="text-[#ccff00]">Peak (100%)</span>
          </div>
        </div>

        {/* Heatmap Grid Container */}
        <div className="overflow-x-auto">
          <div className="min-w-[640px] space-y-2">
            {/* Hour Column Labels */}
            <div className="grid grid-cols-9 gap-2 text-center text-[10px] font-black uppercase tracking-wider text-slate-400 pb-1 border-b border-[#1e2230]">
              <div className="text-left pl-2">Day / Time</div>
              {timeSlots.map((ts) => (
                <div key={ts.hour}>{ts.label}</div>
              ))}
            </div>

            {/* Grid Rows per Day */}
            {daysOfWeek.map((dayName, dayIdx) => (
              <div key={dayName} className="grid grid-cols-9 gap-2 items-center">
                <div className="text-xs font-black text-white pl-2">{dayName}</div>

                {timeSlots.map((ts) => {
                  const cell = heatmap?.find(
                    (h) => h.dayOfWeek === dayIdx && h.hour === ts.hour
                  );
                  const rate = cell?.fillRate ?? 0;
                  const booked = cell?.booked ?? 0;
                  const capacity = cell?.capacity ?? 0;
                  const pct = Math.round(rate * 100);

                  return (
                    <div
                      key={ts.hour}
                      onMouseEnter={() =>
                        setHoveredCell({
                          day: dayName,
                          time: ts.label,
                          booked,
                          capacity,
                          rate: pct,
                        })
                      }
                      onMouseLeave={() => setHoveredCell(null)}
                      className={`relative flex h-11 items-center justify-center rounded-xl border font-mono font-bold text-xs transition-all cursor-pointer hover:scale-105 z-10 ${getHeatmapColor(
                        rate,
                        capacity
                      )}`}
                    >
                      <span>{capacity > 0 ? `${pct}%` : "-"}</span>
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>

        {/* Hover Information Tooltip Banner */}
        {hoveredCell ? (
          <div className="rounded-2xl border border-[#ccff00]/40 bg-[#090a0f] p-3 text-xs flex items-center justify-between text-slate-200 animate-in fade-in">
            <span className="font-bold text-[#ccff00]">
              📍 {hoveredCell.day} at {hoveredCell.time}
            </span>
            <span>
              Occupancy: <strong>{hoveredCell.booked}</strong> / {hoveredCell.capacity} spots booked (
              <strong className="text-[#ccff00]">{hoveredCell.rate}%</strong> capacity)
            </span>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#1e2230] bg-[#090a0f] p-3 text-[11px] text-slate-500 text-center">
            💡 Hover over any time slot block in the heatmap grid to view exact booking metrics.
          </div>
        )}
      </section>

      {/* SECTION 3: CLASS FILL-RATE ANALYTICS */}
      <section className="rounded-3xl border border-[#1e2230] bg-[#12141c] p-6 shadow-2xl space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div>
            <h2 className="text-xs font-black uppercase tracking-widest text-[#ccff00]">
              📊 CLASS CAPACITY &amp; FILL RATES
            </h2>
            <h3 className="text-xl font-bold tracking-tight text-white mt-0.5">
              Live Session Utilisation Ratios
            </h3>
          </div>
          <span className="text-xs text-slate-400">
            Top {utilisation?.length ?? 0} upcoming classes
          </span>
        </div>

        {utilisation && utilisation.length > 0 ? (
          <div className="grid gap-3 sm:grid-cols-2">
            {utilisation.map((c) => {
              const utilPercent = Math.round(c.utilisation * 100);
              let statusBadge = {
                text: "Low Fill",
                style: "bg-slate-800/80 text-slate-400 border-slate-700",
              };
              if (utilPercent >= 90) {
                statusBadge = {
                  text: "PEAK FULL 🔥",
                  style: "bg-[#ccff00]/20 text-[#ccff00] border-[#ccff00]/40",
                };
              } else if (utilPercent >= 65) {
                statusBadge = {
                  text: "Optimal Fill",
                  style: "bg-emerald-500/20 text-emerald-400 border-emerald-500/40",
                };
              } else if (utilPercent >= 35) {
                statusBadge = {
                  text: "Moderate",
                  style: "bg-amber-500/20 text-amber-400 border-amber-500/40",
                };
              }

              return (
                <div
                  key={c.id}
                  className="group flex flex-col justify-between rounded-2xl border border-[#1e2230] bg-[#090a0f] p-4 shadow-md transition hover:border-[#ccff00]/40 space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h4 className="font-bold text-white group-hover:text-[#ccff00] transition-colors text-sm">
                        {c.name}
                      </h4>
                      <p className="text-[11px] text-slate-400 mt-0.5">
                        🗓️ {formatDateTime(c.startsAt)}
                      </p>
                    </div>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider border ${statusBadge.style}`}
                    >
                      {statusBadge.text}
                    </span>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <div className="flex justify-between items-center text-xs text-slate-300">
                      <span>Booked: <strong>{c.booked}</strong> / {c.capacity} spots</span>
                      <span className="font-black text-[#ccff00]">{utilPercent}%</span>
                    </div>
                    <div className="h-2 w-full rounded-full bg-[#181b26] overflow-hidden border border-[#1e2230]">
                      <div
                        className="h-full rounded-full bg-[#ccff00] transition-all duration-500"
                        style={{ width: `${utilPercent}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex h-32 items-center justify-center rounded-2xl border border-[#1e2230] bg-[#090a0f] p-4 text-xs text-slate-400">
            No class utilization data available.
          </div>
        )}
      </section>

      {/* SECTION 4: RECENT PAYMENTS LOG TABLE */}
      <section className="space-y-4">
        <h2 className="text-xs font-black uppercase tracking-widest text-slate-300">
          Recent Payment Logs
        </h2>
        {payments && payments.length > 0 ? (
          <div className="space-y-2.5">
            {payments.map((p) => (
              <div
                key={p.id}
                className="group flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#1e2230] bg-[#12141c] p-4 text-xs shadow-md transition hover:border-[#ccff00]/30 sm:flex-nowrap"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="font-bold text-white group-hover:text-[#ccff00] transition-colors">
                    {p.memberName}
                  </p>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#181b26] px-2.5 py-0.5 text-[10px] font-semibold text-slate-400 border border-[#1e2230] capitalize">
                      {p.method}
                    </span>
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-bold text-emerald-400 border border-emerald-500/30 capitalize">
                      {p.status}
                    </span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-sm font-black text-[#ccff00]">
                    {formatMoney(p.amountCents)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex h-32 items-center justify-center rounded-2xl border border-[#1e2230] bg-[#12141c] p-4 text-xs text-slate-400">
            No recent payment records found.
          </div>
        )}
      </section>
    </div>
  );
}
