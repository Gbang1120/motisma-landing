"use client";

import { useEffect, useState, useCallback } from "react";
import { ShieldAlert, CheckCircle, XCircle, Clock, MessageSquare } from "lucide-react";

interface Report {
  id: string;
  reporter_id: string;
  reported_user_id: string | null;
  match_id: string | null;
  reason: string;
  description: string | null;
  evidence_urls: string[] | null;
  status: string;
  admin_notes: string | null;
  resolved_at: string | null;
  created_at: string;
  reporter: { username: string; display_name: string | null } | null;
  reported: { username: string; display_name: string | null } | null;
}

const STATUS_STYLES: Record<string, { color: string; bg: string; label: string }> = {
  open: { color: "#E76F6F", bg: "#E76F6F15", label: "OUVERT" },
  investigating: { color: "#F4A261", bg: "#F4A26115", label: "EN COURS" },
  resolved: { color: "#6BC4A6", bg: "#6BC4A615", label: "RESOLU" },
  closed: { color: "#8899A6", bg: "#8899A615", label: "FERME" },
};

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [adminNotes, setAdminNotes] = useState("");
  const [updating, setUpdating] = useState(false);

  const fetchReports = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter !== "all") params.set("status", statusFilter);
    const res = await fetch(`/api/admin/reports?${params}`);
    const data = await res.json();
    setReports(data.reports || []);
    setLoading(false);
  }, [statusFilter]);

  useEffect(() => {
    fetchReports();
  }, [fetchReports]);

  async function updateReport(reportId: string, newStatus: string) {
    setUpdating(true);
    await fetch("/api/admin/reports", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ report_id: reportId, status: newStatus, admin_notes: adminNotes || undefined }),
    });
    setSelectedReport(null);
    setAdminNotes("");
    await fetchReports();
    setUpdating(false);
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white flex items-center gap-3">
        <ShieldAlert size={24} className="text-[#E76F6F]" />
        Signalements & Fraudes
      </h1>

      {/* Filters */}
      <div className="flex gap-2">
        {["all", "open", "investigating", "resolved", "closed"].map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              statusFilter === s
                ? "bg-[#FF6B35] text-white"
                : "bg-[#1A2634] border border-[#1E2D3D] text-[#8899A6] hover:text-white"
            }`}
          >
            {s === "all" ? "Tous" : STATUS_STYLES[s]?.label || s}
          </button>
        ))}
      </div>

      {/* Reports List */}
      <div className="space-y-3">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="h-24 rounded-xl bg-[#1A2634] animate-pulse" />
          ))
        ) : reports.length === 0 ? (
          <div className="text-center py-16 text-[#8899A6]">
            <ShieldAlert size={40} className="mx-auto mb-3 opacity-30" />
            <p>Aucun signalement</p>
          </div>
        ) : (
          reports.map((r) => {
            const style = STATUS_STYLES[r.status] || STATUS_STYLES.open;
            return (
              <div
                key={r.id}
                className={`rounded-xl border border-[#1E2D3D] bg-[#1A2634] p-5 cursor-pointer hover:border-[#FF6B35]/30 transition-colors ${
                  selectedReport?.id === r.id ? "border-[#FF6B35]" : ""
                }`}
                onClick={() => { setSelectedReport(r); setAdminNotes(r.admin_notes || ""); }}
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                      <span
                        className="rounded-md px-2 py-0.5 text-[10px] font-bold"
                        style={{ color: style.color, backgroundColor: style.bg }}
                      >
                        {style.label}
                      </span>
                      <span className="text-[10px] text-[#8899A6]">
                        {new Date(r.created_at).toLocaleString("fr-FR")}
                      </span>
                    </div>
                    <p className="text-sm font-medium text-white mb-1">{r.reason}</p>
                    {r.description && (
                      <p className="text-xs text-[#8899A6] line-clamp-2">{r.description}</p>
                    )}
                    <div className="flex items-center gap-4 mt-3 text-[10px] text-[#8899A6]">
                      <span>
                        Signale par : <strong className="text-white">{r.reporter?.display_name || r.reporter?.username || "?"}</strong>
                      </span>
                      {r.reported && (
                        <span>
                          Accuse : <strong className="text-[#E76F6F]">{r.reported.display_name || r.reported.username}</strong>
                        </span>
                      )}
                      {r.match_id && (
                        <span>Match : <code className="text-[#9B7FC7]">{r.match_id.slice(0, 8)}...</code></span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Expanded panel */}
                {selectedReport?.id === r.id && (
                  <div className="mt-4 pt-4 border-t border-[#1E2D3D] space-y-3" onClick={(e) => e.stopPropagation()}>
                    {r.evidence_urls && r.evidence_urls.length > 0 && (
                      <div>
                        <p className="text-[10px] text-[#8899A6] uppercase tracking-wider mb-1">Preuves</p>
                        <div className="flex gap-2">
                          {r.evidence_urls.map((url, i) => (
                            <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="text-xs text-[#5B8DEF] underline">
                              Piece {i + 1}
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    <div>
                      <p className="text-[10px] text-[#8899A6] uppercase tracking-wider mb-1 flex items-center gap-1">
                        <MessageSquare size={10} /> Notes admin
                      </p>
                      <textarea
                        value={adminNotes}
                        onChange={(e) => setAdminNotes(e.target.value)}
                        placeholder="Ajouter des notes..."
                        className="w-full h-20 rounded-lg bg-[#0F1923] border border-[#1E2D3D] px-3 py-2 text-xs text-white placeholder:text-[#8899A6] resize-none outline-none focus:border-[#FF6B35]"
                      />
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => updateReport(r.id, "investigating")}
                        disabled={updating}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#F4A261]/10 text-[#F4A261] text-xs font-medium hover:bg-[#F4A261]/20 cursor-pointer disabled:opacity-50"
                      >
                        <Clock size={12} /> En cours
                      </button>
                      <button
                        onClick={() => updateReport(r.id, "resolved")}
                        disabled={updating}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#6BC4A6]/10 text-[#6BC4A6] text-xs font-medium hover:bg-[#6BC4A6]/20 cursor-pointer disabled:opacity-50"
                      >
                        <CheckCircle size={12} /> Resoudre
                      </button>
                      <button
                        onClick={() => updateReport(r.id, "closed")}
                        disabled={updating}
                        className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#8899A6]/10 text-[#8899A6] text-xs font-medium hover:bg-[#8899A6]/20 cursor-pointer disabled:opacity-50"
                      >
                        <XCircle size={12} /> Fermer
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
