"use client";

import { trpc } from "@/lib/trpc";
import { formatDate, formatDateTime } from "@/lib/format";

export default function AdminAttendancePage() {
  const { data: user } = trpc.auth.me.useQuery();
  const { data: checkinsPerDay, isLoading: checkinsLoading } =
    trpc.admin.checkinsPerDay.useQuery();
  const { data: topTrainers, isLoading: trainersLoading } =
    trpc.admin.topTrainers.useQuery();
  const { data: noShowList, isLoading: noShowLoading } =
    trpc.admin.noShowList.useQuery();

  const isLoading = checkinsLoading || trainersLoading || noShowLoading;

  if (user?.role !== "admin") {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-rose-500/40 bg-rose-950/20 p-6 text-center text-rose-400">
        <p className="text-sm font-bold">Access Denied &bull; Admins Only</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-[#1e2230] bg-[#12141c]">
        <div className="flex items-center gap-3 text-sm font-semibold text-slate-400">
          <span className="h-2 w-2 rounded-full bg-[#ccff00] animate-ping" />
          Loading attendance data...
        </div>
      </div>
    );
  }

  const totalCheckins = (checkinsPerDay || []).reduce((sum, row) => sum + row.count, 0);

  return (
    <div className="space-y-8 py-2">
      {/* Header */}
      <div className="space-y-1">
        <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#ccff00]">
          ATTENDANCE &amp; CHECK-INS
        </span>
        <h1 className="text-3xl font-black uppercase tracking-tight text-white sm:text-4xl">
          Attendance Analytics
        </h1>
        <p className="text-xs text-slate-400 sm:text-sm">
          Last 14 days of studio check-ins, trainer attendance rankings, and no-show logs.
        </p>
      </div>

      {/* Metrics Cards */}
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="group rounded-2xl border border-[#1e2230] bg-[#12141c] p-5 shadow-lg transition hover:border-[#ccff00]/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Total Check-ins (14d)
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ccff00]/10 text-base text-[#ccff00] border border-[#ccff00]/30">
              📍
            </div>
          </div>
          <p className="mt-3 text-2xl font-black text-white">{totalCheckins}</p>
        </div>

        <div className="group rounded-2xl border border-[#1e2230] bg-[#12141c] p-5 shadow-lg transition hover:border-emerald-500/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              Top Trainer
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-base text-emerald-400 border border-emerald-500/30">
              🏆
            </div>
          </div>
          <p className="mt-3 text-xl font-black text-white">
            {topTrainers && topTrainers.length > 0
              ? topTrainers[0].trainerName
              : "N/A"}
          </p>
        </div>

        <div className="group rounded-2xl border border-[#1e2230] bg-[#12141c] p-5 shadow-lg transition hover:border-amber-500/40">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              No-shows (14d)
            </span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-base text-amber-400 border border-amber-500/30">
              ⚠️
            </div>
          </div>
          <p className="mt-3 text-2xl font-black text-white">{noShowList?.length ?? 0}</p>
        </div>
      </section>

      {/* Check-ins by Day */}
      <section className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-300">
          Check-ins by Day (Last 14 Days)
        </h2>
        {checkinsPerDay && checkinsPerDay.length > 0 ? (
          <div className="grid gap-2.5">
            {checkinsPerDay.map((row) => (
              <div
                key={row.date}
                className="flex items-center justify-between rounded-2xl border border-[#1e2230] bg-[#12141c] p-4 text-xs shadow-md transition hover:border-[#ccff00]/30"
              >
                <span className="font-semibold text-slate-300">🗓️ {formatDate(row.date)}</span>
                <span className="font-black text-[#ccff00]">{row.count} check-ins</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex h-32 items-center justify-center rounded-2xl border border-[#1e2230] bg-[#12141c] p-4 text-xs text-slate-400">
            No check-in data available.
          </div>
        )}
      </section>

      {/* Top Trainers */}
      <section className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-300">
          Top Trainers by Attended Classes
        </h2>
        {topTrainers && topTrainers.length > 0 ? (
          <div className="grid gap-2.5">
            {topTrainers.map((trainer) => (
              <div
                key={trainer.trainerId}
                className="group flex items-center justify-between rounded-2xl border border-[#1e2230] bg-[#12141c] p-4 text-xs shadow-md transition hover:border-[#ccff00]/30"
              >
                <div>
                  <p className="font-bold text-white group-hover:text-[#ccff00] transition-colors">
                    {trainer.trainerName}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    {trainer.classCount} classes taught
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-black text-[#ccff00] text-sm">{trainer.attendedCount}</p>
                  <p className="text-[10px] text-slate-400">attendees</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex h-32 items-center justify-center rounded-2xl border border-[#1e2230] bg-[#12141c] p-4 text-xs text-slate-400">
            No trainer data available.
          </div>
        )}
      </section>

      {/* No-shows */}
      <section className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-300">
          No-shows (Last 14 Days)
        </h2>
        {noShowList && noShowList.length > 0 ? (
          <div className="grid gap-2.5">
            {noShowList.map((item) => (
              <div
                key={item.bookingId}
                className="rounded-2xl border border-[#1e2230] bg-[#12141c] p-4 text-xs shadow-md space-y-1"
              >
                <div className="flex items-center justify-between">
                  <p className="font-bold text-white">{item.memberName}</p>
                  <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-amber-400 border border-amber-500/30">
                    No-Show
                  </span>
                </div>
                <p className="text-slate-400 text-[11px]">{item.memberEmail}</p>
                <p className="text-[#ccff00] font-semibold pt-1">
                  {item.className} &bull; <span className="text-slate-400 font-normal">{formatDateTime(item.classDate)}</span>
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex h-32 items-center justify-center rounded-2xl border border-[#1e2230] bg-[#12141c] p-4 text-xs text-slate-400">
            No no-shows recorded in the last 14 days.
          </div>
        )}
      </section>
    </div>
  );
}

