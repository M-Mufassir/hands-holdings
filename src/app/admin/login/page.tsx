"use client";

import React, { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Lock, User, AlertCircle, Loader2, Shield } from "lucide-react";
import { HandsHoldingLogo } from "@/components/brand/HandsHoldingLogo";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/admin";

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setError(data.error || "Invalid credentials.");
        setLoading(false);
        return;
      }
      router.replace(nextPath.startsWith("/admin") ? nextPath : "/admin");
      router.refresh();
    } catch {
      setError("Connection error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="bg-techno-dark min-h-screen flex items-center justify-center px-4 py-12 text-white">
      <div className="w-full max-w-md space-y-6">
        <div className="flex flex-col items-center text-center">
          <HandsHoldingLogo variant="dark" />
          <div className="mt-5 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-slate-300">
            <Shield className="h-3.5 w-3.5 text-[#d4181f]" />
            <span>Authorized Personnel Only</span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-700/80 bg-[#111723]/95 p-6 sm:p-8 shadow-2xl backdrop-blur-md">
          <div className="mb-6">
            <h1 className="font-display text-xl font-extrabold text-white">
              Admin Portal Sign In
            </h1>
            <p className="mt-1 text-xs text-slate-400">
              Enter your administrator credentials to manage store operations.
            </p>
          </div>

          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-xl border border-red-500/40 bg-red-950/50 px-3.5 py-2.5 text-xs font-medium text-red-200">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4" autoComplete="off">
            <div>
              <label
                htmlFor="admin-username"
                className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5"
              >
                Username
              </label>
              <div className="relative">
                <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="admin-username"
                  type="text"
                  required
                  autoFocus
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter username"
                  className="w-full rounded-xl border border-slate-700 bg-[#0a0e16] py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-[#d4181f] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-bold uppercase tracking-wider text-slate-300 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full rounded-xl border border-slate-700 bg-[#0a0e16] py-3 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-[#d4181f] focus:outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#d4181f] hover:bg-[#b51218] disabled:opacity-60 py-3.5 text-sm font-bold text-white shadow-lg shadow-red-950/40 transition cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Verifying...</span>
                </>
              ) : (
                <span>Sign In</span>
              )}
            </button>
          </form>
        </div>

        <p className="text-center text-[11px] text-slate-500">
          Hands Holding (Pvt) Ltd • Restricted Management Console
        </p>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#090d14] flex items-center justify-center text-slate-400 text-xs">
          Loading...
        </div>
      }
    >
      <AdminLoginForm />
    </Suspense>
  );
}
