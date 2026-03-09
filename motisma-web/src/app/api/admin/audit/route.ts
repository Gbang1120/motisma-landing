import { NextRequest, NextResponse } from "next/server";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

async function checkAdmin() {
  const supabase = await createServerSupabaseClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return false;
  const adminEmails = [process.env.ADMIN_EMAIL].filter(Boolean);
  return adminEmails.includes(user.email ?? "") || user.app_metadata?.role === "admin" || user.user_metadata?.role === "admin";
}

export async function GET(request: NextRequest) {
  if (!(await checkAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const admin = createAdminClient();
  const url = new URL(request.url);
  const page = parseInt(url.searchParams.get("page") || "1");
  const action = url.searchParams.get("action");
  const limit = 50;
  const offset = (page - 1) * limit;

  let query = admin
    .from("audit_log")
    .select("*", { count: "exact" });

  if (action) query = query.eq("action", action);

  const { data, count, error } = await query
    .order("created_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Enrich with usernames
  const userIds = new Set<string>();
  (data || []).forEach((e: { user_id: string | null }) => {
    if (e.user_id) userIds.add(e.user_id);
  });

  let profileMap = new Map();
  if (userIds.size > 0) {
    const { data: profiles } = await admin
      .from("profiles")
      .select("user_id, username")
      .in("user_id", Array.from(userIds));
    profileMap = new Map(
      (profiles || []).map((p: { user_id: string; username: string }) => [p.user_id, p.username])
    );
  }

  const entries = (data || []).map((e: Record<string, unknown>) => ({
    ...e,
    username: e.user_id ? profileMap.get(e.user_id) || null : null,
  }));

  return NextResponse.json({ entries, total: count ?? 0, page, limit });
}
