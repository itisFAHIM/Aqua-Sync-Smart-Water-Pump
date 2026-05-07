"use client";

import Link from "next/link";
import { ArrowLeft, Clock, ShieldAlert, Key, UserMinus, AlertTriangle, CheckCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabaseBrowser } from "@/lib/auth/client";

// Map event types to icons and colors
const EVENT_CONFIG: Record<string, any> = {
  FAILED_LOGIN: { icon: AlertTriangle, color: "text-red-400", bg: "bg-red-500/10" },
  ROLE_CHANGE: { icon: ShieldAlert, color: "text-amber-400", bg: "bg-amber-500/10" },
  PASSWORD_RESET: { icon: Key, color: "text-blue-400", bg: "bg-blue-500/10" },
  ACCOUNT_DELETED: { icon: UserMinus, color: "text-rose-400", bg: "bg-rose-500/10" },
  ADMIN_CREATED: { icon: CheckCircle, color: "text-emerald-400", bg: "bg-emerald-500/10" },
  default: { icon: Clock, color: "text-slate-400", bg: "bg-slate-500/10" }
};

interface AuditLog {
  id: string;
  event_type: string;
  details: string;
  created_at: string;
}

// Mock Data Fallback
const MOCK_AUDIT = [
  { id: "1", event_type: "FAILED_LOGIN", details: "3 failed attempts from IP 192.168.1.5", created_at: new Date(Date.now() - 10 * 60000).toISOString() },
  { id: "2", event_type: "ROLE_CHANGE", details: "Admin 'mff42' granted Admin role to 'newuser'", created_at: new Date(Date.now() - 120 * 60000).toISOString() },
  { id: "3", event_type: "PASSWORD_RESET", details: "Password reset requested for 'owner@example.com'", created_at: new Date(Date.now() - 1440 * 60000).toISOString() },
  { id: "4", event_type: "ACCOUNT_DELETED", details: "User 'olduser' was removed by Admin", created_at: new Date(Date.now() - 4320 * 60000).toISOString() },
];

export default function AuditPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [adminEmail, setAdminEmail] = useState("");
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [usingMock, setUsingMock] = useState(false);

  useEffect(() => {
    async function checkAuthAndLoadData() {
      const { data: { session } } = await supabaseBrowser.auth.getSession();
      
      if (!session) {
        router.push("/admin/login");
        return;
      }
      
      setAdminEmail(session.user.email || "Admin");

      // Fetch audit logs
      const { data: logs, error } = await supabaseBrowser
        .from("audit_logs")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);

      if (!error && logs) {
        setAuditLogs(logs);
      } else {
        // Fallback to mock data if table doesn't exist
        console.warn("Falling back to mock audit data:", error?.message);
        setAuditLogs(MOCK_AUDIT);
        setUsingMock(true);
      }
      
      setLoading(false);
    }
    
    checkAuthAndLoadData();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-amber-500/30 border-t-amber-500 rounded-full animate-spin"></div>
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
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-600 to-orange-600 flex items-center justify-center font-black text-white shadow-lg shadow-amber-600/20">
              L
            </div>
            <span className="font-bold text-white tracking-tight hidden sm:block">Security Logs</span>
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
          <h1 className="text-3xl font-black text-white mb-2 tracking-tight">Security & Audit Logs</h1>
          <p className="text-slate-400">Immutable record of security events and access modifications.</p>
        </header>

        <div className="bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-800/50 border-b border-slate-800 text-sm font-semibold text-slate-400 uppercase tracking-wider">
                  <th className="p-4 pl-6">Event Type</th>
                  <th className="p-4">Details</th>
                  <th className="p-4 pr-6 text-right">Timestamp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {auditLogs.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="p-8 text-center text-slate-500">
                      No recent audit logs found.
                    </td>
                  </tr>
                ) : (
                  auditLogs.map((log) => {
                    const config = EVENT_CONFIG[log.event_type] || EVENT_CONFIG.default;
                    const Icon = config.icon;
                    
                    // Format relative time
                    const date = new Date(log.created_at);
                    const timeString = date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' - ' + date.toLocaleDateString();

                    return (
                      <tr key={log.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="p-4 pl-6">
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-lg ${config.bg} flex items-center justify-center shrink-0`}>
                              <Icon className={`w-4 h-4 ${config.color}`} />
                            </div>
                            <span className={`font-bold ${config.color} text-sm`}>{log.event_type}</span>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="text-slate-300 text-sm">{log.details}</span>
                        </td>
                        <td className="p-4 pr-6 text-right">
                          <span className="text-xs font-medium text-slate-500 bg-slate-950 px-2 py-1 rounded-md border border-slate-800 whitespace-nowrap">
                            {timeString}
                          </span>
                        </td>
                      </tr>
                    )
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}
