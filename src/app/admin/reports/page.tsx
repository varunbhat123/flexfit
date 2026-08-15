"use client";

import { trpc } from "@/lib/trpc";
import { formatMoney, formatDate } from "@/lib/format";

export default function AdminReportsPage() {
  const { data: revenueByMonth, isLoading: monthLoading } =
    trpc.admin.revenueByMonth.useQuery();
  const { data: revenueByMethod, isLoading: methodLoading } =
    trpc.admin.revenueByMethod.useQuery();
  const { data: expiringMembers, isLoading: expiringLoading } =
    trpc.admin.expiringMemberships.useQuery();
  const { data: refundData, isLoading: refundLoading } =
    trpc.admin.refundCount.useQuery();

  const isLoading = monthLoading || methodLoading || expiringLoading || refundLoading;

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-[#1e2230] bg-[#12141c]">
        <div className="flex items-center gap-3 text-sm font-semibold text-slate-400">
          <span className="h-2 w-2 rounded-full bg-[#ccff00] animate-ping" />
          Loading reports and analytics...
        </div>
      </div>
    );
  }

  const totalRevenue = (revenueByMonth || []).reduce(
    (sum, row) => sum + row.totalCents,
    0,
  );

  return (
    <div className="space-y-8 py-2">
      {/* Header */}
      <div className="space-y-1">
        <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#ccff00]">
          REPORTS &amp; ANALYTICS
        </span>
        <h1 className="text-3xl font-black uppercase tracking-tight text-white sm:text-4xl">
          Financial &amp; Member Reports
        </h1>
        <p className="text-xs text-slate-400 sm:text-sm">
          Studio payment analytics, monthly revenue breakdown, payment gateway metrics, and membership renewals.
        </p>
      </div>

      {/* Metrics Cards Grid */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="group rounded-2xl border border-[#ccff00]/40 bg-gradient-to-br from-[#161a26] to-[#12141c] p-5 shadow-[0_0_20px_rgba(204,255,0,0.08)] transition hover:border-[#ccff00]/60">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Revenue
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ccff00]/10 text-base text-[#ccff00] border border-[#ccff00]/30">
              💰
            </div>
          </div>
          <p className="mt-3 text-2xl font-black text-[#ccff00]">{formatMoney(totalRevenue)}</p>
        </div>

        <div className="group rounded-2xl border border-[#1e2230] bg-[#12141c] p-5 shadow-lg transition hover:border-amber-500/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Refunds Issued
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-base text-amber-400 border border-amber-500/30">
              ↩️
            </div>
          </div>
          <p className="mt-3 text-2xl font-black text-white">{refundData?.count ?? 0}</p>
        </div>

        <div className="group rounded-2xl border border-[#1e2230] bg-[#12141c] p-5 shadow-lg transition hover:border-[#ccff00]/30">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Payment Methods
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#181b26] text-base text-slate-300 border border-[#1e2230]">
              💳
            </div>
          </div>
          <p className="mt-3 text-2xl font-black text-white">{revenueByMethod?.length ?? 0}</p>
        </div>

        <div className="group rounded-2xl border border-[#1e2230] bg-[#12141c] p-5 shadow-lg transition hover:border-rose-500/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Expiring Soon
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-950/40 text-base text-rose-400 border border-rose-800">
              ⏳
            </div>
          </div>
          <p className="mt-3 text-2xl font-black text-white">{expiringMembers?.length ?? 0}</p>
        </div>
      </section>

      {/* Revenue by Month */}
      <section className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-300">
          Revenue by Month
        </h2>
        {revenueByMonth && revenueByMonth.length > 0 ? (
          <div className="grid gap-2.5">
            {revenueByMonth.map((row) => (
              <div
                key={row.month}
                className="flex items-center justify-between rounded-2xl border border-[#1e2230] bg-[#12141c] p-4 text-xs shadow-md transition hover:border-[#ccff00]/30"
              >
                <span className="font-semibold text-slate-300">🗓️ {row.month}</span>
                <span className="font-black text-[#ccff00] text-sm">{formatMoney(row.totalCents)}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex h-32 items-center justify-center rounded-2xl border border-[#1e2230] bg-[#12141c] p-4 text-xs text-slate-400">
            No revenue data available.
          </div>
        )}
      </section>

      {/* Revenue by Payment Method */}
      <section className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-300">
          Revenue by Payment Method
        </h2>
        {revenueByMethod && revenueByMethod.length > 0 ? (
          <div className="grid gap-2.5">
            {revenueByMethod.map((row) => (
              <div
                key={row.method}
                className="group flex items-center justify-between gap-4 rounded-2xl border border-[#1e2230] bg-[#12141c] p-4 text-xs shadow-md transition hover:border-[#ccff00]/30"
              >
                <div className="space-y-0.5">
                  <span className="font-bold text-white uppercase tracking-wider group-hover:text-[#ccff00] transition-colors">
                    {row.method}
                  </span>
                  <p className="text-[11px] text-slate-400">{row.count} transactions</p>
                </div>
                <span className="font-black text-[#ccff00] text-sm">{formatMoney(row.totalCents)}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex h-32 items-center justify-center rounded-2xl border border-[#1e2230] bg-[#12141c] p-4 text-xs text-slate-400">
            No payment method data available.
          </div>
        )}
      </section>

      {/* Expiring Memberships */}
      <section className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-300">
          Memberships Expiring in 14 Days
        </h2>
        {expiringMembers && expiringMembers.length > 0 ? (
          <div className="grid gap-2.5">
            {expiringMembers.map((member) => (
              <div
                key={member.memberId}
                className="flex items-center justify-between gap-4 rounded-2xl border border-[#1e2230] bg-[#12141c] p-4 text-xs shadow-md"
              >
                <div className="min-w-0 flex-1 space-y-0.5">
                  <p className="font-bold text-white">{member.memberName}</p>
                  <p className="text-[11px] text-slate-400">{member.memberEmail}</p>
                </div>
                <div className="text-right">
                  <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-amber-400 border border-amber-500/30">
                    {member.planName}
                  </span>
                  <p className="text-[11px] text-slate-400 mt-1">Expires: {formatDate(member.expiresAt)}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex h-32 items-center justify-center rounded-2xl border border-[#1e2230] bg-[#12141c] p-4 text-xs text-slate-400">
            No memberships expiring in the next 14 days.
          </div>
        )}
      </section>
    </div>
  );
}

