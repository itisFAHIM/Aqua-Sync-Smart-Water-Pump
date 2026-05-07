"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/auth/client";
import { Users, MapPin, Download, FileText, ArrowRight } from "lucide-react";

export default function AdminDashboardPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [adminEmail, setAdminEmail] = useState("");
  const [stats, setStats] = useState({ devices: 0, alerts: 0, users: 0 });

  useEffect(() => {
    async function fetchData() {
      const { data: { session } } = await supabaseBrowser.auth.getSession();
      
      if (!session) {
        router.push("/admin/login");
        return;
      }
      
      setAdminEmail(session.user.email || "Admin");

      // Fetch actual counts from database
      const [devicesRes, alertsRes, usersRes] = await Promise.all([
        supabaseBrowser.from("devices").select("*", { count: "exact", head: true }),
        supabaseBrowser.from("alerts").select("*", { count: "exact", head: true }),
        supabaseBrowser.from("profiles").select("*", { count: "exact", head: true }),
      ]);

      setStats({
        devices: devicesRes.count || 0,
        alerts: alertsRes.count || 0,
        users: usersRes.count || 0,
      });

      setLoading(false);
    }
    
    fetchData();
  }, [router]);

  async function handleLogout() {
    await supabaseBrowser.auth.signOut();
    router.push("/admin/login");
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-red-500/30 border-t-red-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      {/* Top Navbar */}
      <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-600 to-orange-600 flex items-center justify-center font-black text-white shadow-lg shadow-red-600/20">
              A
            </div>
            <span className="font-bold text-white tracking-tight">AquaSync Admin</span>
          </div>
          
          <div className="flex items-center gap-6">
            <span className="text-sm font-medium text-slate-400 hidden sm:block">
              {adminEmail}
            </span>
            <button 
              onClick={handleLogout}
              className="text-xs font-bold uppercase tracking-wider text-slate-400 hover:text-red-400 transition-colors"
            >
              Sign Out
            </button>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        <header className="mb-12">
          <h1 className="text-3xl font-black text-white mb-2">System Overview</h1>
          <p className="text-slate-400">Manage global devices, monitor telemetry, and administer platform users.</p>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {/* Stat Card 1 */}
          <div className="rounded-3xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm p-6 relative overflow-hidden group hover:border-red-500/30 transition-colors">
            <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/5 rounded-full blur-3xl group-hover:bg-red-500/10 transition-colors"></div>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Active Devices</p>
            <p className="text-5xl font-black text-white">{stats.devices.toLocaleString()}</p>
            <div className="mt-4 flex items-center gap-2 text-sm text-green-400 font-medium">
              <span>Live Count</span>
              <span className="text-slate-500">from database</span>
            </div>
          </div>

          {/* Stat Card 2 */}
          <div className="rounded-3xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm p-6 relative overflow-hidden group hover:border-orange-500/30 transition-colors">
            <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-full blur-3xl group-hover:bg-orange-500/10 transition-colors"></div>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">System Alerts</p>
            <p className="text-5xl font-black text-white">{stats.alerts.toLocaleString()}</p>
            <div className="mt-4 flex items-center gap-2 text-sm text-orange-400 font-medium">
              <span>Live Count</span>
              <span className="text-slate-500">from database</span>
            </div>
          </div>

          {/* Stat Card 3 */}
          <div className="rounded-3xl border border-slate-800 bg-slate-900/50 backdrop-blur-sm p-6 relative overflow-hidden group hover:border-blue-500/30 transition-colors">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-3xl group-hover:bg-blue-500/10 transition-colors"></div>
            <p className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-2">Total Users</p>
            <p className="text-5xl font-black text-white">{stats.users.toLocaleString()}</p>
            <div className="mt-4 flex items-center gap-2 text-sm text-blue-400 font-medium">
              <span>Live Count</span>
              <span className="text-slate-500">from database</span>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Quick Actions</h2>
          <span className="text-sm text-slate-500 hidden sm:block">Fast access to admin tools</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Action 1 */}
          <Link href="/admin/users" className="group relative flex flex-col p-6 rounded-3xl bg-slate-900/40 border border-slate-800 hover:border-indigo-500/50 hover:bg-slate-800/80 transition-all duration-300 overflow-hidden hover:-translate-y-1 hover:shadow-2xl hover:shadow-indigo-500/20">
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full blur-3xl group-hover:bg-indigo-500/20 transition-colors duration-500 -mr-10 -mt-10"></div>
            <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
              <Users className="w-6 h-6 text-indigo-400" />
            </div>
            <h3 className="text-lg font-bold text-white mb-1">Manage Users</h3>
            <p className="text-sm text-slate-400 mb-6 flex-grow">Review roles, permissions, and profiles.</p>
            <div className="flex items-center text-sm font-semibold text-indigo-400">
              <span>View portal</span>
              <ArrowRight className="w-4 h-4 ml-1 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
            </div>
          </Link>

          {/* Action 2 */}
          <Link href="#" className="group relative flex flex-col p-6 rounded-3xl bg-slate-900/40 border border-slate-800 hover:border-emerald-500/50 hover:bg-slate-800/80 transition-all duration-300 overflow-hidden hover:-translate-y-1 hover:shadow-2xl hover:shadow-emerald-500/20">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl group-hover:bg-emerald-500/20 transition-colors duration-500 -mr-10 -mt-10"></div>
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
              <MapPin className="w-6 h-6 text-emerald-400" />
            </div>
            <h3 className="text-lg font-bold text-white mb-1">Device Map</h3>
            <p className="text-sm text-slate-400 mb-6 flex-grow">Geographic overview of active pumps.</p>
            <div className="flex items-center text-sm font-semibold text-emerald-400">
              <span>Open map</span>
              <ArrowRight className="w-4 h-4 ml-1 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
            </div>
          </Link>

          {/* Action 3 */}
          <Link href="#" className="group relative flex flex-col p-6 rounded-3xl bg-slate-900/40 border border-slate-800 hover:border-amber-500/50 hover:bg-slate-800/80 transition-all duration-300 overflow-hidden hover:-translate-y-1 hover:shadow-2xl hover:shadow-amber-500/20">
            <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl group-hover:bg-amber-500/20 transition-colors duration-500 -mr-10 -mt-10"></div>
            <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
              <Download className="w-6 h-6 text-amber-400" />
            </div>
            <h3 className="text-lg font-bold text-white mb-1">Firmware Updates</h3>
            <p className="text-sm text-slate-400 mb-6 flex-grow">Deploy OTA updates to fleets.</p>
            <div className="flex items-center text-sm font-semibold text-amber-400">
              <span>Manage OTA</span>
              <ArrowRight className="w-4 h-4 ml-1 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
            </div>
          </Link>

          {/* Action 4 */}
          <Link href="#" className="group relative flex flex-col p-6 rounded-3xl bg-slate-900/40 border border-slate-800 hover:border-rose-500/50 hover:bg-slate-800/80 transition-all duration-300 overflow-hidden hover:-translate-y-1 hover:shadow-2xl hover:shadow-rose-500/20">
            <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 rounded-full blur-3xl group-hover:bg-rose-500/20 transition-colors duration-500 -mr-10 -mt-10"></div>
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
              <FileText className="w-6 h-6 text-rose-400" />
            </div>
            <h3 className="text-lg font-bold text-white mb-1">System Logs</h3>
            <p className="text-sm text-slate-400 mb-6 flex-grow">Review errors and operational logs.</p>
            <div className="flex items-center text-sm font-semibold text-rose-400">
              <span>View logs</span>
              <ArrowRight className="w-4 h-4 ml-1 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all duration-300" />
            </div>
          </Link>
        </div>
      </main>
    </div>
  );
}
