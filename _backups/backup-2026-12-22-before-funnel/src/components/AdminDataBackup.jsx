import React, { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Database, Download, Loader2, Check } from "lucide-react";

// Every table that holds this app's records.
const TABLES = [
  "Analysis",
  "TarotReading",
  "Community",
  "Thread",
  "Reply",
  "DirectMessage",
  "Notification",
  "Entitlement",
  "SupportMessage",
  "DailyBrief",
  "User",
];

const PAGE = 500;
const MAX_PAGES = 60;

// One table, read a page at a time so a long table (the analysis history
// especially) comes out whole instead of cut off at the first page.
async function readTable(name) {
  const entity = base44.entities[name];
  if (!entity) return [];

  // Members are not paginated — one call returns the list.
  if (name === "User") {
    const rows = await entity.list();
    return Array.isArray(rows) ? rows : rows?.items || [];
  }

  const rows = [];
  let cursor;
  for (let page = 0; page < MAX_PAGES; page += 1) {
    const res = await entity.list({
      sort: "-created_date",
      limit: PAGE,
      ...(cursor ? { cursor } : {}),
    });
    const items = Array.isArray(res) ? res : res?.items || [];
    rows.push(...items);
    if (!res?.has_more || !res?.next_cursor) break;
    cursor = res.next_cursor;
  }
  return rows;
}

/**
 * Owner-only: save a copy of the app's records to this device as one file.
 * Covers every table the app lets the owner read.
 */
export default function AdminDataBackup() {
  const [busy, setBusy] = useState(false);
  const [counts, setCounts] = useState(null);
  const [error, setError] = useState("");

  const download = async () => {
    setBusy(true);
    setError("");
    setCounts(null);
    try {
      const tables = {};
      const tally = {};
      for (const name of TABLES) {
        const rows = await readTable(name);
        tables[name] = rows;
        tally[name] = rows.length;
      }

      const exportedAt = new Date().toISOString();
      const payload = {
        app: "Lies Buster",
        exported_at: exportedAt,
        record_counts: tally,
        tables,
      };

      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `lies-buster-backup-${exportedAt.slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);

      setCounts(tally);
    } catch (e) {
      setError(e?.response?.data?.error || e?.message || "The copy could not be made.");
    }
    setBusy(false);
  };

  const total = counts ? Object.values(counts).reduce((a, b) => a + b, 0) : 0;

  return (
    <div className="bg-white rounded-xl p-4 shadow-sm border border-slate-100 mb-6">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-lg bg-slate-100 flex items-center justify-center shrink-0">
          <Database className="w-4 h-4 text-slate-600" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-slate-900">Back up the data</p>
          <p className="text-xs text-slate-500 mt-0.5">
            Saves every record the app lets you read — analyses, readings, community, members and
            entitlements — as one file on this device. Keep it somewhere safe.
          </p>

          <Button onClick={download} disabled={busy} size="sm" className="mt-3">
            {busy ? (
              <Loader2 className="w-4 h-4 mr-1.5 animate-spin" />
            ) : (
              <Download className="w-4 h-4 mr-1.5" />
            )}
            {busy ? "Gathering the records…" : "Download the copy"}
          </Button>

          {counts && (
            <div className="mt-3">
              <p className="flex items-center gap-1.5 text-xs text-emerald-600">
                <Check className="w-3.5 h-3.5" /> Saved {total} records
              </p>
              <p className="text-[11px] text-slate-400 mt-1">
                {Object.entries(counts)
                  .filter(([, n]) => n > 0)
                  .map(([name, n]) => `${name} ${n}`)
                  .join(" · ")}
              </p>
            </div>
          )}

          {error && <p className="text-xs text-rose-600 mt-3">{error}</p>}
        </div>
      </div>
    </div>
  );
}