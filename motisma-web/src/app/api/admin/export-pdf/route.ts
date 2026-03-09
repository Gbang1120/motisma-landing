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

function generateHTMLReport(title: string, date: string, sections: { heading: string; table: { headers: string[]; rows: string[][] } }[]) {
  const tableHTML = sections.map((s) => `
    <h2 style="color:#FF6B35;margin-top:32px;font-size:18px;border-bottom:2px solid #FF6B35;padding-bottom:6px;">${s.heading}</h2>
    <table style="width:100%;border-collapse:collapse;margin-top:12px;font-size:12px;">
      <thead>
        <tr style="background:#0F1923;color:#E8E8E8;">
          ${s.table.headers.map((h) => `<th style="padding:8px 10px;text-align:left;border:1px solid #1E2D3D;">${h}</th>`).join("")}
        </tr>
      </thead>
      <tbody>
        ${s.table.rows.map((row, i) => `
          <tr style="background:${i % 2 === 0 ? "#1A2634" : "#0F1923"};color:#E8E8E8;">
            ${row.map((cell) => `<td style="padding:6px 10px;border:1px solid #1E2D3D;">${cell}</td>`).join("")}
          </tr>
        `).join("")}
      </tbody>
    </table>
  `).join("");

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${title}</title>
  <style>
    @page { size: A4; margin: 20mm; }
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; background: #0B1219; color: #E8E8E8; margin: 0; padding: 40px; }
    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 30px; padding-bottom: 16px; border-bottom: 3px solid #FF6B35; }
    .logo { font-size: 24px; font-weight: bold; color: #FF6B35; }
    .date { font-size: 12px; color: #8899A6; }
    .kpi-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 12px; margin-bottom: 30px; }
    .kpi { background: #1A2634; border: 1px solid #1E2D3D; border-radius: 8px; padding: 16px; text-align: center; }
    .kpi-value { font-size: 28px; font-weight: bold; color: #FF6B35; font-family: monospace; }
    .kpi-label { font-size: 10px; color: #8899A6; text-transform: uppercase; letter-spacing: 1px; margin-top: 4px; }
    .footer { margin-top: 40px; padding-top: 12px; border-top: 1px solid #1E2D3D; font-size: 10px; color: #8899A6; text-align: center; }
    @media print { body { -webkit-print-color-adjust: exact; print-color-adjust: exact; } }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">Motisma Admin Report</div>
    <div class="date">${title} — ${date}</div>
  </div>
  ${tableHTML}
  <div class="footer">
    Rapport genere automatiquement par Motisma Admin Dashboard — ${date}<br>
    Confidentiel — Usage interne uniquement
  </div>
</body>
</html>`;
}

export async function GET(request: NextRequest) {
  if (!(await checkAdmin())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
  }

  const admin = createAdminClient();
  const url = new URL(request.url);
  const type = url.searchParams.get("type") || "analytics";
  const date = new Date().toLocaleDateString("fr-FR", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const sections: { heading: string; table: { headers: string[]; rows: string[][] } }[] = [];

  if (type === "analytics" || type === "full") {
    // Player stats
    const { data: profiles } = await admin
      .from("profiles")
      .select("username, display_name, country_code, elo_standard, rank_standard, total_matches, total_wins, trust_score, is_banned, created_at")
      .order("elo_standard", { ascending: false })
      .limit(100);

    sections.push({
      heading: "Top 100 Joueurs par Elo",
      table: {
        headers: ["#", "Joueur", "Pays", "Elo", "Rang", "Matchs", "Wins", "Trust", "Statut"],
        rows: (profiles || []).map((p, i) => [
          String(i + 1),
          p.display_name || p.username,
          p.country_code,
          String(p.elo_standard),
          p.rank_standard,
          String(p.total_matches),
          String(p.total_wins),
          String(p.trust_score),
          p.is_banned ? "BANNI" : "ACTIF",
        ]),
      },
    });

    // Country distribution
    const countryMap: Record<string, number> = {};
    (profiles || []).forEach((p) => {
      countryMap[p.country_code] = (countryMap[p.country_code] || 0) + 1;
    });
    const countrySorted = Object.entries(countryMap).sort(([, a], [, b]) => b - a);
    sections.push({
      heading: "Distribution par pays",
      table: {
        headers: ["Pays", "Nombre de joueurs", "% du total"],
        rows: countrySorted.map(([code, count]) => [
          code,
          String(count),
          `${((count / (profiles || []).length) * 100).toFixed(1)}%`,
        ]),
      },
    });
  }

  if (type === "waitlist" || type === "full") {
    const { data: waitlist } = await admin
      .from("waitlist")
      .select("*")
      .order("created_at", { ascending: false });

    sections.push({
      heading: "Waitlist — Inscriptions",
      table: {
        headers: ["Email", "Pays", "Ville", "Format", "Langue", "Confirme", "Date"],
        rows: (waitlist || []).map((w) => [
          w.email,
          w.country_code || "-",
          w.city || "-",
          w.preferred_format || "-",
          w.preferred_language || "-",
          w.confirmed ? "Oui" : "Non",
          new Date(w.created_at).toLocaleDateString("fr-FR"),
        ]),
      },
    });
  }

  if (type === "reports" || type === "full") {
    const { data: reports } = await admin
      .from("reports")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);

    sections.push({
      heading: "Signalements",
      table: {
        headers: ["ID", "Raison", "Statut", "Notes admin", "Date"],
        rows: (reports || []).map((r) => [
          r.id.slice(0, 8),
          r.reason,
          r.status,
          r.admin_notes || "-",
          new Date(r.created_at).toLocaleDateString("fr-FR"),
        ]),
      },
    });
  }

  const title =
    type === "waitlist"
      ? "Rapport Waitlist"
      : type === "reports"
      ? "Rapport Signalements"
      : type === "full"
      ? "Rapport Complet"
      : "Rapport Analytiques";

  const html = generateHTMLReport(title, date, sections);

  return new NextResponse(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Content-Disposition": `inline; filename="motisma-${type}-${new Date().toISOString().slice(0, 10)}.html"`,
    },
  });
}
