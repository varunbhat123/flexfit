"use client";

import { useState } from "react";
import Link from "next/link";
import { trpc } from "@/lib/trpc";
import { formatDateTime } from "@/lib/format";
import { SeatPickerModal } from "@/components/seat-picker-modal";

export default function SchedulePage() {
  const utils = trpc.useUtils();
  const [fromDate] = useState(() => new Date().toISOString());
  const [selectedRoom, setSelectedRoom] = useState<string>("All");

  const [seatModal, setSeatModal] = useState<{
    isOpen: boolean;
    classId: number;
    className: string;
    room: string;
    capacity: number;
  }>({
    isOpen: false,
    classId: 0,
    className: "",
    room: "",
    capacity: 0,
  });

  const [bookingNotice, setBookingNotice] = useState<string | null>(null);

  const { data: user } = trpc.auth.me.useQuery();
  const { data: classes, isLoading } = trpc.classes.list.useQuery({
    from: fromDate,
  });

  const book = trpc.bookings.book.useMutation({
    onSuccess: async () => {
      await utils.classes.list.invalidate();
      await utils.bookings.mine.invalidate();
    },
  });

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-[#1e2230] bg-[#12141c]">
        <div className="flex items-center gap-3 text-sm font-semibold text-slate-400">
          <span className="h-2 w-2 rounded-full bg-[#ccff00] animate-ping" />
          Loading class schedule...
        </div>
      </div>
    );
  }

  const rooms = ["All", "Studio A", "Studio B", "Spin Room"];
  const filteredClasses = classes?.filter(
    (c) => selectedRoom === "All" || c.room === selectedRoom
  );

  return (
    <div className="space-y-8 py-2">
      {/* Header & Title */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#ccff00]">
            LIVE SCHEDULE &amp; BOOKINGS
          </span>
          <h1 className="text-3xl font-black uppercase tracking-tight text-white sm:text-4xl mt-1">
            Class Schedule
          </h1>
          <p className="text-xs text-slate-400 sm:text-sm mt-1">
            {classes?.length ?? 0} upcoming sessions &bull; Pick your class &amp; reserve your exact mat/bike spot
          </p>
        </div>

        {!user && (
          <Link
            href="/login"
            className="rounded-xl bg-[#ccff00] px-4 py-2 text-xs font-bold text-[#090a0f] shadow-[0_0_15px_rgba(204,255,0,0.2)] hover:bg-[#b3e600]"
          >
            Sign in to book
          </Link>
        )}
      </div>

      {/* Booking Success Notice Alert */}
      {bookingNotice && (
        <div className="rounded-2xl border border-emerald-500/40 bg-emerald-950/40 p-4 text-xs font-semibold text-emerald-400 shadow-lg flex items-center gap-2">
          <span>🎯</span>
          <span>{bookingNotice}</span>
        </div>
      )}

      {/* Booking Error Alert */}
      {book.error && (
        <div className="rounded-2xl border border-rose-500/40 bg-rose-950/40 p-4 text-xs font-semibold text-rose-400 shadow-lg flex items-center gap-2">
          <span>⚠️</span>
          <span>{book.error.message}</span>
        </div>
      )}

      {/* Room Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {rooms.map((room) => (
          <button
            key={room}
            onClick={() => setSelectedRoom(room)}
            className={`rounded-xl px-4 py-2 text-xs font-bold transition-all whitespace-nowrap ${
              selectedRoom === room
                ? "bg-[#ccff00] text-[#090a0f] shadow-[0_0_12px_rgba(204,255,0,0.25)]"
                : "border border-[#1e2230] bg-[#12141c] text-slate-400 hover:text-white hover:border-[#2e3448]"
            }`}
          >
            {room}
          </button>
        ))}
      </div>

      {/* Class Cards List */}
      <div className="space-y-4">
        {filteredClasses && filteredClasses.length > 0 ? (
          filteredClasses.map((c) => {
            const percentageLeft = Math.round((c.spotsLeft / c.capacity) * 100);

            return (
              <div
                key={c.id}
                className="group relative flex flex-col justify-between gap-5 rounded-2xl border border-[#1e2230] bg-[#12141c] p-5 shadow-xl transition-all hover:border-[#ccff00]/40 sm:flex-row sm:items-center"
              >
                {/* Left: Class Meta Info */}
                <div className="min-w-0 flex-1 space-y-2">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h2 className="text-lg font-bold text-white group-hover:text-[#ccff00] transition-colors">
                      {c.name}
                    </h2>
                    {c.full ? (
                      <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-400 border border-amber-500/30">
                        Class Full
                      </span>
                    ) : (
                      <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-400 border border-emerald-500/30">
                        Available
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      🗓️ {formatDateTime(c.startsAt)}
                    </span>
                    <span className="flex items-center gap-1">
                      📍 {c.room}
                    </span>
                    <span className="flex items-center gap-1">
                      👤 {c.trainerName ?? "Unassigned"}
                    </span>
                    <span className="flex items-center gap-1">
                      ⏱️ {c.durationMin} min
                    </span>
                  </div>
                </div>

                {/* Middle: Spots & Capacity Bar */}
                <div className="flex flex-col sm:items-end justify-center text-xs space-y-1.5 min-w-[120px]">
                  <div className="flex items-center justify-between sm:justify-end gap-2 text-slate-300 font-bold">
                    <span>{c.spotsLeft} / {c.capacity} spots left</span>
                  </div>
                  {/* Capacity Bar */}
                  <div className="h-1.5 w-full sm:w-32 rounded-full bg-[#181b26] overflow-hidden border border-[#1e2230]">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        c.full ? "bg-amber-400" : "bg-[#ccff00]"
                      }`}
                      style={{ width: `${percentageLeft}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-400">
                    Cost: <strong className="text-[#ccff00]">{c.creditCost} credit{c.creditCost === 1 ? "" : "s"}</strong>
                  </span>
                </div>

                {/* Right: Booking Action Buttons */}
                <div className="flex items-center gap-2 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-[#1e2230]">
                  {!c.full && user && (
                    <button
                      className="flex-1 sm:flex-none rounded-xl border border-[#1e2230] bg-[#181b26] px-3.5 py-2 text-xs font-bold text-slate-200 transition hover:bg-[#232738] hover:border-[#2e3448] hover:text-[#ccff00]"
                      onClick={() =>
                        setSeatModal({
                          isOpen: true,
                          classId: c.id,
                          className: c.name,
                          room: c.room,
                          capacity: c.capacity,
                        })
                      }
                    >
                      🎯 Select Spot
                    </button>
                  )}

                  <button
                    className={`flex-1 sm:flex-none rounded-xl px-5 py-2 text-xs font-extrabold transition-all ${
                      c.full
                        ? "bg-amber-500 text-slate-950 hover:bg-amber-400"
                        : "bg-[#ccff00] text-[#090a0f] shadow-[0_0_15px_rgba(204,255,0,0.2)] hover:bg-[#b3e600]"
                    } disabled:opacity-40 disabled:cursor-not-allowed`}
                    disabled={!user || book.isPending}
                    onClick={() => book.mutate({ classId: c.id })}
                  >
                    {c.full ? "Join waitlist" : "Quick Book"}
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="flex h-40 flex-col items-center justify-center rounded-2xl border border-[#1e2230] bg-[#12141c] p-6 text-center space-y-2">
            <p className="text-xs text-slate-400">No classes scheduled for the selected room.</p>
          </div>
        )}
      </div>

      {!user && (
        <div className="rounded-2xl border border-[#1e2230] bg-[#12141c] p-4 text-center text-xs text-slate-400">
          Sign in to book your spot or join class waitlists.
        </div>
      )}

      {/* Seat Picker Modal Component */}
      <SeatPickerModal
        isOpen={seatModal.isOpen}
        onClose={() => setSeatModal({ ...seatModal, isOpen: false })}
        className={seatModal.className}
        room={seatModal.room}
        capacity={seatModal.capacity}
        onConfirmSpot={(spotNumber) => {
          book.mutate(
            { classId: seatModal.classId },
            {
              onSuccess: () => {
                setBookingNotice(
                  `Successfully booked ${seatModal.className}! Reserved Spot #${spotNumber}.`
                );
                setTimeout(() => setBookingNotice(null), 4000);
              },
            }
          );
        }}
      />
    </div>
  );
}

