"use client";

import Link from "next/link";
import { ArrowLeft, Users, Shield, Activity, Clock, UserPlus, Search } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/auth/client";

export default function ManageUsersPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [adminEmail, setAdminEmail] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/admin/users/list?search=${encodeURIComponent(searchQuery)}`);
    } else {
      router.push(`/admin/users/list`);
    }
  };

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

  async function handleLogout() {
    await supabaseBrowser.auth.signOut();
    router.push("/admin/login");
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      {/* Top Navbar */}
      <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/admin/dashboard" className="p-2 -ml-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-600 to-purple-600 flex items-center justify-center font-black text-white shadow-lg shadow-indigo-600/20">
              U
            </div>
            <span className="font-bold text-white tracking-tight hidden sm:block">User Management</span>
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
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 text-sm font-semibold mb-6">
            <Users className="w-4 h-4" />
            <span>Admin Control Center</span>
          </div>
          <h1 className="text-4xl font-black text-white mb-4 tracking-tight">Manage Users</h1>
          <p className="text-slate-400 max-w-2xl text-lg leading-relaxed">
            Oversee all user accounts, assign roles, review activity logs, and configure access control across the AquaSync platform.
          </p>
        </header>

        {/* Quick Search Bar */}
        <form onSubmit={handleSearch} className="relative mb-12 group">
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 to-purple-500/20 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
          <div className="relative flex items-center bg-slate-900/80 border border-slate-700/50 backdrop-blur-md rounded-2xl p-2 shadow-2xl">
            <div className="pl-4 pr-3 text-slate-400">
              <Search className="w-6 h-6" />
            </div>
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search users by email, name, or device ID..." 
              className="flex-grow bg-transparent border-none text-white placeholder:text-slate-500 focus:outline-none focus:ring-0 text-lg py-3"
            />
            <button type="submit" className="bg-indigo-600 hover:bg-indigo-500 text-white px-6 py-3 rounded-xl font-semibold transition-colors shadow-lg shadow-indigo-600/20">
              Search
            </button>
          </div>
        </form>

        <h2 className="text-2xl font-bold text-white mb-6">Management Modules</h2>
        
        {/* Dynamic Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Card 1: View All Users */}
          <Link href="/admin/users/list" className="group relative flex flex-col p-8 rounded-3xl bg-slate-900/40 border border-slate-800 hover:border-blue-500/50 hover:bg-slate-800/80 transition-all duration-300 overflow-hidden hover:-translate-y-1 hover:shadow-2xl hover:shadow-blue-500/20">
            <div className="absolute top-0 right-0 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl group-hover:bg-blue-500/20 transition-colors duration-500 -mr-10 -mt-10"></div>
            <div className="w-14 h-14 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <Users className="w-7 h-7 text-blue-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">User Directory</h3>
            <p className="text-sm text-slate-400 mb-8 flex-grow">Browse the complete list of registered users. View their linked devices and basic profile information.</p>
            <div className="flex items-center text-sm font-bold text-blue-400 uppercase tracking-wider">
              <span>Explore Directory</span>
            </div>
          </Link>

          {/* Card 2: Roles & Permissions */}
          <Link href="/admin/users/roles" className="group relative flex flex-col p-8 rounded-3xl bg-slate-900/40 border border-slate-800 hover:border-violet-500/50 hover:bg-slate-800/80 transition-all duration-300 overflow-hidden hover:-translate-y-1 hover:shadow-2xl hover:shadow-violet-500/20">
            <div className="absolute top-0 right-0 w-40 h-40 bg-violet-500/10 rounded-full blur-3xl group-hover:bg-violet-500/20 transition-colors duration-500 -mr-10 -mt-10"></div>
            <div className="w-14 h-14 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <Shield className="w-7 h-7 text-violet-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Roles & Permissions</h3>
            <p className="text-sm text-slate-400 mb-8 flex-grow">Manage access levels. Assign Admin or User roles and configure granular system permissions.</p>
            <div className="flex items-center text-sm font-bold text-violet-400 uppercase tracking-wider">
              <span>Configure Access</span>
            </div>
          </Link>

          {/* Card 3: User Activity */}
          <Link href="/admin/users/activity" className="group relative flex flex-col p-8 rounded-3xl bg-slate-900/40 border border-slate-800 hover:border-emerald-500/50 hover:bg-slate-800/80 transition-all duration-300 overflow-hidden hover:-translate-y-1 hover:shadow-2xl hover:shadow-emerald-500/20">
            <div className="absolute top-0 right-0 w-40 h-40 bg-emerald-500/10 rounded-full blur-3xl group-hover:bg-emerald-500/20 transition-colors duration-500 -mr-10 -mt-10"></div>
            <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <Activity className="w-7 h-7 text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Activity Monitor</h3>
            <p className="text-sm text-slate-400 mb-8 flex-grow">Track active user sessions and view a timeline of critical actions performed across the platform.</p>
            <div className="flex items-center text-sm font-bold text-emerald-400 uppercase tracking-wider">
              <span>View Activity</span>
            </div>
          </Link>

          {/* Card 4: Add New User */}
          <Link href="/admin/users/add" className="group relative flex flex-col p-8 rounded-3xl bg-slate-900/40 border border-slate-800 hover:border-pink-500/50 hover:bg-slate-800/80 transition-all duration-300 overflow-hidden hover:-translate-y-1 hover:shadow-2xl hover:shadow-pink-500/20">
            <div className="absolute top-0 right-0 w-40 h-40 bg-pink-500/10 rounded-full blur-3xl group-hover:bg-pink-500/20 transition-colors duration-500 -mr-10 -mt-10"></div>
            <div className="w-14 h-14 rounded-2xl bg-pink-500/10 border border-pink-500/20 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300">
              <UserPlus className="w-7 h-7 text-pink-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Onboard User</h3>
            <p className="text-sm text-slate-400 mb-8 flex-grow">Manually create a new user account, generate temporary passwords, and send welcome emails.</p>
            <div className="flex items-center text-sm font-bold text-pink-400 uppercase tracking-wider">
              <span>Add Account</span>
            </div>
          </Link>
          
          {/* Card 5: Audit Logs */}
          <Link href="/admin/users/audit" className="group relative flex flex-col p-8 rounded-3xl bg-slate-900/40 border border-slate-800 hover:border-amber-500/50 hover:bg-slate-800/80 transition-all duration-300 overflow-hidden hover:-translate-y-1 hover:shadow-2xl hover:shadow-amber-500/20 lg:col-span-2">
            <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl group-hover:bg-amber-500/10 transition-colors duration-500 -mr-20 -mt-20"></div>
            <div className="flex flex-col sm:flex-row items-start gap-6 relative z-10 h-full">
              <div className="w-14 h-14 shrink-0 rounded-2xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                <Clock className="w-7 h-7 text-amber-400" />
              </div>
              <div className="flex flex-col flex-grow h-full">
                <h3 className="text-xl font-bold text-white mb-2">Security & Audit Logs</h3>
                <p className="text-sm text-slate-400 mb-6 flex-grow">Access comprehensive, immutable logs of all authentication events, role changes, and administrative overrides for compliance and security reviews.</p>
                <div className="flex items-center text-sm font-bold text-amber-400 uppercase tracking-wider">
                  <span>Access Logs</span>
                </div>
              </div>
            </div>
          </Link>
        </div>
      </main>
    </div>
  );
}
