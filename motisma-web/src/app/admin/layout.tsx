import { redirect } from "next/navigation";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import AdminShell from "@/components/admin/AdminShell";

const ADMIN_EMAILS = [
  "motisma1217@gmail.com",
  process.env.ADMIN_EMAIL,
].filter(Boolean);

export const metadata = {
  title: "Admin Dashboard | Motisma",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/auth/login");
  }

  // Check admin access: either by email whitelist or JWT custom claim
  const isAdmin =
    ADMIN_EMAILS.includes(user.email ?? "") ||
    user.app_metadata?.role === "admin" ||
    user.user_metadata?.role === "admin";

  if (!isAdmin) {
    redirect("/app");
  }

  return <AdminShell userEmail={user.email ?? ""}>{children}</AdminShell>;
}
