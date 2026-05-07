"use client";

import Link from "next/link";
import { ArrowLeft, Activity, Info, LogIn, Settings, Bell, Database } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/auth/client";

// Map types to icons and colors
const TYPE_CONFIG: Record<string, any> = {
  login: { icon: LogIn, color: "text-emerald-400", bg: "bg-emerald-500/10" },
  settings: { icon: Settings, color: "text-blue-400", bg: "bg-blue-500/10" },
  alert: { icon: Bell, color: "text-amber-400", bg: "bg-amber-500/10" },
  data: { icon: Database, color: "text-indigo-400", bg: "bg-indigo-500/10" },
  default: { icon: Activity, color: "text-slate-400", bg: "bg-slate-500/10" }
};

interface ActivityLog {
  id: string;
  type: string;
  user_email: string;
  action: string;
  created_at: string;
}

// Mock Data Fallback
const MOCK_ACTIVITY = [
  { id: "1", type: "login", user_email: "owner@example.com", action: "Logged in via Web", created_at: new Date(Date.now() - 10 * 60000).toISOString() },
  { id: "2", type: "settings", user_email: "admin@aquasync.com", action: "Updated telemetry interval to 5s", created_at: new Date(Date.now() - 60 * 60000).toISOString() },
  { id: "3", type: "alert", user_email: "system", action: "System Alert: Low Voltage detected on Pump A", created_at: new Date(Date.now() - 180 * 60000).toISOString() },
  { id: "4", type: "data", user_email: "john@doe.com", action: "Exported 30-day telemetry report", created_at: new Date(Date.now() - 1440 * 60000).toISOString() },
];

export default function ActivityPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [adminEmail, setAdminEmail] = useState("");
  const [activities, setActivities] = useState<ActivityLog[]>([]);
  const [usingMock, setUsingMock] = useState(false);

  useEffect(() => {
    async function checkAuthAndLoadData() {
      const { data: { session } } = await supabaseBrowser.auth.getSession();
      
      if (!session) {
        router.push("/admin/login");
        return;
      }
      
      setAdminEmail(session.user.email || "Admin");

      // Fetch activity logs
      const { data: logs, error } = await supabaseBrowser
        .from("activity_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);

      if (!error && logs) {
        setActivities(logs);
      } else {
        // Fallback to mock data if table doesn't exist
        console.warn("Falling back to mock data:", error?.message);
        setActivities(MOCK_ACTIVITY);
        setUsingMock(true);
      }
      
      setLoading(false);
    }
    
    checkAuthAndLoadData();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin"></div>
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
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-600 to-teal-600 flex items-center justify-center font-black text-white shadow-lg shadow-emerald-600/20">
              A
            </div>
            <span className="font-bold text-white tracking-tight hidden sm:block">Activity Monitor</span>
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
          <h1 className="text-3xl font-black text-white mb-2 tracking-tight">Platform Activity</h1>
          <p className="text-slate-400">Real-time stream of user sessions and critical actions.</p>
        </header>

        <div className="bg-slate-900/40 border border-slate-800 rounded-3xl p-6 shadow-2xl">
          <div className="relative border-l border-slate-800 ml-6 pl-8 py-4 space-y-10">
            {activities.length === 0 ? (
              <p className="text-slate-500">No recent activity logs found.</p>
            ) : (
              activities.map((activity) => {
                const config = TYPE_CONFIG[activity.type] || TYPE_CONFIG.default;
                const Icon = config.icon;
                
                // Format relative time (basic)
                const date = new Date(activity.created_at);
                const timeString = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' - ' + date.toLocaleDateString();

                return (
                  <div key={activity.id} className="relative group">
                    {/* Timeline Dot */}
                    <div className={`absolute -left-[41px] top-1 w-10 h-10 rounded-full ${config.bg} border-4 border-slate-950 flex items-center justify-center group-hover:scale-110 transition-transform`}>
                      <Icon className={`w-4 h-4 ${config.color}`} />
                    </div>
                    
                    {/* Content */}
                    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 hover:border-slate-700 transition-colors">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-bold text-white">{activity.user_email}</span>
                        <span className="text-xs font-medium text-slate-500 bg-slate-950 px-2 py-1 rounded-md">{timeString}</span>
                      </div>
                      <p className="text-slate-400 text-sm">{activity.action}</p>
                    </div>
                  </div>
                )
              })
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
