"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { trpc } from "@/lib/trpc";
import Link from "next/link";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode = searchParams.get("mode") === "register" ? "register" : "login";

  const [mode, setMode] = useState<"login" | "register">(initialMode);
  const utils = trpc.useUtils();

  // Form states
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const login = trpc.auth.login.useMutation({
    onSuccess: async () => {
      await utils.invalidate();
      router.push("/dashboard");
    },
  });

  const register = trpc.auth.register.useMutation({
    onSuccess: async () => {
      await utils.invalidate();
      router.push("/dashboard");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "login") {
      login.mutate({ email, password });
    } else {
      register.mutate({ email, password, name, phone: phone || undefined });
    }
  };

  const fillDemoAccount = (demoEmail: string, demoPass: string) => {
    setMode("login");
    setEmail(demoEmail);
    setPassword(demoPass);
  };

  return (
    <div className="mx-auto max-w-md space-y-6 py-6 sm:py-10">
      {/* Header Badge & Title */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#ccff00]/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#ccff00] border border-[#ccff00]/30 shadow-[0_0_12px_rgba(204,255,0,0.15)]">
          <span>⚡ FlexFit Portal</span>
        </div>
        <h1 className="text-3xl font-black uppercase tracking-tight text-white sm:text-4xl">
          {mode === "login" ? "Welcome Back" : "Create Account"}
        </h1>
        <p className="text-xs text-slate-400">
          {mode === "login"
            ? "Sign in to manage your bookings and membership"
            : "Register as a member to start booking classes today"}
        </p>
      </div>

      {/* Mode Switcher Tabs */}
      <div className="grid grid-cols-2 gap-1 rounded-2xl bg-[#12141c] p-1.5 border border-[#1e2230]">
        <button
          type="button"
          onClick={() => setMode("login")}
          className={`rounded-xl py-2.5 text-xs font-extrabold transition-all ${
            mode === "login"
              ? "bg-[#ccff00] text-[#090a0f] shadow-[0_0_15px_rgba(204,255,0,0.25)]"
              : "text-slate-400 hover:text-white"
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => setMode("register")}
          className={`rounded-xl py-2.5 text-xs font-extrabold transition-all ${
            mode === "register"
              ? "bg-[#ccff00] text-[#090a0f] shadow-[0_0_15px_rgba(204,255,0,0.25)]"
              : "text-slate-400 hover:text-white"
          }`}
        >
          Create Account
        </button>
      </div>

      {/* Form Container */}
      <div className="rounded-3xl border border-[#1e2230] bg-[#12141c] p-6 shadow-2xl space-y-5">
        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === "register" && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">Full Name *</label>
              <input
                className="w-full rounded-xl border border-[#1e2230] bg-[#090a0f] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-[#ccff00] focus:outline-none"
                type="text"
                placeholder="e.g. Alex Rivera"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">Email Address *</label>
            <input
              className="w-full rounded-xl border border-[#1e2230] bg-[#090a0f] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-[#ccff00] focus:outline-none"
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          {mode === "register" && (
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300">Phone Number (Optional)</label>
              <input
                className="w-full rounded-xl border border-[#1e2230] bg-[#090a0f] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-[#ccff00] focus:outline-none"
                type="tel"
                placeholder="+1 (555) 000-0000"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300">Password *</label>
            <input
              className="w-full rounded-xl border border-[#1e2230] bg-[#090a0f] px-3.5 py-2.5 text-xs text-white placeholder-slate-500 focus:border-[#ccff00] focus:outline-none"
              type="password"
              placeholder={mode === "register" ? "At least 6 characters" : "••••••••"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={mode === "register" ? 6 : 1}
            />
          </div>

          {/* Error display */}
          {login.error && mode === "login" && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-3 text-xs font-semibold text-rose-400">
              ⚠️ {login.error.message}
            </div>
          )}

          {register.error && mode === "register" && (
            <div className="rounded-xl border border-rose-500/40 bg-rose-950/40 p-3 text-xs font-semibold text-rose-400">
              ⚠️ {register.error.message}
            </div>
          )}

          <button
            className="w-full rounded-xl bg-[#ccff00] py-3 text-xs font-black text-[#090a0f] shadow-[0_0_20px_rgba(204,255,0,0.25)] transition-all hover:bg-[#b3e600] disabled:opacity-50"
            type="submit"
            disabled={login.isPending || register.isPending}
          >
            {login.isPending || register.isPending
              ? mode === "login"
                ? "Signing in..."
                : "Creating Account..."
              : mode === "login"
              ? "Sign In ↗"
              : "Register Account ↗"}
          </button>
        </form>

        {/* Toggle Mode Footer */}
        <div className="text-center pt-2 border-t border-[#1e2230]/60">
          <p className="text-xs text-slate-400">
            {mode === "login" ? "Don't have an account?" : "Already registered?"}{" "}
            <button
              onClick={() => setMode(mode === "login" ? "register" : "login")}
              className="font-bold text-[#ccff00] hover:underline"
            >
              {mode === "login" ? "Register now" : "Sign in here"}
            </button>
          </p>
        </div>
      </div>

      {/* Demo Accounts Quick Autofill Box */}
      <div className="rounded-2xl border border-[#1e2230] bg-[#12141c] p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-300">⚡ Quick Demo Accounts</span>
          <span className="text-[10px] text-slate-500">Click to autofill</span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={() => fillDemoAccount("rahul.k@example.com", "member123")}
            className="rounded-xl border border-[#1e2230] bg-[#181b26] p-2 text-center text-[11px] font-semibold text-slate-300 hover:border-[#ccff00] hover:text-[#ccff00] transition-colors"
          >
            <p className="font-bold text-white">Member</p>
            <p className="text-[9px] text-slate-500">rahul.k</p>
          </button>

          <button
            onClick={() => fillDemoAccount("arjun@flexfit.test", "trainer123")}
            className="rounded-xl border border-[#1e2230] bg-[#181b26] p-2 text-center text-[11px] font-semibold text-slate-300 hover:border-[#ccff00] hover:text-[#ccff00] transition-colors"
          >
            <p className="font-bold text-white">Trainer</p>
            <p className="text-[9px] text-slate-500">arjun</p>
          </button>

          <button
            onClick={() => fillDemoAccount("admin@flexfit.test", "admin123")}
            className="rounded-xl border border-[#1e2230] bg-[#181b26] p-2 text-center text-[11px] font-semibold text-slate-300 hover:border-[#ccff00] hover:text-[#ccff00] transition-colors"
          >
            <p className="font-bold text-white">Admin</p>
            <p className="text-[9px] text-slate-500">admin</p>
          </button>
        </div>
      </div>
    </div>
  );
}
