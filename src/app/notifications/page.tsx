"use client";

import { trpc } from "@/lib/trpc";
import { formatDateTime } from "@/lib/format";

export default function NotificationsPage() {
  const utils = trpc.useUtils();
  const { data: notifications, isLoading, error } = trpc.notifications.list.useQuery(
    undefined,
    { retry: false }
  );

  const markAllAsRead = trpc.notifications.markAllAsRead.useMutation({
    onSuccess: () => {
      utils.notifications.list.invalidate();
      utils.notifications.unreadCount.invalidate();
    },
  });

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-[#1e2230] bg-[#12141c]">
        <div className="flex items-center gap-3 text-sm font-semibold text-slate-400">
          <span className="h-2 w-2 rounded-full bg-[#ccff00] animate-ping" />
          Loading notifications...
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-2xl border border-rose-500/40 bg-rose-950/40 p-4 text-xs font-semibold text-rose-400">
        ⚠️ {error.message}
      </div>
    );
  }

  const unreadCount = notifications?.filter((n) => !n.read).length || 0;

  return (
    <div className="space-y-8 py-2">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="space-y-1">
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#ccff00]">
            ACTIVITY &amp; ALERTS
          </span>
          <h1 className="text-3xl font-black uppercase tracking-tight text-white sm:text-4xl">
            Notifications
          </h1>
          <p className="text-xs text-slate-400 sm:text-sm">
            {unreadCount > 0
              ? `You have ${unreadCount} unread notification${unreadCount === 1 ? "" : "s"}`
              : "All caught up! No unread notifications"}
          </p>
        </div>

        {unreadCount > 0 && (
          <button
            className="rounded-xl border border-[#1e2230] bg-[#181b26] px-4 py-2 text-xs font-extrabold text-[#ccff00] shadow-sm transition hover:bg-[#232738] hover:border-[#ccff00]/40 disabled:opacity-50"
            onClick={() => markAllAsRead.mutate()}
            disabled={markAllAsRead.isPending}
          >
            {markAllAsRead.isPending ? "Updating..." : "Mark all as read"}
          </button>
        )}
      </div>

      {/* Notifications List */}
      {!notifications || notifications.length === 0 ? (
        <div className="flex h-44 flex-col items-center justify-center rounded-2xl border border-[#1e2230] bg-[#12141c] p-6 text-center space-y-2">
          <p className="text-xs text-slate-400">You have no notifications yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((notif) => (
            <div
              key={notif.id}
              className={`group flex items-start justify-between gap-4 rounded-2xl border p-5 shadow-lg transition-all ${
                notif.read
                  ? "border-[#1e2230] bg-[#12141c]/60 opacity-60"
                  : "border-[#ccff00]/30 bg-[#12141c] shadow-[0_0_15px_rgba(204,255,0,0.05)]"
              }`}
            >
              <div className="flex-1 space-y-1.5 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-white group-hover:text-[#ccff00] transition-colors">
                    {notif.title}
                  </h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  {notif.message}
                </p>
                <p className="text-[11px] text-slate-400 pt-1">
                  🗓️ {formatDateTime(notif.createdAt)}
                </p>
              </div>

              {!notif.read && (
                <div className="mt-1 flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#ccff00] shadow-[0_0_8px_rgba(204,255,0,0.6)] animate-pulse" />
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

