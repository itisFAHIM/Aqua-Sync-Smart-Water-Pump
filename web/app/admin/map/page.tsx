"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAdminAuth } from "@/lib/hooks/useAdminAuth";
import { supabaseBrowser } from "@/lib/auth/client";
import { MapPin, ArrowLeft, Signal, SignalHigh, SignalZero, Activity, AlertTriangle, Wrench } from "lucide-react";

export default function AdminDeviceMapPage() {
  const router = useRouter();
  const { isAuthorized, loadingAuth } = useAdminAuth();
  const [loadingData, setLoadingData] = useState(true);
  const [devices, setDevices] = useState<any[]>([]);
  const [maintenanceRequests, setMaintenanceRequests] = useState<Record<string, any>>({});

  useEffect(() => {
    if (!isAuthorized) return;

    async function fetchDevices() {

      const [devicesRes, requestsRes] = await Promise.all([
        supabaseBrowser.from("devices").select("*").order("created_at", { ascending: false }),
        supabaseBrowser.from("maintenance_requests").select("*").in("status", ["OPEN", "IN_PROGRESS"])
      ]);

      if (devicesRes.data) {
        setDevices(devicesRes.data);
      }
      
      if (requestsRes.data) {
        const reqMap: Record<string, any> = {};
        requestsRes.data.forEach((r: any) => {
          reqMap[r.device_id] = r;
        });
        setMaintenanceRequests(reqMap);
      }
      setLoadingData(false);
    }

    fetchDevices();
  }, [isAuthorized]);

  async function handleDispatchTech(requestId: string) {
    await supabaseBrowser
      .from("maintenance_requests")
      .update({ status: "IN_PROGRESS" })
      .eq("id", requestId);
      
    setMaintenanceRequests(prev => {
      const next = { ...prev };
      for (const key in next) {
        if (next[key].id === requestId) {
          next[key].status = "IN_PROGRESS";
        }
      }
      return next;
    });
  }

  if (loadingAuth || loadingData) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200">
      <nav className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center gap-4">
          <Link href="/admin/dashboard" className="p-2 -ml-2 rounded-xl hover:bg-slate-800 transition-colors">
            <ArrowLeft className="w-5 h-5 text-slate-400" />
          </Link>
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
            <MapPin className="w-4 h-4 text-emerald-400" />
          </div>
          <span className="font-bold text-white tracking-tight">Device Map (Radar)</span>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-3xl font-black text-white mb-2">Global Deployments</h1>
            <p className="text-slate-400">View live status and locations of all AquaSync devices in the field.</p>
          </div>
          <div className="flex gap-4">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 border border-slate-800">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></div>
              <span className="text-sm font-medium text-slate-300">
                {devices.filter(d => d.activation_status === "ACTIVE").length} Active
              </span>
            </div>
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 border border-slate-800">
              <div className="w-2 h-2 rounded-full bg-slate-600"></div>
              <span className="text-sm font-medium text-slate-300">
                {devices.filter(d => d.activation_status !== "ACTIVE").length} Inactive
              </span>
            </div>
          </div>
        </header>

        {devices.length === 0 ? (
          <div className="text-center py-20 border border-slate-800 rounded-3xl bg-slate-900/30">
            <MapPin className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-white mb-2">No Devices Found</h3>
            <p className="text-slate-400">There are no devices registered in the system yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {devices.map((device) => {
              const isActive = device.activation_status === "ACTIVE";
              const maintenanceReq = maintenanceRequests[device.id];
              const isPending = maintenanceReq?.status === "OPEN";
              const isDispatched = maintenanceReq?.status === "IN_PROGRESS";
              
              const borderClass = isPending 
                ? 'border-red-500/50 bg-red-950/20 hover:bg-red-950/40 hover:border-red-500/80 shadow-[0_0_15px_rgba(239,68,68,0.15)]' 
                : isDispatched
                  ? 'border-amber-500/50 bg-amber-950/20 hover:bg-amber-950/40 hover:border-amber-500/80 shadow-[0_0_15px_rgba(245,158,11,0.15)]'
                  : isActive 
                    ? 'border-emerald-500/30 bg-slate-900/40 hover:bg-slate-800/80 hover:border-emerald-500/60' 
                    : 'border-slate-800 bg-slate-900/20 hover:bg-slate-900/60';

              return (
                <div key={device.id} className={`group relative p-6 rounded-3xl border ${borderClass} transition-all duration-300 overflow-hidden flex flex-col justify-between`}>
                  {isPending ? (
                    <div className="absolute top-0 right-0 w-32 h-32 bg-red-500/10 rounded-full blur-3xl group-hover:bg-red-500/20 transition-colors -mr-10 -mt-10 animate-pulse"></div>
                  ) : isDispatched ? (
                    <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl group-hover:bg-amber-500/20 transition-colors -mr-10 -mt-10 animate-pulse"></div>
                  ) : isActive ? (
                    <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-3xl group-hover:bg-emerald-500/10 transition-colors -mr-10 -mt-10"></div>
                  ) : null}
                  
                  <div className="flex justify-between items-start mb-6">
                    <div className="flex gap-3 items-center">
                      <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${isActive ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-800 text-slate-500'}`}>
                        {isActive ? <SignalHigh className="w-5 h-5" /> : <SignalZero className="w-5 h-5" />}
                      </div>
                      <div>
                        <h3 className="font-bold text-white font-mono text-sm">
                          {device.device_uuid.substring(0, 8)}...
                        </h3>
                        <p className={`text-xs font-semibold uppercase tracking-wider ${isActive ? 'text-emerald-500' : 'text-slate-500'}`}>
                          {device.activation_status}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      {isPending && (
                        <div className="px-2 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold flex items-center gap-1 shadow-[0_0_10px_rgba(239,68,68,0.2)]">
                          <AlertTriangle className="w-3 h-3" />
                          TECH REQUESTED
                        </div>
                      )}
                      {isDispatched && (
                        <div className="px-2 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-bold flex items-center gap-1 shadow-[0_0_10px_rgba(245,158,11,0.2)]">
                          <AlertTriangle className="w-3 h-3" />
                          TECH DISPATCHED
                        </div>
                      )}
                      {isActive && !isPending && !isDispatched && (
                        <div className="px-2 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold flex items-center gap-1">
                          <Activity className="w-3 h-3" />
                          LIVE
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <p className="text-xs font-medium text-slate-500 mb-1">Installation Location</p>
                      <div className="flex items-start gap-2">
                        <MapPin className="w-4 h-4 text-slate-400 mt-0.5 shrink-0" />
                        <p className="text-sm text-slate-300 line-clamp-2">
                          {device.installation_location || "Location not provided"}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-4 border-t border-slate-800/50 pt-4">
                      <div>
                        <p className="text-xs font-medium text-slate-500 mb-1">Firmware</p>
                        <p className="text-sm text-slate-300 font-mono">v{device.firmware_version}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-slate-500 mb-1">Joined</p>
                        <p className="text-sm text-slate-300">
                          {new Date(device.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>

                  {isPending && (
                    <div className="mt-6">
                      <button 
                        onClick={() => handleDispatchTech(maintenanceReq.id)}
                        className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-2xl transition"
                      >
                        Dispatch Technician
                      </button>
                    </div>
                  )}
                  
                  {isDispatched && (
                    <div className="mt-6">
                      <button 
                        disabled
                        className="w-full py-3 bg-amber-500/20 text-amber-500 font-bold rounded-2xl cursor-not-allowed border border-amber-500/30"
                      >
                        Technician En Route...
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
