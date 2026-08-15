"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { formatDateTime } from "@/lib/format";

interface RescheduleModalProps {
  isOpen: boolean;
  onClose: () => void;
  fromBookingId: number;
  fromClassName: string;
  fromClassTime: string;
  onSuccess: () => void;
}

export function RescheduleModal({
  isOpen,
  onClose,
  fromBookingId,
  fromClassName,
  fromClassTime,
  onSuccess,
}: RescheduleModalProps) {
  const [selectedClassId, setSelectedClassId] = useState<number | null>(null);
  const [filterMode, setFilterMode] = useState<"same" | "all">("same");
  const [error, setError] = useState<string | null>(null);

  const utils = trpc.useUtils();

  // Get available classes
  const { data: availableClasses, isLoading } = trpc.classes.list.useQuery(
    undefined,
    {
      enabled: isOpen,
    }
  );

  // Filter classes: exclude the currently booked class session
  const validClasses = (availableClasses || []).filter((cls) => {
    // Match date/time format to prevent rescheduling to the exact same session
    if (cls.startsAt === fromClassTime && cls.name === fromClassName) {
      return false;
    }
    if (filterMode === "same") {
      return cls.name.toLowerCase() === fromClassName.toLowerCase();
    }
    return true;
  });

  const reschedule = trpc.reschedules.reschedule.useMutation({
    onSuccess: async () => {
      await utils.bookings.mine.invalidate();
      await utils.bookings.waitlisted.invalidate();
      await utils.reschedules.history.invalidate();
      await utils.classes.list.invalidate();
      setSelectedClassId(null);
      setError(null);
      onClose();
      onSuccess();
    },
    onError: (err) => {
      setError(err.message || "Failed to reschedule. Please try another session.");
    },
  });

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-3xl border border-[#1e2230] bg-[#090a0f] p-6 shadow-2xl space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#1e2230] pb-4">
          <div className="space-y-1">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#ccff00]">
              CHANGE CLASS SESSION
            </span>
            <h2 className="text-xl font-black uppercase tracking-tight text-white">
              Reschedule Booking
            </h2>
            <p className="text-xs text-slate-400">
              Currently booked: <strong className="text-[#ccff00]">{fromClassName}</strong> ({formatDateTime(fromClassTime)})
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl border border-[#1e2230] bg-[#181b26] p-1.5 text-slate-400 hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>

        {error && (
          <div className="rounded-2xl border border-rose-500/40 bg-rose-950/40 p-3.5 text-xs font-bold text-rose-300 shadow-lg flex items-center gap-2">
            <span>⚠️ {error}</span>
          </div>
        )}

        {/* Filter Toggle Pills */}
        <div className="flex items-center gap-2 border-b border-[#1e2230] pb-3">
          <button
            onClick={() => {
              setFilterMode("same");
              setSelectedClassId(null);
            }}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
              filterMode === "same"
                ? "bg-[#ccff00] text-[#090a0f] shadow-[0_0_10px_rgba(204,255,0,0.2)]"
                : "border border-[#1e2230] bg-[#12141c] text-slate-400 hover:text-white"
            }`}
          >
            Same Format ({fromClassName})
          </button>
          <button
            onClick={() => {
              setFilterMode("all");
              setSelectedClassId(null);
            }}
            className={`rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
              filterMode === "all"
                ? "bg-[#ccff00] text-[#090a0f] shadow-[0_0_10px_rgba(204,255,0,0.2)]"
                : "border border-[#1e2230] bg-[#12141c] text-slate-400 hover:text-white"
            }`}
          >
            All Upcoming Sessions
          </button>
        </div>

        {/* Classes List */}
        <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1 no-scrollbar">
          {isLoading ? (
            <div className="flex h-32 items-center justify-center text-xs text-slate-400 font-semibold">
              Loading available class sessions...
            </div>
          ) : validClasses.length ? (
            validClasses.map((cls) => {
              const isSelected = selectedClassId === cls.id;
              const isWaitlist = cls.full || (cls.spotsLeft ?? 0) === 0;

              return (
                <button
                  key={cls.id}
                  className={`w-full rounded-2xl p-4 text-left transition-all ${
                    isSelected
                      ? "border-2 border-[#ccff00] bg-[#161a26] shadow-[0_0_15px_rgba(204,255,0,0.15)]"
                      : "border border-[#1e2230] bg-[#12141c] hover:border-[#ccff00]/40"
                  }`}
                  onClick={() => {
                    setSelectedClassId(cls.id);
                    if (error) setError(null);
                  }}
                  disabled={reschedule.isPending}
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-sm text-white">{cls.name}</h3>
                    {isWaitlist ? (
                      <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-amber-400 border border-amber-500/30">
                        Waitlist
                      </span>
                    ) : (
                      <span className="text-[11px] font-mono font-bold text-[#ccff00]">
                        {cls.spotsLeft} spots left
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-400 mt-1">
                    🗓️ {formatDateTime(cls.startsAt)} &bull; 📍 {cls.room} &bull; 👤 {cls.instructorName}
                  </p>
                </button>
              );
            })
          ) : (
            <div className="flex h-32 flex-col items-center justify-center rounded-2xl border border-[#1e2230] bg-[#12141c] p-4 text-center space-y-2 text-xs text-slate-400">
              <p>No alternative {filterMode === "same" ? `"${fromClassName}"` : ""} sessions available right now.</p>
              {filterMode === "same" && (
                <button
                  onClick={() => setFilterMode("all")}
                  className="font-bold text-[#ccff00] hover:underline"
                >
                  View all upcoming studio classes →
                </button>
              )}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#1e2230]">
          <button
            className="rounded-xl border border-[#1e2230] bg-[#181b26] px-5 py-2.5 text-xs font-bold text-slate-300 hover:bg-[#232738]"
            disabled={reschedule.isPending}
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="rounded-xl bg-[#ccff00] px-6 py-2.5 text-xs font-black text-[#090a0f] shadow-[0_0_15px_rgba(204,255,0,0.2)] hover:bg-[#b3e600] disabled:opacity-40 flex items-center gap-2"
            disabled={!selectedClassId || reschedule.isPending}
            onClick={() => {
              if (selectedClassId) {
                reschedule.mutate({
                  fromBookingId,
                  toClassId: selectedClassId,
                });
              }
            }}
          >
            {reschedule.isPending ? (
              <>
                <span className="h-3 w-3 rounded-full border-2 border-[#090a0f] border-t-transparent animate-spin" />
                <span>Rescheduling...</span>
              </>
            ) : (
              <span>Confirm Reschedule</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
