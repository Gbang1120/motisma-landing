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
  const status = url.searchParams.get("status") || "all";

  let query = admin
    .from("reports")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(50);

  if (status !== "all") query = query.eq("status", status);

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  // Fetch reporter/reported usernames
  const userIds = new Set<string>();
  (data || []).forEach((r: { reporter_id: string; reported_user_id: string | null }) => {
    userIds.add(r.reporter_id);
    if (r.reported_user_id) userIds.add(r.reported_user_id);
  });

  const { data: profiles } = await admin
    .from("profiles")
    .select("user_id, username, display_name")
    .in("user_id", Array.from(userIds));

  const profileMap = new Map(
    (profiles || []).map((p: { user_id: string; username: string; display_name: string | null }) => [p.user_id, p])
  );

  const enriched = (data || []).map((r: Record<string, unknown>) => ({
    ...r,
    reporter: profileMap.get(r.reporter_id as string) || null,
    reported: r.reported_user_id ? profileMap.get(r.reported_user_id as string) || null : null,
  }));

  return NextResponse.json({ reports: enriched });
}

export async function PATCH(request: NextRequest) {
  if (!(await checkAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const admin = createAdminClient();
  const { report_id, status, admin_notes } = await request.json();

  if (!report_id || !status) {
    return NextResponse.json({ error: "report_id et status requis" }, { status: 400 });
  }

  const update: Record<string, unknown> = { status };
  if (admin_notes) update.admin_notes = admin_notes;
  if (status === "resolved" || status === "closed") {
    update.resolved_at = new Date().toISOString();
  }

  const { error } = await admin.from("reports").update(update).eq("id", report_id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  return NextResponse.json({ success: true });
}
