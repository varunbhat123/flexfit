"use client";

import { useState } from "react";
import Link from "next/link";
import { trpc } from "@/lib/trpc";
import { formatMoney } from "@/lib/format";
import { PaymentCheckoutModal } from "@/components/payment-checkout-modal";

export default function PlansPage() {
  const utils = trpc.useUtils();
  const { data: user } = trpc.auth.me.useQuery();
  const { data: plans, isLoading } = trpc.plans.list.useQuery({});

  const [selectedPlan, setSelectedPlan] = useState<{
    id: number;
    name: string;
    description?: string | null;
    priceCents: number;
    durationDays: number;
    classCredits: number;
  } | null>(null);

  const [successMessage, setSuccessMessage] = useState(false);

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center rounded-2xl border border-[#1e2230] bg-[#12141c]">
        <div className="flex items-center gap-3 text-sm font-semibold text-slate-400">
          <span className="h-2 w-2 rounded-full bg-[#ccff00] animate-ping" />
          Loading membership plans...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 py-2">
      {/* Header */}
      <div className="space-y-1">
        <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#ccff00]">
          MEMBERSHIP &amp; PRICING
        </span>
        <h1 className="text-3xl font-black uppercase tracking-tight text-white sm:text-4xl">
          Membership Plans
        </h1>
        <p className="text-xs text-slate-400 sm:text-sm max-w-xl">
          Choose the membership plan that best fits your training goals. Enjoy full access to all studios, classes, and digital pass benefits.
        </p>
      </div>

      {/* Success Banner */}
      {successMessage && (
        <div className="rounded-2xl border border-emerald-500/40 bg-emerald-950/40 p-4 text-xs font-semibold text-emerald-400 shadow-lg flex items-center gap-2">
          <span>🎉</span>
          <span>Payment verified &amp; membership activated successfully! Welcome to your upgraded plan.</span>
        </div>
      )}

      {/* Pricing Cards Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {plans?.map((p) => {
          const isUnlimited = p.classCredits >= 999;

          return (
            <div
              key={p.id}
              className={`group relative flex flex-col justify-between rounded-3xl border p-7 shadow-xl transition-all duration-300 ${
                isUnlimited
                  ? "border-[#ccff00]/50 bg-gradient-to-b from-[#161a26] to-[#12141c] shadow-[0_0_30px_rgba(204,255,0,0.12)]"
                  : "border-[#1e2230] bg-[#12141c] hover:border-[#ccff00]/40"
              }`}
            >
              {isUnlimited && (
                <div className="absolute -top-3 left-6 rounded-full bg-[#ccff00] px-3 py-0.5 text-[9px] font-black uppercase tracking-wider text-[#090a0f] shadow-[0_0_10px_rgba(204,255,0,0.4)]">
                  Most Popular
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <h2 className="text-xl font-extrabold text-white group-hover:text-[#ccff00] transition-colors">
                    {p.name}
                  </h2>
                  <p className="mt-1 text-xs text-slate-400 leading-relaxed min-h-[36px]">
                    {p.description}
                  </p>
                </div>

                <div className="pt-2">
                  <span className="text-4xl font-black text-white tracking-tight">
                    {formatMoney(p.priceCents)}
                  </span>
                  <span className="text-xs text-slate-400 font-medium ml-1.5">
                    / {p.durationDays} days
                  </span>
                </div>

                {/* Features List */}
                <div className="space-y-2 pt-4 border-t border-[#1e2230] text-xs text-slate-300">
                  <div className="flex items-center gap-2 font-semibold">
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#ccff00]/20 text-[10px] text-[#ccff00]">
                      ✓
                    </span>
                    <span>
                      {isUnlimited
                        ? "Unlimited class bookings"
                        : `${p.classCredits} class credits`}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#ccff00]/20 text-[10px] text-[#ccff00]">
                      ✓
                    </span>
                    <span>Full access to all 3 studios &amp; classes</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="flex h-4 w-4 items-center justify-center rounded-full bg-[#ccff00]/20 text-[10px] text-[#ccff00]">
                      ✓
                    </span>
                    <span>Digital pass &amp; QR code access</span>
                  </div>
                </div>
              </div>

              {/* Action CTA Button */}
              <div className="pt-6 mt-6 border-t border-[#1e2230]">
                <button
                  className="w-full rounded-2xl bg-[#ccff00] py-3 text-xs font-extrabold text-[#090a0f] shadow-[0_0_15px_rgba(204,255,0,0.25)] transition-all hover:bg-[#b3e600] hover:scale-[1.02] active:scale-100 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
                  disabled={!user}
                  onClick={() => setSelectedPlan(p)}
                >
                  {user ? "Subscribe Now" : "Sign in to subscribe"}
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {!user && (
        <div className="rounded-2xl border border-[#1e2230] bg-[#12141c] p-5 text-center text-xs text-slate-400 space-y-2">
          <p>Sign in to choose a membership plan and start attending classes.</p>
          <Link
            href="/login"
            className="inline-block font-bold text-[#ccff00] hover:underline"
          >
            Go to Sign In Page →
          </Link>
        </div>
      )}

      {/* Interactive Payment Checkout Modal */}
      <PaymentCheckoutModal
        isOpen={!!selectedPlan}
        onClose={() => setSelectedPlan(null)}
        plan={selectedPlan}
        onSuccess={() => {
          setSuccessMessage(true);
          setTimeout(() => setSuccessMessage(false), 5000);
        }}
      />
    </div>
  );
}
