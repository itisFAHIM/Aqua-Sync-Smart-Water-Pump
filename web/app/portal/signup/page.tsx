"use client";
import Link from "next/link";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/auth/client";
export default function PortalSignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  async function handleSignup() {
    try {
      setLoading(true);
      setErrorMessage("");
      setSuccessMessage("");
      const normalizedEmail = email.trim().toLowerCase();
      if (!normalizedEmail || !password.trim()) {
        setErrorMessage("Email and password are required.");
        return;
      }
      const { data, error } = await supabaseBrowser.auth.signUp({
        email: normalizedEmail,
        password,
      });
      if (error) {
        setErrorMessage(error.message);
        return;
      }
      
      const userId = data?.user?.id;
      
      // Log the signup to our audit_logs table via the backend
      try {
        await fetch("/api/auth/log-signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: normalizedEmail, userId }),
        });
      } catch (logError) {
        console.error("Failed to log signup:", logError);
      }

      setSuccessMessage("Account created successfully. You can sign in now.");
      setEmail("");
      setPassword("");
    } catch (error) {
      console.error("Signup failed:", error);
      setErrorMessage("Something went wrong during signup.");
    } finally {
      setLoading(false);
    }
  }
  return (
    <main className="min-h-screen bg-[#f6f8fc] px-6 py-20 text-slate-900">
      <div className="mx-auto w-full max-w-md rounded-[2.5rem] border border-slate-200 bg-white p-10 shadow-xl">
        <Link
          href="/"
          className="text-sm font-bold text-slate-400 transition hover:text-blue-600"
        >
          ← Back to Marketing
        </Link>
        <div className="mb-10 mt-8">
          <p className="mb-3 text-xs font-black uppercase tracking-widest text-blue-600">
            Owner Registration
          </p>
          <h1 className="mb-4 text-4xl font-black tracking-tight text-slate-900">
            Create Owner / User Account
          </h1>
          <p className="text-sm leading-relaxed text-slate-500">
            Create your AquaSync owner account to manage devices, activation,
            and monitoring.
          </p>
        </div>
        <div className="space-y-4">
          <div className="space-y-1">
            <p className="px-2 text-[10px] font-black uppercase text-slate-400">
              Email Address
            </p>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-900 outline-none transition-all focus:border-blue-500 focus:bg-white"
              placeholder="name@example.com"
              type="email"
            />
          </div>
          <div className="space-y-1">
            <p className="px-2 text-[10px] font-black uppercase text-slate-400">
              Password
            </p>
            <input
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-slate-900 outline-none transition-all focus:border-blue-500 focus:bg-white"
              placeholder="Create secure password"
              type="password"
            />
          </div>
          <button
            onClick={handleSignup}
            disabled={loading || !email.trim() || !password.trim()}
            className="w-full rounded-2xl bg-blue-600 px-5 py-4 font-black text-white transition hover:bg-blue-700 disabled:opacity-50 shadow-lg shadow-blue-200"
          >
            {loading ? "Registering..." : "Create Owner Account"}
          </button>
        </div>
        {successMessage ? (
          <div className="mt-6 rounded-2xl bg-green-50 p-4 border border-green-100 text-green-700 text-sm font-bold">
            {successMessage}
          </div>
        ) : null}
        {errorMessage ? (
          <div className="mt-6 rounded-2xl bg-red-50 p-4 border border-red-100 text-red-700 text-sm font-bold">
            {errorMessage}
          </div>
        ) : null}
        <div className="mt-8 text-center border-t border-slate-100 pt-8">
          <Link
            href="/portal/login"
            className="text-sm font-bold text-slate-400 hover:text-blue-600 transition block"
          >
            Already have an account?{" "}
            <span className="text-blue-600">Sign in</span>
          </Link>

          <Link
            href="/admin/signup"
            className="block mt-6 text-xs font-semibold text-slate-300 transition hover:text-blue-500"
          >
            Are you an Administrator? <span className="underline">Register here</span>
          </Link>
        </div>
      </div>
    </main>
  );
}