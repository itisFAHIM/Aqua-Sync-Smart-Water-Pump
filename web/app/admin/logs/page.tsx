"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAdminAuth } from "@/lib/hooks/useAdminAuth";
import { supabaseBrowser } from "@/lib/auth/client";
import { FileText, ArrowLeft, Terminal, AlertTriangle, Activity, Settings } from "lucide-react";

export default function AdminLogsPage() {
  const router = useRouter();
  const { isAuthorized, loadingAuth } = useAdminAuth();
  const [loadingData, setLoadingData] = useState(true);
  const [logs, setLogs] = useState<any[]>([]);
  const [filter, setFilter] = useState("all");

  useEffect(() => {
    if (!isAuthorized) return;

    let channel: any;
    async function fetchLogs() {
      try {
        const res = await fetch("/api/admin/logs");
        if (res.ok) {
          const { data } = await res.json();
          if (data) setLogs(data);
        } else {
          console.error("Failed to fetch logs:", await res.text());
        }
      } catch (err) {
        console.error("Error fetching logs:", err);
      }
      setLoadingData(false);

      // Subscribe to real-time logs
      channel = supabaseBrowser
        .channel(`realtime_logs_${Date.now()}`)
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'motor_events' }, payload => {
          setLogs(prev => [payload.new, ...prev].slice(0, 100)); // Keep only latest 100
        })
        .subscribe();

    }

    fetchLogs();

    return () => {
      if (channel) {
        supabaseBrowser.removeChannel(channel);
      }
    };
  }, [isAuthorized]);

  if (loadingAuth || loadingData) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-rose-500/30 border-t-rose-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  const filteredLogs = logs.filter(log => {
    if (filter === "all") return true;
    const type = log.reason || "";
    if (filter === "error") return type.toLowerCase().includes("error") || type.toLowerCase().includes("fail");
    if (filter === "info") return !type.toLowerCase().includes("error") && !type.toLowerCase().includes("fail");
    return true;
  });

  function getLogIcon(type: string = "") {
    const t = type.toLowerCase();
    if (t.includes("error") || t.includes("fail")) return <AlertTriangle className="w-4 h-4 text-rose-500" />;
    if (t.includes("config") || t.includes("update")) return <Settings className="w-4 h-4 text-indigo-500" />;
    return <Activity className="w-4 h-4 text-emerald-500" />;
  }

  function getLogColor(type: string = "") {
    const t = type.toLowerCase();
    if (t.includes("error") || t.includes("fail")) return "text-rose-400";
    if (t.includes("config") || t.includes("update")) return "text-indigo-400";
    return "text-emerald-400";
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center gap-4">
          <Link href="/admin/dashboard" className="p-2 -ml-2 rounded-xl hover:bg-slate-800 transition-colors">
            <ArrowLeft className="w-5 h-5 text-slate-400" />
          </Link>
          <div className="w-8 h-8 rounded-lg bg-rose-500/10 border border-rose-500/20 flex items-center justify-center">
            <FileText className="w-4 h-4 text-rose-400" />
          </div>
          <span className="font-bold text-white tracking-tight">System Logs</span>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-3xl font-black text-white mb-2">Live Telemetry & Logs</h1>
            <p className="text-slate-400">Real-time stream of device operational events and system diagnostics.</p>
          </div>
          <div className="flex bg-slate-900 p-1 rounded-xl border border-slate-800">
            <button 
              onClick={() => setFilter("all")}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors ${filter === "all" ? "bg-slate-800 text-white shadow-sm" : "text-slate-400 hover:text-white"}`}
            >
              All Events
            </button>
            <button 
              onClick={() => setFilter("info")}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors ${filter === "info" ? "bg-slate-800 text-white shadow-sm" : "text-slate-400 hover:text-white"}`}
            >
              Info
            </button>
            <button 
              onClick={() => setFilter("error")}
              className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 ${filter === "error" ? "bg-rose-500/20 text-rose-400 shadow-sm" : "text-slate-400 hover:text-white"}`}
            >
              Errors
            </button>
          </div>
        </header>

        <div className="bg-[#0A0F1C] border border-slate-800 rounded-3xl overflow-hidden shadow-2xl relative">
          {/* Terminal Header */}
          <div className="h-12 bg-slate-900 border-b border-slate-800 flex items-center px-4 gap-2">
            <div className="flex gap-1.5">
              <div className="w-3 h-3 rounded-full bg-rose-500/80"></div>
              <div className="w-3 h-3 rounded-full bg-amber-500/80"></div>
              <div className="w-3 h-3 rounded-full bg-emerald-500/80"></div>
            </div>
            <div className="flex-1 flex justify-center items-center gap-2 text-slate-500 text-xs font-mono">
              <Terminal className="w-3 h-3" />
              bash — admin@aquasync:~$ tail -f /var/log/syslog
            </div>
          </div>

          {/* Log Stream */}
          <div className="p-6 h-[600px] overflow-y-auto font-mono text-sm">
            {filteredLogs.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-slate-600">
                <Terminal className="w-12 h-12 mb-4 opacity-50" />
                <p>Waiting for incoming logs...</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredLogs.map((log) => {
                  const deviceUuid = log.devices?.device_uuid || log.device_id || "Unknown";
                  const eventType = log.new_status ? `MOTOR ${log.new_status}` : "SYSTEM EVENT";
                  const reason = log.reason || "Status changed";

                  return (
                  <div key={log.id} className="flex flex-col md:flex-row md:items-start gap-2 hover:bg-slate-800/20 p-2 rounded-lg transition-colors group">
                    <div className="flex items-center gap-3 shrink-0 md:w-64 text-slate-500">
                      {getLogIcon(reason)}
                      <span>[{new Date(log.created_at).toLocaleString()}]</span>
                    </div>
                    <div className="flex-1">
                      <span className="text-slate-400">Device <span className="text-indigo-400">{deviceUuid.substring(0, 8)}</span>: </span>
                      <span className={`font-bold uppercase tracking-wider ${getLogColor(reason)}`}>
                        {eventType}
                      </span>
                      <div className="mt-1 text-slate-500 text-xs whitespace-pre-wrap opacity-80">
                        {reason}
                      </div>
                    </div>
                  </div>
                  );
                })}
                
                {/* Blinking cursor at the end to simulate live tailing */}
                <div className="flex items-center gap-2 p-2 opacity-50">
                  <span className="w-2 h-4 bg-emerald-500 animate-pulse inline-block"></span>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
