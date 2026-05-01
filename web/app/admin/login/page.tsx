"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabaseBrowser } from "@/lib/auth/client";

export default function AdminLoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const safeNext = useMemo(() => {
    const next = searchParams.get("next") || "/admin/dashboard";
    return next.startsWith("/") ? next : "/admin/dashboard";
  }, [searchParams]);

  useEffect(() => {
    const emailFromQuery = searchParams.get("email") || "";
    if (emailFromQuery) {
      setEmail(emailFromQuery);
    }
  }, [searchParams]);

  const handleLogin = async () => {
    try {
      setLoading(true);
      setErrorMessage("");
      setSuccessMessage("");

      const normalizedEmail = email.trim().toLowerCase();

      if (!normalizedEmail || !password.trim()) {
        setErrorMessage("Email and password are required.");
        return;
      }

      const { error } = await supabaseBrowser.auth.signInWithPassword({
        email: normalizedEmail,
        password,
      });

      if (error) {
        setErrorMessage(error.message);
        return;
      }

      setSuccessMessage("Admin login successful. Redirecting...");

      setTimeout(() => {
        router.push(safeNext);
        router.refresh();
      }, 700);
    } catch (error) {
      console.error("Admin login failed:", error);
      setErrorMessage("Authentication failed. Please check your network.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = async (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !loading) {
      await handleLogin();
    }
  };

  return (
    <main className="min-h-screen bg-slate-950 px-6 py-20 text-slate-100 flex items-center justify-center relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full bg-red-600/20 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full bg-orange-600/10 blur-[100px] pointer-events-none" />

      <div className="relative z-10 w-full max-w-md rounded-[2.5rem] border border-slate-800 bg-slate-900/80 backdrop-blur-xl p-10 shadow-2xl shadow-red-900/20">
        <Link
          href="/"
          className="text-sm font-bold text-slate-500 transition hover:text-red-400"
        >
          ← Back to Marketing
        </Link>

        <div className="mb-10 mt-8">
          <p className="mb-3 text-xs font-black uppercase tracking-widest text-red-500">
            System Administration
          </p>
          <h1 className="mb-4 text-4xl font-black tracking-tight text-white">
            Admin Portal
          </h1>
          <p className="text-sm leading-relaxed text-slate-400">
            Secure access for authorized administrators to manage users, monitor
            global devices, and configure platform settings.
          </p>

          {searchParams.get("email") ? (
            <div className="mt-5 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm font-semibold text-red-400">
              Admin account found. Sign in to continue.
            </div>
          ) : null}
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <p className="px-2 text-[10px] font-black uppercase text-slate-500">
              Admin Email
            </p>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full rounded-2xl border border-slate-800 bg-slate-950 px-5 py-4 text-white outline-none transition-all focus:border-red-500 focus:bg-slate-900 focus:ring-1 focus:ring-red-500/50"
              placeholder="admin@aquasync.com"
              type="email"
            />
          </div>

          <div className="space-y-1">
            <p className="px-2 text-[10px] font-black uppercase text-slate-500">
              Master Password
            </p>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full rounded-2xl border border-slate-800 bg-slate-950 px-5 py-4 text-white outline-none transition-all focus:border-red-500 focus:bg-slate-900 focus:ring-1 focus:ring-red-500/50"
              placeholder="••••••••"
              type="password"
            />
          </div>

          <button
            onClick={handleLogin}
            disabled={loading || !email.trim() || !password.trim()}
            className="w-full rounded-2xl bg-gradient-to-r from-red-600 to-orange-600 px-5 py-4 font-black text-white shadow-lg shadow-red-600/30 transition hover:from-red-500 hover:to-orange-500 disabled:opacity-50"
          >
            {loading ? "Authenticating..." : "Sign In to Admin Portal"}
          </button>
        </div>

        {successMessage ? (
          <div className="mt-6 rounded-2xl border border-green-500/30 bg-green-500/10 p-4 text-sm font-bold text-green-400">
            {successMessage}
          </div>
        ) : null}

        {errorMessage ? (
          <div className="mt-6 rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm font-bold text-red-400">
            {errorMessage}
          </div>
        ) : null}

        <div className="mt-10 space-y-3 border-t border-slate-800 pt-8 text-center">
          <Link
            href="/admin/signup"
            className="block text-sm font-bold text-slate-500 transition hover:text-red-400"
          >
            Need an admin account?{" "}
            <span className="text-red-500">Register here</span>
          </Link>

          <Link
            href="/portal/login"
            className="block mt-6 text-xs font-semibold text-slate-500 transition hover:text-slate-300"
          >
            Not an administrator? <span className="underline">Go to User Portal</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
