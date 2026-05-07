"use client";

import Link from "next/link";
import { ArrowLeft, Search, User, Mail, Calendar, Shield, MoreHorizontal } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { supabaseBrowser } from "@/lib/auth/client";

interface Profile {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  created_at?: string;
  updated_at?: string;
}

export default function UserListPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("search") || "";
  
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [adminEmail, setAdminEmail] = useState("");

  useEffect(() => {
    async function fetchData() {
      const { data: { session } } = await supabaseBrowser.auth.getSession();
      
      if (!session) {
        router.push("/admin/login");
        return;
      }
      
      setAdminEmail(session.user.email || "Admin");

      let query = supabaseBrowser.from("profiles").select("*");
      
      if (initialSearch) {
        // Simple search on email or id
        query = query.or(`email.ilike.%${initialSearch}%,id.ilike.%${initialSearch}%`);
      }

      // Order by latest created if updated_at exists, else fallback to just returning
      query = query.order("updated_at", { ascending: false });

      const { data, error } = await query;
      
      if (!error && data) {
        setProfiles(data);
      }
      
      setLoading(false);
    }
    
    fetchData();
  }, [router, initialSearch]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/admin/users/list?search=${encodeURIComponent(searchQuery)}`);
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      {/* Top Navbar */}
      <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/admin/users" className="p-2 -ml-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors">
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-600 to-cyan-600 flex items-center justify-center font-black text-white shadow-lg shadow-blue-600/20">
              D
            </div>
            <span className="font-bold text-white tracking-tight hidden sm:block">User Directory</span>
          </div>
          
          <div className="flex items-center gap-6">
            <span className="text-sm font-medium text-slate-400 hidden sm:block">
              {adminEmail}
            </span>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-6 py-12">
        <header className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-3xl font-black text-white mb-2 tracking-tight">User Directory</h1>
            <p className="text-slate-400">View and search through all registered accounts.</p>
          </div>
          
          <form onSubmit={handleSearchSubmit} className="relative w-full md:w-96">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-500" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="block w-full pl-10 pr-3 py-2 border border-slate-800 rounded-xl leading-5 bg-slate-900/50 text-slate-300 placeholder-slate-500 focus:outline-none focus:bg-slate-900 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 sm:text-sm transition-colors"
              placeholder="Search users..."
            />
          </form>
        </header>

        {loading ? (
          <div className="flex items-center justify-center h-64">
             <div className="w-10 h-10 border-4 border-blue-500/30 border-t-blue-500 rounded-full animate-spin"></div>
          </div>
        ) : profiles.length === 0 ? (
          <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-4">
              <User className="w-8 h-8 text-slate-500" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No users found</h3>
            <p className="text-slate-400">
              {initialSearch 
                ? `We couldn't find anyone matching "${initialSearch}"`
                : "There are no user profiles available at this time."}
            </p>
            {initialSearch && (
              <Link href="/admin/users/list" className="mt-6 text-blue-400 hover:text-blue-300 font-semibold transition-colors">
                Clear Search
              </Link>
            )}
          </div>
        ) : (
          <div className="bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-800/50 border-b border-slate-800 text-sm font-semibold text-slate-400 uppercase tracking-wider">
                    <th className="p-4 pl-6">User</th>
                    <th className="p-4">ID</th>
                    <th className="p-4 hidden sm:table-cell">Role</th>
                    <th className="p-4 hidden md:table-cell">Joined / Updated</th>
                    <th className="p-4 pr-6 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {profiles.map((profile) => (
                    <tr key={profile.id} className="hover:bg-slate-800/30 transition-colors group">
                      <td className="p-4 pl-6">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/20 flex items-center justify-center text-blue-400 font-bold uppercase shrink-0">
                            {profile.email.charAt(0)}
                          </div>
                          <div>
                            <p className="text-white font-medium truncate max-w-[200px]">{profile.email}</p>
                            <p className="text-xs text-slate-500 truncate max-w-[200px]">
                              {profile.first_name || profile.last_name ? `${profile.first_name || ''} ${profile.last_name || ''}` : 'No Name Set'}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="font-mono text-xs text-slate-500 bg-slate-900 px-2 py-1 rounded-md border border-slate-800">
                          {profile.id.substring(0, 8)}...
                        </span>
                      </td>
                      <td className="p-4 hidden sm:table-cell">
                        {/* Currently using mock 'User' badge until roles are fully DB driven */}
                        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-slate-800 border border-slate-700 text-xs font-semibold text-slate-300">
                          <User className="w-3 h-3" />
                          <span>User</span>
                        </div>
                      </td>
                      <td className="p-4 hidden md:table-cell">
                        <div className="flex items-center gap-2 text-sm text-slate-400">
                          <Calendar className="w-4 h-4 text-slate-600" />
                          {formatDate(profile.updated_at || profile.created_at)}
                        </div>
                      </td>
                      <td className="p-4 pr-6 text-right">
                        <button className="p-2 rounded-lg text-slate-500 hover:text-white hover:bg-slate-800 transition-colors">
                          <MoreHorizontal className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-4 border-t border-slate-800 bg-slate-800/20 text-xs text-slate-500 text-center">
              Showing {profiles.length} user{profiles.length !== 1 ? 's' : ''}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
