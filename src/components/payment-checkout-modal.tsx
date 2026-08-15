"use client";

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { formatMoney } from "@/lib/format";

interface PaymentCheckoutModalProps {
  isOpen: boolean;
  onClose: () => void;
  plan: {
    id: number;
    name: string;
    description?: string | null;
    priceCents: number;
    durationDays: number;
    classCredits: number;
  } | null;
  onSuccess: () => void;
}

export function PaymentCheckoutModal({
  isOpen,
  onClose,
  plan,
  onSuccess,
}: PaymentCheckoutModalProps) {
  const [paymentMethod, setPaymentMethod] = useState<"upi" | "card" | "transfer" | "cash">("upi");

  // Form States
  const [upiId, setUpiId] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");

  // Net Banking States
  const [selectedBank, setSelectedBank] = useState("HDFC Bank");
  const [accountNumber, setAccountNumber] = useState("");
  const [ifscCode, setIfscCode] = useState("");
  const [accountName, setAccountName] = useState("");

  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const utils = trpc.useUtils();
  const subscribe = trpc.plans.subscribe.useMutation({
    onSuccess: async () => {
      await utils.members.profile.invalidate();
      await utils.payments.mine.invalidate();
      await utils.auth.me.invalidate();
      setIsProcessing(false);
      onSuccess();
      onClose();
    },
    onError: (err) => {
      setIsProcessing(false);
      setErrorMsg(err.message || "Payment processing failed. Please try again.");
    },
  });

  if (!isOpen || !plan) return null;

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    // 1. UPI Validation
    if (paymentMethod === "upi") {
      if (!upiId.trim()) {
        setErrorMsg("⚠️ Please enter your UPI ID to proceed with payment.");
        return;
      }
      if (!upiId.includes("@")) {
        setErrorMsg("⚠️ Please enter a valid UPI ID format (e.g. name@upi or 9845011111@paytm).");
        return;
      }
    }

    // 2. Card Validation
    if (paymentMethod === "card") {
      const cleanCard = cardNumber.replace(/\s+/g, "");
      if (!cleanCard || cleanCard.length < 15) {
        setErrorMsg("⚠️ Please enter a valid 16-digit Card Number.");
        return;
      }
      if (!cardExpiry.includes("/")) {
        setErrorMsg("⚠️ Please enter Card Expiry Date in MM/YY format.");
        return;
      }
      if (!cardCvv || cardCvv.length < 3) {
        setErrorMsg("⚠️ Please enter a valid 3 or 4 digit CVV security code.");
        return;
      }
    }

    // 3. Net Banking Validation
    if (paymentMethod === "transfer") {
      if (!accountName.trim()) {
        setErrorMsg("⚠️ Please enter the Account Holder Name.");
        return;
      }
      if (!accountNumber.trim() || accountNumber.length < 8) {
        setErrorMsg("⚠️ Please enter a valid Bank Account Number (minimum 8 digits).");
        return;
      }
      if (!ifscCode.trim() || ifscCode.length < 11) {
        setErrorMsg("⚠️ Please enter a valid 11-character Bank IFSC Code (e.g. HDFC0001234).");
        return;
      }
    }

    setIsProcessing(true);

    // Simulate payment gateway processing delay
    setTimeout(() => {
      subscribe.mutate({
        planId: plan.id,
        method: paymentMethod,
      });
    }, 1200);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg overflow-hidden rounded-3xl border border-[#1e2230] bg-[#0d0e14] p-6 sm:p-8 shadow-2xl space-y-6">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute right-5 top-5 flex h-8 w-8 items-center justify-center rounded-xl bg-[#181b26] text-slate-400 hover:text-white border border-[#1e2230]"
          disabled={isProcessing}
        >
          ✕
        </button>

        {/* Modal Header & Plan Summary */}
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#ccff00]/10 px-3 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#ccff00] border border-[#ccff00]/30">
            <span>🔒 SECURE CHECKOUT</span>
          </div>

          <h2 className="text-2xl font-black uppercase tracking-tight text-white">
            Complete Subscription Payment
          </h2>

          <div className="rounded-2xl border border-[#1e2230] bg-[#12141c] p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-bold text-[#ccff00] uppercase tracking-wider">
                Selected Plan
              </p>
              <h3 className="text-base font-extrabold text-white mt-0.5">{plan.name}</h3>
              <p className="text-[11px] text-slate-400">
                {plan.classCredits >= 999 ? "Unlimited access" : `${plan.classCredits} class credits`} &bull; Valid {plan.durationDays} days
              </p>
            </div>
            <div className="text-right">
              <span className="text-2xl font-black text-white">
                {formatMoney(plan.priceCents)}
              </span>
            </div>
          </div>
        </div>

        {/* Payment Method Selector Tabs */}
        <div className="space-y-4">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-300">
            Select Payment Method
          </label>

          <div className="grid grid-cols-4 gap-2">
            <button
              type="button"
              onClick={() => {
                setPaymentMethod("upi");
                setErrorMsg("");
              }}
              className={`flex flex-col items-center justify-center rounded-2xl border p-3 text-xs font-bold transition-all ${
                paymentMethod === "upi"
                  ? "border-[#ccff00] bg-[#ccff00]/10 text-[#ccff00] shadow-[0_0_12px_rgba(204,255,0,0.15)]"
                  : "border-[#1e2230] bg-[#12141c] text-slate-400 hover:text-white hover:bg-[#181b26]"
              }`}
            >
              <span className="text-lg mb-1">📱</span>
              <span>UPI / QR</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPaymentMethod("card");
                setErrorMsg("");
              }}
              className={`flex flex-col items-center justify-center rounded-2xl border p-3 text-xs font-bold transition-all ${
                paymentMethod === "card"
                  ? "border-[#ccff00] bg-[#ccff00]/10 text-[#ccff00] shadow-[0_0_12px_rgba(204,255,0,0.15)]"
                  : "border-[#1e2230] bg-[#12141c] text-slate-400 hover:text-white hover:bg-[#181b26]"
              }`}
            >
              <span className="text-lg mb-1">💳</span>
              <span>Card</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPaymentMethod("transfer");
                setErrorMsg("");
              }}
              className={`flex flex-col items-center justify-center rounded-2xl border p-3 text-xs font-bold transition-all ${
                paymentMethod === "transfer"
                  ? "border-[#ccff00] bg-[#ccff00]/10 text-[#ccff00] shadow-[0_0_12px_rgba(204,255,0,0.15)]"
                  : "border-[#1e2230] bg-[#12141c] text-slate-400 hover:text-white hover:bg-[#181b26]"
              }`}
            >
              <span className="text-lg mb-1">🏦</span>
              <span>NetBanking</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setPaymentMethod("cash");
                setErrorMsg("");
              }}
              className={`flex flex-col items-center justify-center rounded-2xl border p-3 text-xs font-bold transition-all ${
                paymentMethod === "cash"
                  ? "border-[#ccff00] bg-[#ccff00]/10 text-[#ccff00] shadow-[0_0_12px_rgba(204,255,0,0.15)]"
                  : "border-[#1e2230] bg-[#12141c] text-slate-400 hover:text-white hover:bg-[#181b26]"
              }`}
            >
              <span className="text-lg mb-1">💵</span>
              <span>Counter</span>
            </button>
          </div>

          <form onSubmit={handlePay} className="space-y-4 pt-2">
            {/* 📱 Clean Simple UPI Mode */}
            {paymentMethod === "upi" && (
              <div className="space-y-3.5 rounded-2xl border border-[#1e2230] bg-[#12141c] p-4">
                <div className="flex items-center justify-between text-xs text-slate-300">
                  <span className="font-bold flex items-center gap-1.5 text-white">
                    <span>⚡ Instant UPI Express</span>
                  </span>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold text-slate-300">
                    UPI ID / VPA Address <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => {
                      setUpiId(e.target.value);
                      if (errorMsg) setErrorMsg("");
                    }}
                    placeholder="e.g. member@okicici or 9845011111@paytm"
                    className="w-full rounded-xl border border-[#1e2230] bg-[#090a0f] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-[#ccff00] focus:outline-none"
                  />
                </div>

                {/* Quick Fill App Options */}
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-medium">Quick Fill Sample Apps:</span>
                  <div className="flex items-center gap-2 pt-0.5">
                    <button
                      type="button"
                      onClick={() => setUpiId("member@okicici")}
                      className="rounded-lg border border-[#1e2230] bg-[#181b26] px-2.5 py-1 text-[11px] font-bold text-slate-300 hover:border-[#ccff00] hover:text-[#ccff00]"
                    >
                      GPay
                    </button>
                    <button
                      type="button"
                      onClick={() => setUpiId("member@ybl")}
                      className="rounded-lg border border-[#1e2230] bg-[#181b26] px-2.5 py-1 text-[11px] font-bold text-slate-300 hover:border-[#ccff00] hover:text-[#ccff00]"
                    >
                      PhonePe
                    </button>
                    <button
                      type="button"
                      onClick={() => setUpiId("member@paytm")}
                      className="rounded-lg border border-[#1e2230] bg-[#181b26] px-2.5 py-1 text-[11px] font-bold text-slate-300 hover:border-[#ccff00] hover:text-[#ccff00]"
                    >
                      Paytm
                    </button>
                    <button
                      type="button"
                      onClick={() => setUpiId("member@upi")}
                      className="rounded-lg border border-[#1e2230] bg-[#181b26] px-2.5 py-1 text-[11px] font-bold text-slate-300 hover:border-[#ccff00] hover:text-[#ccff00]"
                    >
                      BHIM
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* 💳 Card Mode */}
            {paymentMethod === "card" && (
              <div className="space-y-3 rounded-2xl border border-[#1e2230] bg-[#12141c] p-4">
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold text-slate-400">
                    Card Number <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={cardNumber}
                    onChange={(e) => {
                      setCardNumber(e.target.value);
                      if (errorMsg) setErrorMsg("");
                    }}
                    placeholder="4532 •••• •••• 8921"
                    maxLength={19}
                    className="w-full rounded-xl border border-[#1e2230] bg-[#090a0f] px-3.5 py-2.5 text-xs font-mono text-white placeholder-slate-500 focus:border-[#ccff00] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-semibold text-slate-400">
                      Expiry Date <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={(e) => {
                        setCardExpiry(e.target.value);
                        if (errorMsg) setErrorMsg("");
                      }}
                      placeholder="MM / YY"
                      maxLength={5}
                      className="w-full rounded-xl border border-[#1e2230] bg-[#090a0f] px-3.5 py-2.5 text-xs font-mono text-white placeholder-slate-500 focus:border-[#ccff00] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-semibold text-slate-400">
                      CVV Code <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="password"
                      value={cardCvv}
                      onChange={(e) => {
                        setCardCvv(e.target.value);
                        if (errorMsg) setErrorMsg("");
                      }}
                      placeholder="•••"
                      maxLength={4}
                      className="w-full rounded-xl border border-[#1e2230] bg-[#090a0f] px-3.5 py-2.5 text-xs font-mono text-white placeholder-slate-500 focus:border-[#ccff00] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 🏦 Net Banking Mode */}
            {paymentMethod === "transfer" && (
              <div className="space-y-3 rounded-2xl border border-[#1e2230] bg-[#12141c] p-4">
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold text-slate-400">
                    Select Bank <span className="text-rose-400">*</span>
                  </label>
                  <select
                    value={selectedBank}
                    onChange={(e) => setSelectedBank(e.target.value)}
                    className="w-full rounded-xl border border-[#1e2230] bg-[#090a0f] px-3.5 py-2.5 text-xs text-white focus:border-[#ccff00] focus:outline-none"
                  >
                    <option value="HDFC Bank">HDFC Bank</option>
                    <option value="ICICI Bank">ICICI Bank</option>
                    <option value="State Bank of India">State Bank of India (SBI)</option>
                    <option value="Axis Bank">Axis Bank</option>
                    <option value="Kotak Mahindra Bank">Kotak Mahindra Bank</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold text-slate-400">
                    Account Holder Name <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    value={accountName}
                    onChange={(e) => {
                      setAccountName(e.target.value);
                      if (errorMsg) setErrorMsg("");
                    }}
                    placeholder="e.g. Rohith Raman"
                    className="w-full rounded-xl border border-[#1e2230] bg-[#090a0f] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-[#ccff00] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-semibold text-slate-400">
                      Account Number <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={accountNumber}
                      onChange={(e) => {
                        setAccountNumber(e.target.value);
                        if (errorMsg) setErrorMsg("");
                      }}
                      placeholder="e.g. 50100293810234"
                      maxLength={18}
                      className="w-full rounded-xl border border-[#1e2230] bg-[#090a0f] px-3.5 py-2.5 text-xs font-mono text-white placeholder-slate-500 focus:border-[#ccff00] focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-semibold text-slate-400">
                      IFSC Code <span className="text-rose-400">*</span>
                    </label>
                    <input
                      type="text"
                      value={ifscCode}
                      onChange={(e) => {
                        setIfscCode(e.target.value.toUpperCase());
                        if (errorMsg) setErrorMsg("");
                      }}
                      placeholder="e.g. HDFC0001234"
                      maxLength={11}
                      className="w-full rounded-xl border border-[#1e2230] bg-[#090a0f] px-3.5 py-2.5 text-xs font-mono uppercase text-white placeholder-slate-500 focus:border-[#ccff00] focus:outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* 💵 Counter Mode */}
            {paymentMethod === "cash" && (
              <div className="rounded-2xl border border-[#1e2230] bg-[#12141c] p-4 text-xs text-slate-300 space-y-1">
                <p className="font-bold text-white">💵 Studio Front Desk Settlement</p>
                <p className="text-[11px] text-slate-400">
                  Your membership will be activated instantly and billed for cash or POS payment at the front desk counter.
                </p>
              </div>
            )}

            {/* Error Banner */}
            {errorMsg && (
              <div className="rounded-2xl border border-rose-500/50 bg-rose-950/60 p-3.5 text-xs font-bold text-rose-300 shadow-lg flex items-center gap-2 animate-in fade-in">
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Pay Button */}
            <button
              type="submit"
              disabled={isProcessing}
              className="w-full rounded-2xl bg-[#ccff00] py-3.5 text-xs font-black uppercase tracking-wider text-[#090a0f] shadow-[0_0_20px_rgba(204,255,0,0.3)] transition-all hover:bg-[#b3e600] active:scale-98 disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isProcessing ? (
                <>
                  <span className="h-3 w-3 rounded-full border-2 border-[#090a0f] border-t-transparent animate-spin" />
                  <span>Processing {paymentMethod.toUpperCase()} Payment...</span>
                </>
              ) : (
                <span>Pay {formatMoney(plan.priceCents)} &amp; Activate Plan</span>
              )}
            </button>

            <div className="flex items-center justify-center gap-1.5 text-[10px] text-slate-500 font-medium pt-1">
              <span>🛡️ 256-bit SSL Bank-Grade Encryption</span>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
