"use client";

import Link from "next/link";
import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { formatMoney } from "@/lib/format";

export default function CompaniesPage() {
  const { data: companies, isLoading, refetch } = trpc.adminCompanies.list.useQuery();
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [credits, setCredits] = useState("0");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const createMutation = trpc.adminCompanies.create.useMutation({
    onSuccess: () => {
      setName("");
      setEmail("");
      setCredits("0");
      setShowForm(false);
      setSuccess(true);
      refetch();
      setTimeout(() => setSuccess(false), 3000);
    },
    onError: (err) => {
      setError(err.message);
    },
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || !email.trim()) {
      setError("Name and email are required");
      return;
    }
    createMutation.mutate({
      name: name.trim(),
      contactEmail: email.trim(),
      creditPoolBalance: parseInt(credits) || 0,
    });
  };

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-[#1e2230] bg-[#12141c]">
        <div className="flex items-center gap-3 text-sm font-semibold text-slate-400">
          <span className="h-2 w-2 rounded-full bg-[#ccff00] animate-ping" />
          Loading corporate companies...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 py-2">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="space-y-1">
          <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#ccff00]">
            B2B &amp; CORPORATE
          </span>
          <h1 className="text-3xl font-black uppercase tracking-tight text-white sm:text-4xl">
            Corporate Memberships
          </h1>
          <p className="text-xs text-slate-400 sm:text-sm">
            Manage enterprise partners, credit pool balances, and corporate accounts.
          </p>
        </div>

        {!showForm && (
          <button
            onClick={() => setShowForm(true)}
            className="rounded-xl bg-[#ccff00] px-4 py-2 text-xs font-black text-[#090a0f] shadow-[0_0_15px_rgba(204,255,0,0.2)] transition hover:bg-[#b3e600]"
          >
            + New Company
          </button>
        )}
      </div>

      {/* Success Notification */}
      {success && (
        <div className="rounded-2xl border border-emerald-500/40 bg-emerald-950/40 p-4 text-xs font-semibold text-emerald-400 shadow-lg flex items-center gap-2">
          <span>🎉</span>
          <span>Company created successfully!</span>
        </div>
      )}

      {/* Create Form */}
      {showForm && (
        <div className="rounded-3xl border border-[#1e2230] bg-[#12141c] p-6 sm:p-8 shadow-2xl max-w-2xl space-y-6">
          <h2 className="text-lg font-black uppercase tracking-tight text-white">
            Create New Company
          </h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                Company Name
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full rounded-2xl border border-[#1e2230] bg-[#0d0e14] px-4 py-3 text-sm text-white placeholder-slate-500 transition-all focus:border-[#ccff00] focus:outline-none focus:ring-1 focus:ring-[#ccff00]"
                placeholder="e.g. TechCorp Inc"
                disabled={createMutation.isPending}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                Contact Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-2xl border border-[#1e2230] bg-[#0d0e14] px-4 py-3 text-sm text-white placeholder-slate-500 transition-all focus:border-[#ccff00] focus:outline-none focus:ring-1 focus:ring-[#ccff00]"
                placeholder="contact@techcorp.com"
                disabled={createMutation.isPending}
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                Initial Credit Pool
              </label>
              <input
                type="number"
                value={credits}
                onChange={(e) => setCredits(e.target.value)}
                className="w-full rounded-2xl border border-[#1e2230] bg-[#0d0e14] px-4 py-3 text-sm text-white placeholder-slate-500 transition-all focus:border-[#ccff00] focus:outline-none focus:ring-1 focus:ring-[#ccff00]"
                placeholder="0"
                disabled={createMutation.isPending}
                min="0"
              />
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="submit"
                className="rounded-xl bg-[#ccff00] px-5 py-2.5 text-xs font-black text-[#090a0f] shadow-[0_0_15px_rgba(204,255,0,0.2)] hover:bg-[#b3e600] disabled:opacity-40"
                disabled={createMutation.isPending || !name.trim() || !email.trim()}
              >
                {createMutation.isPending ? "Creating..." : "Create Company"}
              </button>
              <button
                type="button"
                className="rounded-xl border border-[#1e2230] bg-[#181b26] px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-[#232738]"
                onClick={() => {
                  setShowForm(false);
                  setError("");
                }}
                disabled={createMutation.isPending}
              >
                Cancel
              </button>
            </div>

            {error && (
              <div className="rounded-2xl border border-rose-500/40 bg-rose-950/40 p-4 text-xs font-semibold text-rose-400">
                ⚠️ {error}
              </div>
            )}
          </form>
        </div>
      )}

      {/* Companies List */}
      <div className="space-y-3">
        {companies && companies.length > 0 ? (
          companies.map((c) => (
            <Link
              key={c.id}
              href={`/admin/companies/${c.id}`}
              className="group flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#1e2230] bg-[#12141c] p-5 shadow-lg transition-all hover:border-[#ccff00]/40 sm:flex-nowrap"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="flex items-center gap-2.5">
                  <h3 className="text-base font-bold text-white group-hover:text-[#ccff00] transition-colors">
                    {c.name}
                  </h3>
                </div>
                <p className="text-xs text-slate-400">✉️ {c.contactEmail}</p>
              </div>

              <div className="flex items-center gap-4 text-right">
                <div>
                  <p className="text-sm font-black text-[#ccff00]">
                    {c.creditPoolBalance} credits
                  </p>
                  <span
                    className={`inline-block mt-0.5 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider border ${
                      c.active
                        ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                        : "bg-rose-950 text-rose-400 border-rose-800"
                    }`}
                  >
                    {c.active ? "Active" : "Inactive"}
                  </span>
                </div>
                <span className="text-slate-500 group-hover:text-[#ccff00] text-lg transition-colors">
                  &rarr;
                </span>
              </div>
            </Link>
          ))
        ) : (
          <div className="flex h-44 flex-col items-center justify-center rounded-2xl border border-[#1e2230] bg-[#12141c] p-6 text-center text-xs text-slate-400">
            No corporate companies registered yet.
          </div>
        )}
      </div>
    </div>
  );
}

