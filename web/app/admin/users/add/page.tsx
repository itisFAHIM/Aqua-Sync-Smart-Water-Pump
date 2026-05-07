"use client";

import Link from "next/link";
import { ArrowLeft, UserPlus, Mail, Lock, Shield, CheckCircle2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/auth/client";

export default function AddUserPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [adminEmail, setAdminEmail] = useState("");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function checkAuth() {
      const { data: { session } } = await supabaseBrowser.auth.getSession();

      if (!session) {
        router.push("/admin/login");
        return;
      }

      setAdminEmail(session.user.email || "Admin");
      setLoading(false);
    }

    checkAuth();
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      // Create user via secure backend endpoint (bypasses RLS & email confirmation)
      const res = await fetch("/api/auth/admin-signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, role }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to provision account");

      setSuccess(true);
      setEmail("");
      setPassword("");
    } catch (err: any) {
      setError(err.message || "An error occurred during onboarding.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-pink-500/30 border-t-pink-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      {/* Top Navbar */}
      <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/admin/users" className="p-2 -ml-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-pink-600 to-rose-600 flex items-center justify-center font-black text-white shadow-lg shadow-pink-600/20">
              O
            </div>
            <span className="font-bold text-white tracking-tight hidden sm:block">Onboard User</span>
          </div>

          <div className="flex items-center gap-6">
            <span className="text-sm font-medium text-slate-400 hidden sm:block">
              {adminEmail}
            </span>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-3xl mx-auto px-6 py-12">
        <header className="mb-8 text-center">
          <div className="w-16 h-16 mx-auto bg-pink-500/10 border border-pink-500/20 rounded-2xl flex items-center justify-center mb-4">
            <UserPlus className="w-8 h-8 text-pink-400" />
          </div>
          <h1 className="text-3xl font-black text-white mb-2 tracking-tight">Onboard New Account</h1>
          <p className="text-slate-400">Manually provision a new user or administrator profile.</p>
        </header>

        <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-pink-500/5 rounded-full blur-3xl -mr-20 -mt-20"></div>

          {success && (
            <div className="mb-8 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-4 flex items-center gap-4 animate-in fade-in slide-in-from-top-4">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6 text-emerald-400" />
              </div>
              <div>
                <h4 className="text-emerald-400 font-bold">Account Created</h4>
                <p className="text-sm text-emerald-400/80">The new profile has been successfully provisioned.</p>
              </div>
              <button
                onClick={() => setSuccess(false)}
                className="ml-auto text-sm text-emerald-400 hover:text-emerald-300 font-semibold"
              >
                Add Another
              </button>
            </div>
          )}

          {error && (
            <div className="mb-8 bg-red-500/10 border border-red-500/20 rounded-2xl p-4">
              <p className="text-sm text-red-400 font-medium">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6 relative z-10">
            {/* Email Field */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-slate-500" />
                </div>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 border border-slate-700 rounded-xl bg-slate-950 text-white placeholder-slate-500 focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 transition-colors"
                  placeholder="name@example.com"
                />
              </div>
            </div>

            {/* Password Field */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Temporary Password</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-slate-500" />
                </div>
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 border border-slate-700 rounded-xl bg-slate-950 text-white placeholder-slate-500 focus:outline-none focus:border-pink-500 focus:ring-1 focus:ring-pink-500 transition-colors"
                  placeholder="Minimum 6 characters"
                />
              </div>
            </div>

            {/* Role Selection */}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Account Role</label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setRole("user")}
                  className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${role === "user"
                      ? "bg-blue-500/10 border-blue-500/50 text-blue-400"
                      : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700"
                    }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${role === "user" ? "bg-blue-500/20" : "bg-slate-900"}`}>
                    <UserPlus className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <p className="font-bold">Standard User</p>
                    <p className="text-xs opacity-70">App & Portal access</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setRole("admin")}
                  className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${role === "admin"
                      ? "bg-pink-500/10 border-pink-500/50 text-pink-400"
                      : "bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700"
                    }`}
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${role === "admin" ? "bg-pink-500/20" : "bg-slate-900"}`}>
                    <Shield className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <p className="font-bold">Administrator</p>
                    <p className="text-xs opacity-70">Full system access</p>
                  </div>
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <div className="pt-4">
              <button
                type="submit"
                disabled={isSubmitting || success}
                className={`w-full py-4 rounded-xl font-bold text-white transition-all shadow-lg flex items-center justify-center gap-2 ${isSubmitting || success
                    ? "bg-slate-800 text-slate-500 cursor-not-allowed"
                    : "bg-gradient-to-r from-pink-600 to-rose-600 hover:from-pink-500 hover:to-rose-500 shadow-pink-600/20"
                  }`}
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Provisioning...
                  </>
                ) : success ? (
                  "Account Provisioned"
                ) : (
                  "Create Account"
                )}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
