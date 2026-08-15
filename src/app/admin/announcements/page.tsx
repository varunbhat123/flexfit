"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc";

export default function AnnouncementsPage() {
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const broadcast = trpc.notifications.broadcast.useMutation({
    onSuccess: () => {
      setTitle("");
      setMessage("");
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim() && message.trim()) {
      broadcast.mutate({ title, message });
    }
  };

  return (
    <div className="space-y-8 py-2">
      {/* Header */}
      <div className="space-y-1">
        <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#ccff00]">
          COMMUNICATION &amp; ANNOUNCEMENTS
        </span>
        <h1 className="text-3xl font-black uppercase tracking-tight text-white sm:text-4xl">
          Broadcast Announcement
        </h1>
        <p className="text-xs text-slate-400 sm:text-sm max-w-xl">
          Compose and send studio announcements directly to every member's notification center in real time.
        </p>
      </div>

      {/* Broadcast Form Panel */}
      <div className="rounded-3xl border border-[#1e2230] bg-[#12141c] p-6 sm:p-8 shadow-2xl max-w-2xl space-y-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
              Announcement Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full rounded-2xl border border-[#1e2230] bg-[#0d0e14] px-4 py-3 text-sm text-white placeholder-slate-500 transition-all focus:border-[#ccff00] focus:outline-none focus:ring-1 focus:ring-[#ccff00]"
              placeholder="e.g., Special Holiday Class Schedule Update"
              disabled={broadcast.isPending}
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
              Announcement Message
            </label>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-2xl border border-[#1e2230] bg-[#0d0e14] px-4 py-3 text-sm text-white placeholder-slate-500 transition-all focus:border-[#ccff00] focus:outline-none focus:ring-1 focus:ring-[#ccff00]"
              placeholder="Type your broadcast message here..."
              rows={6}
              disabled={broadcast.isPending}
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-2xl bg-[#ccff00] py-3.5 text-xs font-black text-[#090a0f] shadow-[0_0_20px_rgba(204,255,0,0.25)] transition-all hover:bg-[#b3e600] hover:scale-[1.01] active:scale-100 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
            disabled={broadcast.isPending || !title.trim() || !message.trim()}
          >
            {broadcast.isPending ? "Broadcasting..." : "📢 Send to All Members"}
          </button>
        </form>

        {/* Success Alert */}
        {success && (
          <div className="rounded-2xl border border-emerald-500/40 bg-emerald-950/40 p-4 text-xs font-semibold text-emerald-400 shadow-lg flex items-center gap-2">
            <span>🎉</span>
            <span>Announcement successfully sent to {broadcast.data?.count || 0} members!</span>
          </div>
        )}

        {/* Error Alert */}
        {broadcast.error && (
          <div className="rounded-2xl border border-rose-500/40 bg-rose-950/40 p-4 text-xs font-semibold text-rose-400 shadow-lg flex items-center gap-2">
            <span>⚠️</span>
            <span>{broadcast.error.message}</span>
          </div>
        )}
      </div>
    </div>
  );
}

