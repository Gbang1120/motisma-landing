"use client";

import { useEffect, useState, useCallback } from "react";
import { ScrollText, ChevronLeft, ChevronRight, Filter } from "lucide-react";

interface AuditEntry {
  id: number;
  user_id: string | null;
  action: string;
  resource_type: string | null;
  resource_id: string | null;
  details: Record<string, unknown> | null;
  ip_address: string | null;
  user_agent: string | null;
  created_at: string;
  username?: string;
}

const ACTION_COLORS: Record<string, string> = {
  ban_user: "#E76F6F",
  unban_user: "#6BC4A6",
  elo_update: "#9B7FC7",
  match_review: "#F4A261",
  deck_validate: "#5B8DEF",
};

export default function AuditPage() {
  const [entries, setEntries] = useState<AuditEntry[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [actionFilter, setActionFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const fetchAudit = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: String(page) });
    if (actionFilter !== "all") params.set("action", actionFilter);
    const res = await fetch(`/api/admin/audit?${params}`);
    const data = await res.json();
    setEntries(data.entries || []);
    setTotal(data.total || 0);
    setLoading(false);
  }, [page, actionFilter]);

  useEffect(() => {
    fetchAudit();
  }, [fetchAudit]);

  const totalPages = Math.ceil(total / 50);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-white flex items-center gap-3">
        <ScrollText size={24} className="text-[#F4A261]" />
        Journal d&apos;audit
      </h1>

      {/* Filters */}
      <div className="flex items-center gap-2 flex-wrap">
        <Filter size={14} className="text-[#8899A6]" />
        {["all", "elo_update", "ban_user", "unban_user", "match_review", "deck_validate"].map((a) => (
          <button
            key={a}
            onClick={() => { setActionFilter(a); setPage(1); }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              actionFilter === a
                ? "bg-[#FF6B35] text-white"
                : "bg-[#1A2634] border border-[#1E2D3D] text-[#8899A6] hover:text-white"
            }`}
          >
            {a === "all" ? "Tous" : a.replace(/_/g, " ")}
          </button>
        ))}
        <span className="text-xs text-[#8899A6] ml-auto">{total} entree{total !== 1 ? "s" : ""}</span>
      </div>

      {/* Log entries */}
      <div className="rounded-xl border border-[#1E2D3D] bg-[#1A2634] overflow-hidden">
        <div className="divide-y divide-[#1E2D3D]">
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="px-5 py-4">
                <div className="h-4 rounded bg-[#0F1923] animate-pulse" />
              </div>
            ))
          ) : entries.length === 0 ? (
            <div className="px-5 py-16 text-center text-[#8899A6]">
              Aucune entree dans le journal
            </div>
          ) : (
            entries.map((entry) => (
              <div
                key={entry.id}
                className="px-5 py-3 hover:bg-[#0F1923] transition-colors cursor-pointer"
                onClick={() => setExpandedId(expandedId === entry.id ? null : entry.id)}
              >
                <div className="flex items-center gap-3">
                  <span
                    className="shrink-0 w-2 h-2 rounded-full"
                    style={{ backgroundColor: ACTION_COLORS[entry.action] || "#8899A6" }}
                  />
                  <span
                    className="rounded px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                    style={{
                      color: ACTION_COLORS[entry.action] || "#8899A6",
                      backgroundColor: (ACTION_COLORS[entry.action] || "#8899A6") + "15",
                    }}
                  >
                    {entry.action}
                  </span>
                  {entry.resource_type && (
                    <span className="text-[10px] text-[#8899A6]">
                      {entry.resource_type}
                      {entry.resource_id && (
                        <code className="ml-1 text-[#9B7FC7]">{entry.resource_id.slice(0, 8)}</code>
                      )}
                    </span>
                  )}
                  {entry.username && (
                    <span className="text-xs text-white">@{entry.username}</span>
                  )}
                  <span className="text-[10px] text-[#8899A6] ml-auto shrink-0">
                    {new Date(entry.created_at).toLocaleString("fr-FR")}
                  </span>
                </div>

                {expandedId === entry.id && entry.details && (
                  <div className="mt-3 ml-5 p-3 rounded-lg bg-[#0B1219] border border-[#1E2D3D]">
                    <pre className="text-[11px] text-[#8899A6] font-mono whitespace-pre-wrap overflow-x-auto">
                      {JSON.stringify(entry.details, null, 2)}
                    </pre>
                    {entry.ip_address && (
                      <p className="mt-2 text-[10px] text-[#8899A6]">
                        IP: <code>{entry.ip_address}</code>
                      </p>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>

        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-[#1E2D3D]">
            <p className="text-xs text-[#8899A6]">Page {page} / {totalPages}</p>
            <div className="flex gap-1">
              <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="p-1.5 rounded-lg bg-[#0F1923] text-[#8899A6] hover:text-white disabled:opacity-30 cursor-pointer">
                <ChevronLeft size={16} />
              </button>
              <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="p-1.5 rounded-lg bg-[#0F1923] text-[#8899A6] hover:text-white disabled:opacity-30 cursor-pointer">
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
