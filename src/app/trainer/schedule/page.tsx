"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { formatDateTime } from "@/lib/format";

function ClassCard({
  classId,
  className,
  startsAt,
  room,
  durationMin,
  cancelled,
}: {
  classId: number;
  className: string;
  startsAt: string;
  room: string;
  durationMin: number;
  cancelled: boolean;
}) {
  const { data: roster, isLoading: rosterLoading } = trpc.bookings.rosterFor.useQuery({ classId });
  const { data: checkinData, isLoading: checkinLoading } = trpc.bookings.checkinCountFor.useQuery({ classId });

  const bookedCount = roster?.filter((r) => r.status === "booked" || r.status === "attended").length || 0;
  const checkins = checkinData?.count || 0;

  return (
    <div className="group rounded-2xl border border-[#1e2230] bg-[#12141c] p-5 shadow-lg transition-all hover:border-[#ccff00]/40">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0 flex-1">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h3 className="text-base font-bold text-white group-hover:text-[#ccff00] transition-colors">
              {className}
            </h3>
            {cancelled && (
              <span className="rounded-full bg-rose-950 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-rose-400 border border-rose-800">
                Cancelled
              </span>
            )}
          </div>

          <p className="text-xs text-slate-400">
            🗓️ {formatDateTime(startsAt)} &bull; 📍 {room} &bull; ⏱️ {durationMin} min
          </p>

          {!rosterLoading && !checkinLoading && (
            <div className="pt-2 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-[#ccff00]/10 px-3 py-1 text-xs font-bold text-[#ccff00] border border-[#ccff00]/30 shadow-sm">
                <span>📊</span>
                <span>{bookedCount} booked</span>
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-400 border border-emerald-500/30 shadow-sm">
                <span>✓</span>
                <span>{checkins} checked in</span>
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const DAYS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

export default function TrainerSchedulePage() {
  const utils = trpc.useUtils();
  const { data: user } = trpc.auth.me.useQuery();
  const { data: classes, isLoading: classesLoading } =
    trpc.trainers.upcomingClasses.useQuery(undefined, {
      enabled: user?.role === "trainer",
    });
  const { data: availability, isLoading: availLoading } =
    trpc.trainers.availability.useQuery(undefined, {
      enabled: user?.role === "trainer",
    });

  const [editingDay, setEditingDay] = useState<number | null>(null);
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  const setAvailability = trpc.trainers.setAvailability.useMutation({
    onSuccess: async () => {
      await utils.trainers.availability.invalidate();
      setEditingDay(null);
      setStartTime("");
      setEndTime("");
    },
  });

  const removeAvailability = trpc.trainers.removeAvailability.useMutation({
    onSuccess: async () => {
      await utils.trainers.availability.invalidate();
    },
  });

  if (user?.role !== "trainer") {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-rose-500/40 bg-rose-950/20 p-6 text-center text-rose-400">
        <p className="text-sm font-bold">Access Denied &bull; Trainers Only</p>
      </div>
    );
  }

  const isLoading = classesLoading || availLoading;

  const handleEditDay = (day: number) => {
    const existing = availability?.find((a) => a.dayOfWeek === day);
    setEditingDay(day);
    setStartTime(existing?.startTime || "");
    setEndTime(existing?.endTime || "");
  };

  const handleSave = () => {
    if (editingDay === null || !startTime || !endTime) return;
    setAvailability.mutate({
      dayOfWeek: editingDay,
      startTime,
      endTime,
    });
  };

  const handleRemove = (day: number) => {
    removeAvailability.mutate({ dayOfWeek: day });
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-[#1e2230] bg-[#12141c]">
        <div className="flex items-center gap-3 text-sm font-semibold text-slate-400">
          <span className="h-2 w-2 rounded-full bg-[#ccff00] animate-ping" />
          Loading trainer schedule...
        </div>
      </div>
    );
  }

  const availabilityMap = new Map(
    availability?.map((a) => [a.dayOfWeek, a]) || [],
  );

  return (
    <div className="space-y-8 py-2">
      {/* Header */}
      <div className="space-y-1">
        <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#ccff00]">
          TRAINER PORTAL &amp; AVAILABILITY
        </span>
        <h1 className="text-3xl font-black uppercase tracking-tight text-white sm:text-4xl">
          Trainer Schedule
        </h1>
        <p className="text-xs text-slate-400 sm:text-sm">
          Manage your weekly working hours, view assigned classes, and track live student check-ins.
        </p>
      </div>

      {/* Upcoming Classes Section */}
      <section className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-300">
          Upcoming Classes
        </h2>
        {classes && classes.length > 0 ? (
          <div className="grid gap-3">
            {classes.map((cls) => (
              <ClassCard
                key={cls.id}
                classId={cls.id}
                className={cls.name}
                startsAt={cls.startsAt}
                room={cls.room}
                durationMin={cls.durationMin}
                cancelled={cls.cancelled}
              />
            ))}
          </div>
        ) : (
          <div className="flex h-36 flex-col items-center justify-center rounded-2xl border border-[#1e2230] bg-[#12141c] p-6 text-center text-xs text-slate-400">
            No upcoming classes assigned right now.
          </div>
        )}
      </section>

      {/* Weekly Availability Section */}
      <section className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-300">
          Weekly Availability
        </h2>
        <div className="grid gap-3">
          {DAYS.map((day, idx) => {
            const avail = availabilityMap.get(idx);
            const isEditing = editingDay === idx;

            return (
              <div
                key={idx}
                className="group rounded-2xl border border-[#1e2230] bg-[#12141c] p-5 shadow-lg transition-all hover:border-[#ccff00]/30"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex-1 min-w-[140px]">
                    <div className="text-base font-bold text-white group-hover:text-[#ccff00] transition-colors">
                      {day}
                    </div>
                    {avail && !isEditing && (
                      <div className="mt-1 text-xs font-semibold text-[#ccff00]">
                        ⏰ {avail.startTime} &ndash; {avail.endTime}
                      </div>
                    )}
                    {!avail && !isEditing && (
                      <div className="mt-1 text-xs text-slate-500">Not set</div>
                    )}
                  </div>

                  {isEditing ? (
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="time"
                        value={startTime}
                        onChange={(e) => setStartTime(e.target.value)}
                        className="rounded-xl border border-[#1e2230] bg-[#0d0e14] px-3 py-1.5 text-xs text-white focus:border-[#ccff00] focus:outline-none"
                      />
                      <span className="text-xs text-slate-400">to</span>
                      <input
                        type="time"
                        value={endTime}
                        onChange={(e) => setEndTime(e.target.value)}
                        className="rounded-xl border border-[#1e2230] bg-[#0d0e14] px-3 py-1.5 text-xs text-white focus:border-[#ccff00] focus:outline-none"
                      />
                      <button
                        onClick={handleSave}
                        disabled={setAvailability.isPending || !startTime || !endTime}
                        className="rounded-xl bg-[#ccff00] px-4 py-1.5 text-xs font-extrabold text-[#090a0f] shadow-sm hover:bg-[#b3e600] disabled:opacity-40"
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditingDay(null)}
                        className="rounded-xl border border-[#1e2230] bg-[#181b26] px-3.5 py-1.5 text-xs font-semibold text-slate-300 hover:bg-[#232738]"
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEditDay(idx)}
                        className="rounded-xl border border-[#1e2230] bg-[#181b26] px-4 py-1.5 text-xs font-extrabold text-slate-200 transition hover:bg-[#232738] hover:border-[#2e3448] hover:text-[#ccff00]"
                      >
                        {avail ? "Edit" : "+ Add"}
                      </button>
                      {avail && (
                        <button
                          onClick={() => handleRemove(idx)}
                          disabled={removeAvailability.isPending}
                          className="rounded-xl border border-rose-900/40 bg-rose-950/30 px-3.5 py-1.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-900/60 disabled:opacity-50"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

