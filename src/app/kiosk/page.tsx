"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { formatDateTime } from "@/lib/format";

export default function KioskPage() {
  const { data: user } = trpc.auth.me.useQuery();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedMember, setSelectedMember] = useState<any>(null);
  const [checkinSuccess, setCheckinSuccess] = useState<{ memberName: string; className: string } | null>(null);

  const lookupMember = trpc.members.lookupByEmailOrPhone.useQuery(
    { query: searchQuery },
    { enabled: !!searchQuery && searchQuery.length > 2 },
  );

  const upcomingClasses = trpc.bookings.upcomingForMember.useQuery(
    { userId: selectedMember?.id || 0, hoursAhead: 2 },
    { enabled: !!selectedMember },
  );

  const memberDetails = trpc.members.byId.useQuery(
    { id: selectedMember?.id || 0 },
    { enabled: !!selectedMember },
  );

  const markAttended = trpc.bookings.markAttended.useMutation({
    onSuccess: (_, variables) => {
      const classInfo = upcomingClasses.data?.find((c) => c.bookingId === variables.bookingId);
      if (classInfo && selectedMember) {
        setCheckinSuccess({
          memberName: selectedMember.name,
          className: classInfo.className,
        });
        setTimeout(() => {
          setCheckinSuccess(null);
          setSearchQuery("");
          setSelectedMember(null);
        }, 3000);
        upcomingClasses.refetch();
      }
    },
  });

  if (user?.role !== "admin" && user?.role !== "trainer") {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-rose-500/40 bg-rose-950/20 p-6 text-center text-rose-400">
        <p className="text-sm font-bold">Access Denied &bull; Staff Only</p>
      </div>
    );
  }

  const isMembershipExpired = memberDetails.data && memberDetails.data.memberships && memberDetails.data.memberships.length > 0
    ? new Date(memberDetails.data.memberships[0].endDate) < new Date()
    : false;

  const hasNoCredits = memberDetails.data?.memberships?.[0]?.creditsRemaining === 0;

  return (
    <div className="space-y-8 py-2 max-w-4xl mx-auto">
      {/* Header */}
      <div className="space-y-1">
        <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#ccff00]">
          FRONT DESK KIOSK
        </span>
        <h1 className="text-3xl font-black uppercase tracking-tight text-white sm:text-4xl">
          Check-In Kiosk
        </h1>
        <p className="text-xs text-slate-400 sm:text-sm">
          Search member email or phone number to quickly check in to upcoming classes.
        </p>
      </div>

      {/* Success Notification Banner */}
      {checkinSuccess && (
        <div className="rounded-3xl border border-emerald-500/40 bg-emerald-950/40 p-6 text-emerald-300 shadow-2xl space-y-1">
          <div className="flex items-center gap-2 text-base font-extrabold">
            <span>✓</span>
            <span>Check-In Successful!</span>
          </div>
          <p className="text-xs text-emerald-400">
            {checkinSuccess.memberName} has been checked in to <strong className="text-white">{checkinSuccess.className}</strong>.
          </p>
        </div>
      )}

      {/* Member Lookup Section */}
      <section className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-300">
          Find Member
        </h2>
        <div className="relative">
          <input
            type="text"
            placeholder="Enter member email or phone number..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full rounded-2xl border border-[#1e2230] bg-[#0d0e14] px-5 py-4 text-base text-white placeholder-slate-500 shadow-xl transition-all focus:border-[#ccff00] focus:outline-none focus:ring-1 focus:ring-[#ccff00]"
          />
        </div>

        {lookupMember.isLoading && (
          <p className="text-xs font-semibold text-slate-400 animate-pulse">
            Searching member records...
          </p>
        )}
        {lookupMember.error && (
          <p className="text-xs font-bold text-rose-400">⚠️ Member not found</p>
        )}

        {lookupMember.data && !selectedMember && (
          <div className="group rounded-3xl border border-[#1e2230] bg-[#12141c] p-6 shadow-xl flex flex-wrap items-center justify-between gap-4">
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-white group-hover:text-[#ccff00] transition-colors">
                {lookupMember.data.name}
              </h3>
              <p className="text-xs text-slate-400">✉️ {lookupMember.data.email}</p>
              {lookupMember.data.phone && (
                <p className="text-xs text-slate-400">📞 {lookupMember.data.phone}</p>
              )}
            </div>
            <button
              onClick={() => setSelectedMember(lookupMember.data)}
              className="rounded-xl bg-[#ccff00] px-6 py-2.5 text-xs font-black text-[#090a0f] shadow-[0_0_15px_rgba(204,255,0,0.2)] hover:bg-[#b3e600]"
            >
              Select Member →
            </button>
          </div>
        )}
      </section>

      {/* Selected Member & Class Check-In Section */}
      {selectedMember && (
        <section className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <h2 className="text-sm font-black uppercase text-white">
              Selected Member: <span className="text-[#ccff00]">{selectedMember.name}</span>
            </h2>
            <button
              onClick={() => {
                setSelectedMember(null);
                setSearchQuery("");
              }}
              className="rounded-xl border border-[#1e2230] bg-[#181b26] px-4 py-2 text-xs font-extrabold text-slate-300 hover:bg-[#232738]"
            >
              Change member
            </button>
          </div>

          {/* Membership Warnings */}
          {memberDetails.data?.memberships && memberDetails.data.memberships.length > 0 && (
            <div className="space-y-2">
              {isMembershipExpired && (
                <div className="rounded-2xl border border-rose-500/40 bg-rose-950/40 p-4 text-xs font-bold text-rose-400 shadow-md flex items-center gap-2">
                  <span>⚠️</span>
                  <span>Membership has expired. Please renew membership before check-in.</span>
                </div>
              )}
              {hasNoCredits && (
                <div className="rounded-2xl border border-rose-500/40 bg-rose-950/40 p-4 text-xs font-bold text-rose-400 shadow-md flex items-center gap-2">
                  <span>⚠️</span>
                  <span>No credits remaining on membership account.</span>
                </div>
              )}
            </div>
          )}

          {upcomingClasses.isLoading && (
            <p className="text-xs font-semibold text-slate-400 animate-pulse">
              Loading upcoming classes...
            </p>
          )}

          {upcomingClasses.data && upcomingClasses.data.length === 0 && (
            <div className="flex h-36 flex-col items-center justify-center rounded-2xl border border-[#1e2230] bg-[#12141c] p-6 text-center text-xs text-slate-400">
              No booked classes scheduled in the next 2 hours.
            </div>
          )}

          {upcomingClasses.data && upcomingClasses.data.length > 0 && (
            <div className="space-y-3">
              {upcomingClasses.data.map((cls) => (
                <div
                  key={cls.bookingId}
                  className="group flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#1e2230] bg-[#12141c] p-6 shadow-xl transition-all hover:border-[#ccff00]/40 sm:flex-nowrap"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <h3 className="text-base font-bold text-white group-hover:text-[#ccff00] transition-colors">
                      {cls.className}
                    </h3>
                    <p className="text-xs text-slate-400">
                      🗓️ {formatDateTime(cls.startsAt)} &bull; 📍 {cls.room} &bull; ⏱️ {cls.durationMin} min
                    </p>
                    {cls.trainerName && (
                      <p className="text-xs text-slate-400">
                        🏋️ Trainer: {cls.trainerName}
                      </p>
                    )}
                  </div>

                  <button
                    onClick={() =>
                      markAttended.mutate({
                        bookingId: cls.bookingId,
                        source: "kiosk",
                      })
                    }
                    disabled={markAttended.isPending || isMembershipExpired || hasNoCredits}
                    className="rounded-2xl bg-[#ccff00] px-6 py-3 text-xs font-black text-[#090a0f] shadow-[0_0_20px_rgba(204,255,0,0.25)] transition hover:bg-[#b3e600] disabled:opacity-40"
                  >
                    {markAttended.isPending ? "Checking in..." : "✓ Check in"}
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}

