"use client";

import { useState } from "react";

interface SeatPickerModalProps {
  isOpen: boolean;
  onClose: () => void;
  className: string;
  room: string;
  capacity: number;
  onConfirmSpot: (spotNumber: number) => void;
}

export function SeatPickerModal({
  isOpen,
  onClose,
  className,
  room,
  capacity,
  onConfirmSpot,
}: SeatPickerModalProps) {
  const [selectedSpot, setSelectedSpot] = useState<number | null>(null);

  if (!isOpen) return null;

  // Generate spots layout
  const occupiedSpots = new Set([2, 5, 8, 11, 15]); // Simulated booked spots
  const spots = Array.from({ length: capacity }, (_, i) => i + 1);

  const isSpin = room.toLowerCase().includes("spin");
  const isYoga = room.toLowerCase().includes("yoga") || room.toLowerCase().includes("a");
  const spotLabel = isSpin ? "Bike" : isYoga ? "Mat" : "Station";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in">
      <div className="w-full max-w-lg rounded-3xl border border-[#1e2230] bg-[#090a0f] p-6 shadow-2xl space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#1e2230] pb-4">
          <div className="space-y-0.5">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#ccff00]">
              SPOT SELECTION
            </span>
            <h3 className="text-xl font-black uppercase tracking-tight text-white">
              Select Your {spotLabel}
            </h3>
            <p className="text-xs text-slate-400">{className} &bull; {room}</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl border border-[#1e2230] bg-[#181b26] p-1.5 text-slate-400 hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Front / Stage Indicator */}
        <div className="rounded-xl bg-[#ccff00]/10 border border-[#ccff00]/30 p-2.5 text-center text-xs font-black tracking-widest text-[#ccff00] uppercase shadow-sm">
          FRONT / INSTRUCTOR STAGE 🏋️‍♂️
        </div>

        {/* Room Grid */}
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-3 my-4 max-h-[260px] overflow-y-auto pr-1">
          {spots.map((spot) => {
            const isOccupied = occupiedSpots.has(spot);
            const isSelected = selectedSpot === spot;

            return (
              <button
                key={spot}
                disabled={isOccupied}
                onClick={() => setSelectedSpot(spot)}
                className={`flex flex-col items-center justify-center rounded-2xl p-3 text-xs font-bold transition-all border ${
                  isOccupied
                    ? "bg-[#12141c]/50 border-[#1e2230] text-slate-600 cursor-not-allowed opacity-40"
                    : isSelected
                    ? "bg-[#ccff00] border-[#ccff00] text-[#090a0f] font-black scale-105 shadow-[0_0_15px_rgba(204,255,0,0.3)]"
                    : "bg-[#12141c] border-[#1e2230] text-slate-200 hover:border-[#ccff00]/50 hover:bg-[#181b26]"
                }`}
              >
                <span className="text-base">{isSpin ? "🚲" : isYoga ? "🧘" : "🏋️"}</span>
                <span className="mt-1">{spotLabel} {spot}</span>
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex justify-center gap-5 text-xs font-semibold text-slate-400 border-t border-[#1e2230] pt-3">
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#12141c] border border-[#1e2230]" /> Available
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#ccff00]" /> Selected
          </div>
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-[#12141c]/50 opacity-40 border border-[#1e2230]" /> Taken
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex justify-end gap-3 pt-2">
          <button
            onClick={onClose}
            className="rounded-xl border border-[#1e2230] bg-[#181b26] px-4 py-2.5 text-xs font-bold text-slate-300 hover:bg-[#232738]"
          >
            Cancel
          </button>
          <button
            disabled={selectedSpot === null}
            onClick={() => {
              if (selectedSpot !== null) {
                onConfirmSpot(selectedSpot);
                onClose();
              }
            }}
            className="rounded-xl bg-[#ccff00] px-5 py-2.5 text-xs font-black text-[#090a0f] shadow-[0_0_15px_rgba(204,255,0,0.2)] hover:bg-[#b3e600] disabled:opacity-40"
          >
            Confirm {selectedSpot ? `${spotLabel} #${selectedSpot}` : "Spot"}
          </button>
        </div>
      </div>
    </div>
  );
}

