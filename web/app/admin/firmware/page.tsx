"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAdminAuth } from "@/lib/hooks/useAdminAuth";
import { supabaseBrowser } from "@/lib/auth/client";
import { Download, ArrowLeft, Cpu, CloudLightning, RefreshCw, CheckCircle2 } from "lucide-react";

export default function AdminFirmwarePage() {
  const router = useRouter();
  const { isAuthorized, loadingAuth } = useAdminAuth();
  const [loadingData, setLoadingData] = useState(true);
  const [devices, setDevices] = useState<any[]>([]);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  const LATEST_FIRMWARE = "2.1.4"; // Mock latest firmware version

  useEffect(() => {
    if (!isAuthorized) return;
    fetchDevices();
  }, [isAuthorized]);

  async function fetchDevices() {

    const { data, error } = await supabaseBrowser
      .from("devices")
      .select("*")
      .order("created_at", { ascending: false });

    if (data) {
      setDevices(data);
    }
    setLoadingData(false);
  }

  async function handlePushUpdate(deviceId: string) {
    setUpdatingId(deviceId);
    
    // Simulate OTA network delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    const { error } = await supabaseBrowser
      .from("devices")
      .update({ firmware_version: LATEST_FIRMWARE })
      .eq("id", deviceId);

    if (!error) {
      setDevices(devices.map(d => 
        d.id === deviceId ? { ...d, firmware_version: LATEST_FIRMWARE } : d
      ));
    }
    
    setUpdatingId(null);
  }

  if (loadingAuth || loadingData) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-amber-500/30 border-t-amber-500 rounded-full animate-spin"></div>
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
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
            <Download className="w-4 h-4 text-amber-400" />
          </div>
          <span className="font-bold text-white tracking-tight">Firmware OTA Center</span>
        </div>
      </nav>

      <main className="max-w-7xl mx-auto px-6 py-12">
        <header className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-3xl font-black text-white mb-2">OTA Updates</h1>
            <p className="text-slate-400">Push over-the-air firmware updates to individual devices or fleets.</p>
          </div>
          <div className="flex gap-4">
            <div className="flex items-center gap-2 px-4 py-2 rounded-full bg-slate-900 border border-amber-500/30 text-amber-400 shadow-[0_0_15px_rgba(245,158,11,0.1)]">
              <CloudLightning className="w-4 h-4" />
              <span className="text-sm font-bold">Latest Release: v{LATEST_FIRMWARE}</span>
            </div>
          </div>
        </header>

        <div className="bg-slate-900/40 border border-slate-800 rounded-3xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 bg-slate-900/60 text-xs uppercase tracking-wider text-slate-500 font-bold">
                  <th className="px-6 py-4">Device ID</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Current Firmware</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {devices.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center text-slate-500">
                      No devices found.
                    </td>
                  </tr>
                ) : (
                  devices.map((device) => {
                    const isUpToDate = device.firmware_version === LATEST_FIRMWARE;
                    const isUpdating = updatingId === device.id;

                    return (
                      <tr key={device.id} className="hover:bg-slate-800/30 transition-colors group">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center text-slate-400 border border-slate-700">
                              <Cpu className="w-4 h-4" />
                            </div>
                            <span className="font-mono text-sm text-slate-300">
                              {device.device_uuid}
                            </span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {device.activation_status === "ACTIVE" ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                              Active
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-400 border border-slate-700">
                              <span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
                              Offline
                            </span>
                          )}
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className={`font-mono text-sm font-semibold ${isUpToDate ? 'text-emerald-400' : 'text-slate-300'}`}>
                              v{device.firmware_version}
                            </span>
                            {isUpToDate && (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4 text-right">
                          {isUpToDate ? (
                            <button disabled className="px-4 py-2 rounded-xl bg-slate-800 text-slate-500 text-sm font-bold cursor-not-allowed">
                              Up to date
                            </button>
                          ) : (
                            <button
                              onClick={() => handlePushUpdate(device.id)}
                              disabled={isUpdating}
                              className={`px-4 py-2 rounded-xl text-sm font-bold transition-all flex items-center gap-2 ml-auto ${
                                isUpdating 
                                  ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' 
                                  : 'bg-amber-500 hover:bg-amber-400 text-slate-950 shadow-[0_0_15px_rgba(245,158,11,0.3)] hover:shadow-[0_0_20px_rgba(245,158,11,0.5)]'
                              }`}
                            >
                              {isUpdating ? (
                                <>
                                  <RefreshCw className="w-4 h-4 animate-spin" />
                                  Updating...
                                </>
                              ) : (
                                "Push Update"
                              )}
                            </button>
                          )}
                        </td>
                      </tr>
                    );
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
