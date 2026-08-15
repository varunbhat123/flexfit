"use client";

import { useParams } from "next/navigation";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { formatDateTime } from "@/lib/format";

export default function CompanyDetailsPage() {
  const params = useParams();
  const id = parseInt(params.id as string);
  const { data: company, isLoading, refetch } = trpc.adminCompanies.getById.useQuery({ id });
  const [topUpAmount, setTopUpAmount] = useState("");
  const [showTopUpForm, setShowTopUpForm] = useState(false);
  const [showMemberForm, setShowMemberForm] = useState(false);
  const [memberQuery, setMemberQuery] = useState("");
  const { data: memberSearchData } = trpc.members.search.useQuery(
    { q: memberQuery },
    { enabled: memberQuery.length > 2 },
  );

  const topUpMutation = trpc.adminCompanies.topUp.useMutation({
    onSuccess: () => {
      setTopUpAmount("");
      setShowTopUpForm(false);
      refetch();
    },
  });

  const activeMutation = trpc.adminCompanies.updateActive.useMutation({
    onSuccess: () => {
      refetch();
    },
  });

  const linkMutation = trpc.adminCompanies.linkMember.useMutation({
    onSuccess: () => {
      setMemberQuery("");
      setShowMemberForm(false);
      refetch();
    },
  });

  const unlinkMutation = trpc.adminCompanies.unlinkMember.useMutation({
    onSuccess: () => {
      refetch();
    },
  });

  const handleTopUp = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseInt(topUpAmount);
    if (amount > 0) {
      topUpMutation.mutate({ id, amount });
    }
  };

  const handleToggleActive = () => {
    if (company) {
      activeMutation.mutate({ id, active: !company.active });
    }
  };

  const handleLinkMember = (userId: number) => {
    linkMutation.mutate({ companyId: id, userId });
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-[#1e2230] bg-[#12141c]">
        <div className="flex items-center gap-3 text-sm font-semibold text-slate-400">
          <span className="h-2 w-2 rounded-full bg-[#ccff00] animate-ping" />
          Loading company details...
        </div>
      </div>
    );
  }

  if (!company) {
    return (
      <div className="flex h-64 flex-col items-center justify-center rounded-2xl border border-rose-500/40 bg-rose-950/20 p-6 text-center text-rose-400">
        <p className="text-sm font-bold">Company not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 py-2">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="space-y-1">
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#ccff00]">
            CORPORATE PARTNER
          </span>
          <h1 className="text-3xl font-black uppercase tracking-tight text-white sm:text-4xl">
            {company.name}
          </h1>
          <p className="text-xs text-slate-400 sm:text-sm">
            ✉️ {company.contactEmail}
          </p>
        </div>

        <button
          onClick={handleToggleActive}
          className={`rounded-xl px-4 py-2 text-xs font-black transition border ${
            company.active
              ? "border-rose-900/40 bg-rose-950/30 text-rose-300 hover:bg-rose-900/60"
              : "border-emerald-500/30 bg-emerald-500/15 text-emerald-400 hover:bg-emerald-500/25"
          }`}
          disabled={activeMutation.isPending}
        >
          {company.active ? "Deactivate Account" : "Activate Account"}
        </button>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="group rounded-2xl border border-[#1e2230] bg-[#12141c] p-5 shadow-lg transition hover:border-[#ccff00]/40">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Credit Pool Balance
          </span>
          <p className="mt-2 text-3xl font-black text-[#ccff00]">{company.creditPoolBalance}</p>
          <button
            onClick={() => setShowTopUpForm(!showTopUpForm)}
            className="mt-4 rounded-xl border border-[#1e2230] bg-[#181b26] px-4 py-2 text-xs font-extrabold text-[#ccff00] transition hover:bg-[#232738] hover:border-[#ccff00]/40"
          >
            + Top Up Credits
          </button>
        </div>

        <div className="group rounded-2xl border border-[#1e2230] bg-[#12141c] p-5 shadow-lg transition hover:border-[#ccff00]/40">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Linked Members
          </span>
          <p className="mt-2 text-3xl font-black text-white">{company.members.length}</p>
          <button
            onClick={() => setShowMemberForm(!showMemberForm)}
            className="mt-4 rounded-xl border border-[#1e2230] bg-[#181b26] px-4 py-2 text-xs font-extrabold text-white transition hover:bg-[#232738] hover:text-[#ccff00]"
          >
            + Add Member
          </button>
        </div>
      </div>

      {/* Top Up Form */}
      {showTopUpForm && (
        <div className="rounded-3xl border border-[#1e2230] bg-[#12141c] p-6 shadow-xl max-w-lg space-y-4">
          <h3 className="text-sm font-black uppercase text-white">Top Up Credit Pool</h3>
          <form onSubmit={handleTopUp} className="space-y-3">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase text-slate-300">
                Top Up Amount
              </label>
              <input
                type="number"
                value={topUpAmount}
                onChange={(e) => setTopUpAmount(e.target.value)}
                className="w-full rounded-2xl border border-[#1e2230] bg-[#0d0e14] px-4 py-3 text-sm text-white focus:border-[#ccff00] focus:outline-none"
                placeholder="Number of credits"
                disabled={topUpMutation.isPending}
                min="1"
              />
            </div>
            <div className="flex items-center gap-2">
              <button
                type="submit"
                className="rounded-xl bg-[#ccff00] px-4 py-2 text-xs font-black text-[#090a0f] hover:bg-[#b3e600] disabled:opacity-40"
                disabled={topUpMutation.isPending || !topUpAmount}
              >
                {topUpMutation.isPending ? "Processing..." : "Confirm Top Up"}
              </button>
              <button
                type="button"
                className="rounded-xl border border-[#1e2230] bg-[#181b26] px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-[#232738]"
                onClick={() => setShowTopUpForm(false)}
                disabled={topUpMutation.isPending}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Member Search Form */}
      {showMemberForm && (
        <div className="rounded-3xl border border-[#1e2230] bg-[#12141c] p-6 shadow-xl space-y-4 max-w-lg">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase text-slate-300">
              Search Members to Link
            </label>
            <input
              type="text"
              value={memberQuery}
              onChange={(e) => setMemberQuery(e.target.value)}
              className="w-full rounded-2xl border border-[#1e2230] bg-[#0d0e14] px-4 py-3 text-sm text-white focus:border-[#ccff00] focus:outline-none"
              placeholder="Search by name or email (3+ chars)"
              disabled={linkMutation.isPending}
            />
          </div>

          {memberSearchData && memberSearchData.length > 0 && (
            <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
              {memberSearchData
                .filter(
                  (user: any) =>
                    !company.members.some((m: any) => m.id === user.id),
                )
                .map((user: any) => (
                  <div
                    key={user.id}
                    className="flex items-center justify-between rounded-xl border border-[#1e2230] bg-[#0d0e14] p-3 text-xs"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-white">{user.name}</p>
                      <p className="text-[11px] text-slate-400">{user.email}</p>
                    </div>
                    <button
                      onClick={() => handleLinkMember(user.id)}
                      className="rounded-xl bg-[#ccff00] px-3 py-1.5 text-xs font-extrabold text-[#090a0f] hover:bg-[#b3e600] disabled:opacity-40"
                      disabled={linkMutation.isPending}
                    >
                      Add
                    </button>
                  </div>
                ))}
            </div>
          )}

          <button
            type="button"
            className="rounded-xl border border-[#1e2230] bg-[#181b26] px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-[#232738]"
            onClick={() => {
              setShowMemberForm(false);
              setMemberQuery("");
            }}
            disabled={linkMutation.isPending}
          >
            Done
          </button>
        </div>
      )}

      {/* Linked Members Section */}
      <section className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-300">
          Linked Members ({company.members.length})
        </h2>
        {company.members.length > 0 ? (
          <div className="grid gap-2.5">
            {company.members.map((member: any) => (
              <div
                key={member.id}
                className="flex items-center justify-between gap-4 rounded-2xl border border-[#1e2230] bg-[#12141c] p-4 text-xs shadow-md"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-bold text-white">{member.name}</p>
                  <p className="text-[11px] text-slate-400">{member.email}</p>
                </div>
                <button
                  onClick={() => unlinkMutation.mutate({ companyMemberId: member.companyMemberId })}
                  className="rounded-xl border border-rose-900/40 bg-rose-950/30 px-3.5 py-1.5 text-xs font-semibold text-rose-300 transition hover:bg-rose-900/60 disabled:opacity-50"
                  disabled={unlinkMutation.isPending}
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex h-32 items-center justify-center rounded-2xl border border-[#1e2230] bg-[#12141c] p-4 text-xs text-slate-400">
            No members linked to this company yet.
          </div>
        )}
      </section>

      {/* Recent Corporate Bookings Section */}
      <section className="space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-widest text-slate-300">
          Recent Corporate Bookings
        </h2>
        {company.recentBookings.length > 0 ? (
          <div className="grid gap-2.5">
            {company.recentBookings.map((booking: any) => (
              <div
                key={booking.id}
                className="rounded-2xl border border-[#1e2230] bg-[#12141c] p-4 text-xs shadow-md space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-white">{booking.className}</span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase border ${
                      booking.status === "attended"
                        ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                        : "bg-[#181b26] text-slate-300 border-[#1e2230]"
                    }`}
                  >
                    {booking.status}
                  </span>
                </div>
                <p className="text-slate-400 text-[11px]">
                  👤 {booking.memberName} &bull; 🗓️ {formatDateTime(booking.startsAt)}
                </p>
                <p className="text-[#ccff00] font-semibold text-[11px]">
                  Credits used: {booking.creditsUsed}
                </p>
              </div>
            ))}
          </div>
        ) : (
          <div className="flex h-32 items-center justify-center rounded-2xl border border-[#1e2230] bg-[#12141c] p-4 text-xs text-slate-400">
            No corporate bookings recorded yet.
          </div>
        )}
      </section>
    </div>
  );
}

