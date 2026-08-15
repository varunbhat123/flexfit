"use client";

import { useState } from "react";
import Link from "next/link";
import { trpc } from "@/lib/trpc";
import { formatDate, formatDateTime } from "@/lib/format";
import { RescheduleModal } from "@/components/reschedule-modal";
import { MemberPassModal } from "@/components/member-pass-modal";

export default function DashboardPage() {
  const [rescheduleModal, setRescheduleModal] = useState<{
    isOpen: boolean;
    bookingId: number;
    className: string;
    classTime: string;
  }>({
    isOpen: false,
    bookingId: 0,
    className: "",
    classTime: "",
  });

  const [passModalOpen, setPassModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const utils = trpc.useUtils();
  const { data: profile, isLoading } = trpc.members.profile.useQuery(undefined, {
    retry: false,
  });
  const { data: bookings } = trpc.bookings.mine.useQuery({ includePast: false });
  const { data: rescheduleHistory } = trpc.reschedules.history.useQuery();

  const cancel = trpc.bookings.cancel.useMutation({
    onSuccess: async () => {
      await utils.bookings.mine.invalidate();
      await utils.members.profile.invalidate();
      await utils.classes.list.invalidate();
    },
  });

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-[#1e2230] bg-[#12141c]">
        <div className="flex items-center gap-3 text-sm font-semibold text-slate-400">
          <span className="h-2 w-2 rounded-full bg-[#ccff00] animate-ping" />
          Loading your training space...
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="flex h-64 flex-col items-center justify-center space-y-4 rounded-2xl border border-[#1e2230] bg-[#12141c] p-6 text-center">
        <p className="text-sm font-medium text-slate-300">
          Please sign in to view your training dashboard and bookings.
        </p>
        <Link
          href="/login"
          className="rounded-xl bg-[#ccff00] px-5 py-2 text-xs font-bold text-[#090a0f] shadow-[0_0_15px_rgba(204,255,0,0.2)] hover:bg-[#b3e600]"
        >
          Sign In Now
        </Link>
      </div>
    );
  }

  const ms = profile.membership;
  const attendedCount = profile.classesAttended ?? 0;
  const activeStreakDays = attendedCount > 0 ? Math.min(attendedCount, 7) : 0;
  const estimatedCalories = attendedCount * 450;
  const estimatedHours = (attendedCount * 0.9).toFixed(1);

  return (
    <div className="space-y-8 py-2">
      {/* Fitness Stats & Gamification Grid ("YOUR PULSE") */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-widest text-[#ccff00]">
            YOUR PULSE &bull; Training at a Glance
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {/* Card 1: Sessions Completed */}
          <div className="group rounded-2xl border border-[#1e2230] bg-[#12141c] p-5 shadow-lg transition hover:border-[#ccff00]/40">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">Sessions Attended</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#ccff00]/10 text-base text-[#ccff00] border border-[#ccff00]/30">
                🏋️
              </div>
            </div>
            <p className="mt-3 text-2xl font-black text-white">{attendedCount}</p>
            <p className="mt-1 text-[11px] text-slate-400">Total sessions completed</p>
          </div>

          {/* Card 2: Active Streak */}
          <div className="group rounded-2xl border border-[#1e2230] bg-[#12141c] p-5 shadow-lg transition hover:border-orange-500/40">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">Active Streak</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-orange-500/10 text-base text-orange-400 border border-orange-500/30">
                🔥
              </div>
            </div>
            <p className="mt-3 text-2xl font-black text-white">{activeStreakDays} Days</p>
            <p className="mt-1 text-[11px] text-slate-400">Active workout momentum</p>
          </div>

          {/* Card 3: Est. Calories Burned */}
          <div className="group rounded-2xl border border-[#1e2230] bg-[#12141c] p-5 shadow-lg transition hover:border-emerald-500/40">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">Est. Calories Burned</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-base text-emerald-400 border border-emerald-500/30">
                ⚡
              </div>
            </div>
            <p className="mt-3 text-2xl font-black text-white">{estimatedCalories.toLocaleString()} kcal</p>
            <p className="mt-1 text-[11px] text-slate-400">Estimated energy burned</p>
          </div>

          {/* Card 4: Hours Trained */}
          <div className="group rounded-2xl border border-[#1e2230] bg-[#12141c] p-5 shadow-lg transition hover:border-blue-500/40">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-400">Hours Trained</span>
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/10 text-base text-blue-400 border border-blue-500/30">
                ⏱️
              </div>
            </div>
            <p className="mt-3 text-2xl font-black text-white">{estimatedHours} hrs</p>
            <p className="mt-1 text-[11px] text-slate-400">Time spent in studio</p>
          </div>
        </div>
      </section>

      {/* Achievement Badges Section */}
      <section className="rounded-2xl border border-[#1e2230] bg-[#12141c] p-5 space-y-3">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-300">
          Achievement Badges
        </h2>
        <div className="flex gap-3 overflow-x-auto pb-1 no-scrollbar">
          <div className={`flex items-center gap-2.5 rounded-xl bg-[#181b26] px-3.5 py-2 border border-[#1e2230] whitespace-nowrap ${attendedCount >= 1 ? "" : "opacity-40"}`}>
            <span className="text-lg">🎯</span>
            <div>
              <p className="text-xs font-bold text-white">First Step</p>
              <p className="text-[10px] text-slate-400">Complete 1st Session</p>
            </div>
          </div>

          <div className={`flex items-center gap-2.5 rounded-xl bg-[#181b26] px-3.5 py-2 border border-[#1e2230] whitespace-nowrap ${attendedCount >= 3 ? "" : "opacity-40"}`}>
            <span className="text-lg">🧘</span>
            <div>
              <p className="text-xs font-bold text-white">Zen Master</p>
              <p className="text-[10px] text-slate-400">3 Sessions Attended</p>
            </div>
          </div>

          <div className={`flex items-center gap-2.5 rounded-xl bg-[#181b26] px-3.5 py-2 border border-[#1e2230] whitespace-nowrap ${attendedCount >= 5 ? "" : "opacity-40"}`}>
            <span className="text-lg">🚲</span>
            <div>
              <p className="text-xs font-bold text-white">Studio Regular</p>
              <p className="text-[10px] text-slate-400">5 Sessions Attended</p>
            </div>
          </div>

          <div className={`flex items-center gap-2.5 rounded-xl bg-[#181b26] px-3.5 py-2 border border-[#1e2230] whitespace-nowrap ${attendedCount >= 50 ? "" : "opacity-40"}`}>
            <span className="text-lg">🏆</span>
            <div>
              <p className="text-xs font-bold text-slate-400">Century Club</p>
              <p className="text-[10px] text-slate-500">Reach 50 Classes</p>
            </div>
          </div>
        </div>
      </section>

      {/* Membership Card */}
      <section className="rounded-2xl border border-[#1e2230] bg-gradient-to-br from-[#12141c] via-[#161a26] to-[#12141c] p-6 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-widest text-[#ccff00]">
            MEMBERSHIP &bull; Your Membership
          </h2>
          {ms && (
            <span className="rounded-full bg-[#ccff00]/15 px-3 py-1 text-[10px] font-black uppercase text-[#ccff00] border border-[#ccff00]/40">
              {ms.status}
            </span>
          )}
        </div>

        {ms ? (
          <dl className="grid gap-4 text-xs sm:grid-cols-4 pt-1">
            <div className="rounded-xl bg-[#181b26]/80 p-3.5 border border-[#1e2230]">
              <dt className="text-slate-400 font-semibold mb-1">Plan</dt>
              <dd className="text-sm font-black text-white">{ms.planName}</dd>
            </div>
            <div className="rounded-xl bg-[#181b26]/80 p-3.5 border border-[#1e2230]">
              <dt className="text-slate-400 font-semibold mb-1">Status</dt>
              <dd className="text-sm font-black text-white uppercase">{ms.status}</dd>
            </div>
            <div className="rounded-xl bg-[#181b26]/80 p-3.5 border border-[#1e2230]">
              <dt className="text-slate-400 font-semibold mb-1">Valid Until</dt>
              <dd className="text-sm font-black text-white">{formatDate(ms.endDate)}</dd>
            </div>
            <div className="rounded-xl bg-[#181b26]/80 p-3.5 border border-[#1e2230]">
              <dt className="text-slate-400 font-semibold mb-1">Credits Remaining</dt>
              <dd className="text-sm font-black text-[#ccff00]">
                {ms.creditsRemaining >= 999 ? "Unlimited" : ms.creditsRemaining}
              </dd>
            </div>
          </dl>
        ) : (
          <div className="flex items-center justify-between flex-wrap gap-3 pt-2">
            <p className="text-xs text-slate-400">
              No active membership. Pick a plan to start booking classes.
            </p>
            <Link
              href="/plans"
              className="rounded-xl bg-[#ccff00] px-4 py-2 text-xs font-bold text-[#090a0f] hover:bg-[#b3e600]"
            >
              Browse Plans
            </Link>
          </div>
        )}
      </section>

      {/* Upcoming Bookings Section */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-300">
            Upcoming Bookings
          </h2>
          <Link
            href="/schedule"
            className="text-xs font-semibold text-[#ccff00] hover:underline"
          >
            + Book new class
          </Link>
        </div>

        {successMessage && (
          <div className="rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-3.5 text-xs font-semibold text-emerald-400">
            ✓ {successMessage}
          </div>
        )}

        {cancel.error && (
          <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-3.5 text-xs font-semibold text-rose-400">
            ⚠️ {cancel.error.message}
          </div>
        )}

        {bookings?.length ? (
          <div className="space-y-3">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="group flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#1e2230] bg-[#12141c] p-5 shadow-lg transition hover:border-[#ccff00]/30 sm:flex-nowrap"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-base font-bold text-white group-hover:text-[#ccff00] transition-colors">
                      {b.className}
                    </h3>
                    <span className="rounded-full bg-[#181b26] px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#ccff00] border border-[#1e2230]">
                      {b.status}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400">
                    🗓️ {formatDateTime(b.startsAt)} &bull; 📍 {b.room}
                  </p>
                </div>

                {(b.status === "booked" || b.status === "waitlisted") && (
                  <div className="flex items-center gap-2.5 w-full sm:w-auto">
                    {b.status === "booked" && (
                      <button
                        className="flex-1 sm:flex-none rounded-xl border border-[#1e2230] bg-[#181b26] px-4 py-2 text-xs font-semibold text-slate-200 transition hover:bg-[#232738] hover:border-[#2e3448] disabled:opacity-50"
                        disabled={cancel.isPending}
                        onClick={() => {
                          setRescheduleModal({
                            isOpen: true,
                            bookingId: b.id,
                            className: b.className,
                            classTime: b.startsAt,
                          });
                        }}
                      >
                        Reschedule
                      </button>
                    )}
                    <button
                      className="flex-1 sm:flex-none rounded-xl border border-rose-900/40 bg-rose-950/30 px-4 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-900/60 disabled:opacity-50"
                      disabled={cancel.isPending}
                      onClick={() => cancel.mutate({ bookingId: b.id })}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="flex h-36 flex-col items-center justify-center rounded-2xl border border-[#1e2230] bg-[#12141c] p-6 text-center space-y-2">
            <p className="text-xs text-slate-400">No upcoming class bookings scheduled.</p>
            <Link
              href="/schedule"
              className="text-xs font-bold text-[#ccff00] hover:underline"
            >
              Explore class schedule & book your spot →
            </Link>
          </div>
        )}
      </section>

      {/* Reschedule History Section */}
      {rescheduleHistory && rescheduleHistory.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-300">
            Reschedule History
          </h2>
          <div className="space-y-2.5">
            {rescheduleHistory.map((r) => (
              <div
                key={r.id}
                className="rounded-2xl border border-[#1e2230] bg-[#12141c] p-4 text-xs space-y-1.5"
              >
                <p className="font-bold text-white text-sm">
                  {r.fromClassName}
                </p>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-slate-400">
                  <p>From: <span className="text-slate-200">{formatDateTime(r.fromClassTime ?? "")}</span> ({r.fromClassRoom})</p>
                  <p>To: <span className="text-[#ccff00]">{formatDateTime(r.toClassTime ?? "")}</span> ({r.toClassRoom})</p>
                </div>
                <p className="text-[10px] text-slate-500">
                  Rescheduled on {formatDate(r.rescheduledAt)}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Modals */}
      <RescheduleModal
        isOpen={rescheduleModal.isOpen}
        onClose={() =>
          setRescheduleModal({ ...rescheduleModal, isOpen: false })
        }
        fromBookingId={rescheduleModal.bookingId}
        fromClassName={rescheduleModal.className}
        fromClassTime={rescheduleModal.classTime}
        onSuccess={() => {
          setSuccessMessage("Class rescheduled successfully!");
          setTimeout(() => setSuccessMessage(null), 3000);
        }}
      />

      <MemberPassModal
        isOpen={passModalOpen}
        onClose={() => setPassModalOpen(false)}
        memberName={profile.name}
        memberEmail={profile.email}
        memberId={profile.id}
        planName={profile.membership?.planName}
      />
    </div>
  );
}

