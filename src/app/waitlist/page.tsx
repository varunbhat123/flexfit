"use client";

import Link from "next/link";
import { trpc } from "@/lib/trpc";
import { formatDateTime } from "@/lib/format";

export default function WaitlistPage() {
  const utils = trpc.useUtils();
  const { data: waitlisted, isLoading } = trpc.bookings.waitlisted.useQuery();
  const cancel = trpc.bookings.cancel.useMutation({
    onSuccess: async () => {
      await utils.bookings.waitlisted.invalidate();
      await utils.bookings.mine.invalidate();
      await utils.classes.list.invalidate();
    },
  });

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-[#1e2230] bg-[#12141c]">
        <div className="flex items-center gap-3 text-sm font-semibold text-slate-400">
          <span className="h-2 w-2 rounded-full bg-[#ccff00] animate-ping" />
          Loading your waitlisted classes...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 py-2">
      {/* Header */}
      <div className="space-y-1">
        <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#ccff00]">
          CLASS QUEUE &amp; WAITLIST
        </span>
        <h1 className="text-3xl font-black uppercase tracking-tight text-white sm:text-4xl">
          My Waitlist
        </h1>
        <p className="text-xs text-slate-400 sm:text-sm">
          Classes you are waitlisted for. When a spot becomes available, you will be automatically notified!
        </p>
      </div>

      {/* Error Alert */}
      {cancel.error && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-950/40 p-4 text-xs font-semibold text-rose-400 shadow-lg flex items-center gap-2">
          <span>⚠️</span>
          <span>{cancel.error.message}</span>
        </div>
      )}

      {/* Waitlisted Items List */}
      {waitlisted?.length ? (
        <div className="space-y-3">
          {waitlisted.map((w) => (
            <div
              key={w.bookingId}
              className="group flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#1e2230] bg-[#12141c] p-5 shadow-xl transition-all hover:border-[#ccff00]/40 sm:flex-nowrap"
            >
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center gap-2.5">
                  <h3 className="text-base font-bold text-white group-hover:text-[#ccff00] transition-colors">
                    {w.className}
                  </h3>
                  <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-400 border border-amber-500/30">
                    #{w.position} in queue
                  </span>
                </div>

                <p className="text-xs text-slate-400">
                  🗓️ {formatDateTime(w.startsAt)} &bull; 📍 {w.room} &bull; ⏱️ {w.durationMin} min
                </p>
              </div>

              <button
                className="rounded-xl border border-rose-900/40 bg-rose-950/30 px-4 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-900/60 disabled:opacity-50"
                disabled={cancel.isPending}
                onClick={() => cancel.mutate({ bookingId: w.bookingId })}
              >
                Leave waitlist
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex h-44 flex-col items-center justify-center rounded-2xl border border-[#1e2230] bg-[#12141c] p-6 text-center space-y-2">
          <p className="text-xs text-slate-400">You are not waitlisted for any classes right now.</p>
          <Link
            href="/schedule"
            className="text-xs font-bold text-[#ccff00] hover:underline"
          >
            Explore upcoming classes →
          </Link>
        </div>
      )}
    </div>
  );
}

