"use client";

import { useState } from "react";

interface MemberPassModalProps {
  isOpen: boolean;
  onClose: () => void;
  memberName: string;
  memberEmail: string;
  memberId: number;
  planName?: string;
}

export function MemberPassModal({
  isOpen,
  onClose,
  memberName,
  memberEmail,
  memberId,
  planName = "FlexFit Member",
}: MemberPassModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const referralCode = `FLEX-GUEST-${memberId}X99`;

  const copyGuestPass = () => {
    navigator.clipboard.writeText(`Use my FlexFit Guest Pass code [${referralCode}] for 1 free class! http://localhost:3001/plans`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in">
      <div className="w-full max-w-md rounded-3xl border border-[#1e2230] bg-[#090a0f] p-6 shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#1e2230] pb-4">
          <div className="flex items-center gap-2.5">
            <span className="text-xl text-[#ccff00]">💳</span>
            <h3 className="font-black text-white text-base uppercase tracking-tight">
              FlexFit Digital Pass
            </h3>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl border border-[#1e2230] bg-[#181b26] p-1 text-slate-400 hover:text-white transition-colors"
          >
            ✕
          </button>
        </div>

        {/* Digital Membership Pass Card */}
        <div className="relative overflow-hidden rounded-2xl border border-[#ccff00]/40 bg-gradient-to-br from-[#161a26] via-[#12141c] to-[#0d0e14] p-6 text-white shadow-[0_0_30px_rgba(204,255,0,0.12)] space-y-6">
          <div className="flex justify-between items-start">
            <div className="space-y-0.5">
              <p className="text-[10px] font-black uppercase tracking-widest text-[#ccff00]">
                ⚡ FLEXFIT STUDIO PASS
              </p>
              <h4 className="text-xl font-black text-white">{memberName}</h4>
              <p className="text-xs text-slate-400">{memberEmail}</p>
            </div>
            <span className="rounded-full bg-[#ccff00]/15 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-[#ccff00] border border-[#ccff00]/30 shadow-sm">
              ACTIVE
            </span>
          </div>

          <div className="flex items-end justify-between pt-2">
            <div className="space-y-1">
              <p className="text-[10px] uppercase font-bold text-slate-400">Membership Tier</p>
              <p className="text-sm font-black text-white">{planName}</p>
              <p className="text-[10px] font-mono text-[#ccff00]">ID: #FF-{String(memberId).padStart(5, "0")}</p>
            </div>

            {/* Simulated QR Code Visual */}
            <div className="bg-white p-2 rounded-xl shadow-lg flex flex-col items-center">
              <div className="grid grid-cols-5 gap-1 h-12 w-12 bg-black p-1 rounded">
                <div className="bg-white rounded-sm" />
                <div className="bg-white rounded-sm" />
                <div className="bg-black" />
                <div className="bg-white rounded-sm" />
                <div className="bg-white rounded-sm" />
                <div className="bg-white rounded-sm" />
                <div className="bg-black" />
                <div className="bg-white rounded-sm" />
                <div className="bg-black" />
                <div className="bg-white rounded-sm" />
                <div className="bg-black" />
                <div className="bg-white rounded-sm" />
                <div className="bg-white rounded-sm" />
                <div className="bg-black" />
                <div className="bg-black" />
                <div className="bg-white rounded-sm" />
                <div className="bg-black" />
                <div className="bg-white rounded-sm" />
                <div className="bg-white rounded-sm" />
                <div className="bg-white rounded-sm" />
                <div className="bg-white rounded-sm" />
                <div className="bg-white rounded-sm" />
                <div className="bg-black" />
                <div className="bg-white rounded-sm" />
                <div className="bg-white rounded-sm" />
              </div>
              <span className="text-[8px] text-gray-900 font-mono mt-1 font-black">SCAN AT KIOSK</span>
            </div>
          </div>
        </div>

        {/* Guest Pass Referral Section */}
        <div className="rounded-2xl bg-[#12141c] border border-[#1e2230] p-4 space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-base">🎁</span>
            <h4 className="text-xs font-bold text-white">Share 1-Day Free Guest Pass</h4>
          </div>
          <p className="text-[11px] text-slate-400">
            Invite a friend with your exclusive referral code for 1 free studio class!
          </p>

          <div className="flex items-center gap-2 pt-1">
            <input
              type="text"
              readOnly
              value={referralCode}
              className="flex-1 rounded-xl border border-[#1e2230] bg-[#0d0e14] px-3 py-2 text-xs font-mono font-extrabold text-[#ccff00] focus:outline-none"
            />
            <button
              onClick={copyGuestPass}
              className="rounded-xl bg-[#ccff00] px-4 py-2 text-xs font-black text-[#090a0f] shadow-sm hover:bg-[#b3e600] transition"
            >
              {copied ? "Copied! ✓" : "Copy Pass"}
            </button>
          </div>
        </div>

        <div className="flex justify-end pt-1">
          <button
            onClick={onClose}
            className="rounded-xl border border-[#1e2230] bg-[#181b26] px-5 py-2 text-xs font-bold text-slate-300 hover:bg-[#232738]"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

