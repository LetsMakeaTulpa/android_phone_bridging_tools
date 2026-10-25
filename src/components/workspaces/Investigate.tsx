import { useState } from "react";
import { clearEvents, exportEvents, getEvents, type SecurityEvent } from "../../lib/core";
import { Card, ConfirmDialog, SectionHeader, StatusPill, TabBar } from "../ui";

export default function Investigate() {
  const [events, setEvents] = useState<SecurityEvent[]>(getEvents());
  const [filter, setFilter] = useState<"all" | "critical" | "warning" | "info">("all");
  const [search, setSearch] = useState("");
  const [showClear, setShowClear] = useState(false);
  const [view, setView] = useState<"list" | "timeline">("list");

  const filtered = events.filter((e) => {
    if (filter !== "all" && e.severity !== filter) return false;
    if (search && !e.type.toLowerCase().includes(search.toLowerCase()) && !e.details.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const criticalCount = events.filter((e) => e.severity === "critical").length;
  const warningCount = events.filter((e) => e.severity === "warning").length;

  const doExport = () => {
    const data = exportEvents();
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tether-events-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const doClear = () => {
    clearEvents();
    setEvents([]);
    setShowClear(false);
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <SectionHeader
        number="INVESTIGATE"
        title="Security Event Ledger"
        subtitle="Local-first record of security events, commands, and system observations"
        right={
          <div className="flex items-center gap-2">
            <StatusPill tone="critical" label={`${criticalCount} CRITICAL`} size="xs" />
            <StatusPill tone="warning" label={`${warningCount} WARNINGS`} size="xs" />
          </div>
        }
      />

      <div className="mb-6 border-l-4 border-glowamber bg-glowamber/10 p-4">
        <p className="text-sm font-bold text-glowamber">⚠ Limited Visibility</p>
        <p className="mt-1 text-xs text-slate">
          This ledger records events observable from the browser: pairing, commands, connection changes.
          It cannot observe Android system events, app launches, or OS-level changes without a native companion app.
        </p>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <TabBar
          tabs={[{ id: "list", label: "List" }, { id: "timeline", label: "Timeline" }]}
          active={view}
          onChange={(v) => setView(v as "list" | "timeline")}
        />
        <div className="flex-1" />
        <input
          type="text"
          placeholder="Search events..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="border border-line bg-ink-900 px-3 py-2 font-mono text-xs text-fog focus:border-ice focus:outline-none"
        />
        <select
          value={filter}
          onChange={(e) => setFilter(e.target.value as typeof filter)}
          className="border border-line bg-ink-900 px-3 py-2 font-mono text-xs text-fog focus:border-ice focus:outline-none"
        >
          <option value="all">All severities</option>
          <option value="critical">Critical only</option>
          <option value="warning">Warnings only</option>
          <option value="info">Info only</option>
        </select>
        <button onClick={doExport} className="hard-btn border border-ice bg-ice/10 px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-ice">
          Export JSON
        </button>
        <button onClick={() => setShowClear(true)} className="hard-btn border border-ember/50 px-3 py-2 font-mono text-[10px] uppercase tracking-widest text-ember">
          Clear All
        </button>
      </div>

      <Card title={`EVENTS (${filtered.length})`}>
        {filtered.length === 0 ? (
          <p className="py-10 text-center text-xs text-slate">No events match your filter</p>
        ) : view === "list" ? (
          <div className="max-h-[600px] overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-ink-900">
                <tr className="border-b border-line">
                  <th className="p-2 font-mono text-slate">Time</th>
                  <th className="p-2 font-mono text-slate">Type</th>
                  <th className="p-2 font-mono text-slate">Severity</th>
                  <th className="p-2 font-mono text-slate">Source</th>
                  <th className="p-2 font-mono text-slate">Details</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((e) => (
                  <tr key={e.id} className="border-b border-line/50 hover:bg-ink-800/50">
                    <td className="p-2 font-mono text-[10px] text-slate/70">{new Date(e.ts).toLocaleString()}</td>
                    <td className="p-2 font-mono text-fog">{e.type}</td>
                    <td className="p-2">
                      <StatusPill tone={e.severity === "critical" ? "critical" : e.severity === "warning" ? "warning" : "confirmed"} label={e.severity.toUpperCase()} size="xs" />
                    </td>
                    <td className="p-2 font-mono text-slate">{e.source}</td>
                    <td className="p-2 text-fog/80">{e.details}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <ol className="relative space-y-0 border-l-2 border-line pl-6">
            {filtered.map((e) => (
              <li key={e.id} className="relative py-3">
                <span className={`absolute -left-[30px] top-4 h-3 w-3 border-2 border-ink-900 ${
                  e.severity === "critical" ? "bg-ember" : e.severity === "warning" ? "bg-glowamber" : "bg-ice"
                }`} />
                <p className="font-mono text-[10px] text-slate/60">{new Date(e.ts).toLocaleString()}</p>
                <p className="text-sm font-medium text-fog">{e.type}</p>
                <p className="mt-0.5 text-xs text-slate">{e.details}</p>
                <div className="mt-1 flex gap-2">
                  <StatusPill tone={e.severity === "critical" ? "critical" : e.severity === "warning" ? "warning" : "confirmed"} label={e.severity} size="xs" />
                  <span className="font-mono text-[10px] text-slate">{e.source} · {e.confidence}</span>
                </div>
              </li>
            ))}
          </ol>
        )}
      </Card>

      <ConfirmDialog
        open={showClear}
        title="Clear all events?"
        description="This will permanently delete all security events from the local ledger. This cannot be undone."
        confirmLabel="Clear All"
        tone="critical"
        onConfirm={doClear}
        onCancel={() => setShowClear(false)}
      />
    </div>
  );
}
