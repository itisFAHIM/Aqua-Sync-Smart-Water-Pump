import { NextRequest, NextResponse } from "next/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

// Initialize admin client to bypass RLS and create users directly
const adminAuthClient = createAdminClient(supabaseUrl, serviceRoleKey, {
  auth: {
    autoRefreshToken: false,
    persistSession: false,
  },
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const email = String(body.email || "").trim().toLowerCase();
    const password = String(body.password || "");
    const role = String(body.role || "admin");

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email and password are required." },
        { status: 400 },
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 },
      );
    }

    // 1. Create the user in auth.users
    const { data: authData, error: authError } = await adminAuthClient.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        role: role, 
      },
    });

    if (authError || !authData.user) {
      return NextResponse.json(
        { error: authError?.message || "Failed to create user in auth." },
        { status: 500 },
      );
    }

    const userId = authData.user.id;

    // 2. Create the profile in profiles table without the role column (Temporary Workaround)
    // TODO: Once the teammate runs the SQL to add the 'role' column, uncomment the role line below
    const { error: profileError } = await adminAuthClient.from("profiles").upsert({
      id: userId,
      email: email,
      // role: role, 
      updated_at: new Date().toISOString(),
    });

    if (profileError) {
      console.error("Failed to create profile:", profileError);
      return NextResponse.json(
        { error: "User created, but failed to setup profile." },
        { status: 500 },
      );
    }

    // 3. Log the action in audit_logs
    await adminAuthClient.from("audit_logs").insert({
      event_type: role === "admin" ? "ADMIN_CREATED" : "ACCOUNT_CREATED",
      details: role === "admin" ? `New admin account created: ${email}` : `Admin manually provisioned standard user: ${email}`,
    });

    return NextResponse.json({
      success: true,
      message: "Account created successfully.",
      user: {
        id: userId,
        email,
      },
    });
  } catch (error) {
    console.error("Admin signup route error:", error);
    return NextResponse.json(
      { error: "Internal server error during admin registration." },
      { status: 500 },
    );
  }
}
