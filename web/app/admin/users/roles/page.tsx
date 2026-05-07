"use client";

import Link from "next/link";
import { ArrowLeft, Shield, ShieldAlert, Check, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/auth/client";

interface Profile {
  id: string;
  email: string;
}

export default function RolesPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [adminEmail, setAdminEmail] = useState("");
  const [savingId, setSavingId] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      const { data: { session } } = await supabaseBrowser.auth.getSession();
      
      if (!session) {
        router.push("/admin/login");
        return;
      }
      
      setAdminEmail(session.user.email || "Admin");

      const { data, error } = await supabaseBrowser.from("profiles").select("*").order("updated_at", { ascending: false });
      
      if (!error && data) {
        setProfiles(data);
      }
      
      setLoading(false);
    }
    
    fetchData();
  }, [router]);

  const toggleRole = async (profileId: string, currentRole: string) => {
    setSavingId(profileId);
    
    // Mock the delay to show UI interaction
    await new Promise(res => setTimeout(res, 800));
    
    // In a real implementation, we would update the 'role' column or call a secure API endpoint.
    // Since the database might not have the column yet, we will just simulate success.
    // await supabaseBrowser.from('profiles').update({ role: newRole }).eq('id', profileId);
    
    alert(`Mock Update: Role updated to ${currentRole === 'Admin' ? 'User' : 'Admin'} for user ${profileId.substring(0,8)}...`);
    
    setSavingId(null);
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
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-violet-600 to-fuchsia-600 flex items-center justify-center font-black text-white shadow-lg shadow-violet-600/20">
              R
            </div>
            <span className="font-bold text-white tracking-tight hidden sm:block">Roles & Permissions</span>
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
        <header className="mb-8">
          <h1 className="text-3xl font-black text-white mb-2 tracking-tight">Access Control</h1>
          <p className="text-slate-400">Manage user roles and assign administrative privileges.</p>
        </header>

        <div className="bg-violet-500/10 border border-violet-500/20 rounded-2xl p-4 mb-8 flex items-start gap-4">
          <ShieldAlert className="w-6 h-6 text-violet-400 shrink-0 mt-0.5" />
          <div>
            <h4 className="text-violet-400 font-bold mb-1">Administrative Warning</h4>
            <p className="text-sm text-violet-400/80">Granting the Admin role gives full access to the dashboard, device map, and firmware updates. Ensure you trust the account before upgrading their privileges.</p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
             <div className="w-10 h-10 border-4 border-violet-500/30 border-t-violet-500 rounded-full animate-spin"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {profiles.map((profile) => (
              <div key={profile.id} className="bg-slate-900/40 border border-slate-800 rounded-2xl p-6 flex items-center justify-between group hover:border-slate-700 transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-slate-400">
                    {profile.email.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="text-white font-bold truncate max-w-[200px]">{profile.email}</h3>
                    <p className="text-xs text-slate-500 font-mono mt-1">{profile.id.substring(0,8)}...</p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center bg-slate-950 border border-slate-800 rounded-lg p-1">
                    <button 
                      className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${
                        // Assuming current role is User for mock purposes
                        true ? 'bg-slate-800 text-white shadow-md' : 'text-slate-500 hover:text-slate-300'
                      }`}
                    >
                      User
                    </button>
                    <button 
                      onClick={() => toggleRole(profile.id, 'User')}
                      disabled={savingId === profile.id}
                      className={`px-3 py-1.5 text-xs font-bold rounded-md transition-all ${
                        false ? 'bg-violet-600 text-white shadow-md shadow-violet-600/20' : 'text-slate-500 hover:text-violet-400'
                      }`}
                    >
                      {savingId === profile.id ? (
                        <div className="w-3 h-3 border-2 border-violet-400/30 border-t-violet-400 rounded-full animate-spin mx-2"></div>
                      ) : (
                        "Admin"
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
