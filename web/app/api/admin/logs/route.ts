import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET() {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

    const adminClient = createClient(supabaseUrl, serviceRoleKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    const { data, error } = await adminClient
      .from("motor_events")
      .select("*, devices(device_uuid)")
      .order("created_at", { ascending: false })
      .limit(100);

    if (error) {
      console.error("Admin logs API error:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ data });
  } catch (err) {
    console.error("Admin logs API exception:", err);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
