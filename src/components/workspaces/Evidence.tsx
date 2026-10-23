/* ============================================================================
 * TETHER EVIDENCE — Encrypted evidence vault and incident reports
 * ============================================================================ */

import { useState } from "react";
import { exportIncidentReport, generateIncidentReport, getEvents, getCommands, type IncidentReport } from "../../lib/core";
import { Card, SectionHeader, StatusPill } from "../ui";

export default function Evidence() {
  const [report, setReport] = useState<IncidentReport | null>(null);
  const [generating, setGenerating] = useState(false);

  const doGenerate = async () => {
    setGenerating(true);
    const r = await generateIncidentReport();
    setReport(r);
    setGenerating(false);
  };

  const doExport = () => {
    if (!report) return;
    const data = exportIncidentReport(report);
    const blob = new Blob([data], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `tether-incident-report-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const events = getEvents();
  const commands = getCommands();

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <SectionHeader
        number="EVIDENCE"
        title="Evidence Vault"
        subtitle="Encrypted storage for security events, incident reports, and owner-authorized files"
      />

      {/* Privacy notice */}
      <div className="mb-6 border-l-4 border-phos bg-phos/10 p-4">
        <p className="text-sm font-bold text-phos">🔒 Privacy-First Design</p>
        <ul className="mt-2 space-y-1 text-xs text-moss">
          <li>✓ Sensitive data encrypted locally using AES-256-GCM</li>
          <li>✓ Personal data never leaves your device without explicit authorization</li>
          <li>✓ No automatic upload of photos, messages, contacts, or location history</li>
          <li>✓ Explicit retention and deletion controls</li>
          <li>✓ Portable incident bundle with integrity hashes</li>
        </ul>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Incident report generator */}
        <Card title="INCIDENT REPORT GENERATOR">
          <p className="mb-3 text-xs text-moss">
            Generate a comprehensive incident report including device identity, security events, and command history.
          </p>
          <button
            onClick={doGenerate}
            disabled={generating}
            className="hard-btn w-full border border-signal bg-signal/10 px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest text-signal disabled:opacity-40"
          >
            {generating ? "Generating..." : "Generate Report"}
          </button>
          {report && (
            <div className="mt-4 space-y-3">
              <div className="border border-line bg-ink-900/50 p-3">
                <p className="mono-label text-moss">Report Summary</p>
                <p className="mt-1 text-xs text-fog">{report.summary}</p>
              </div>
              <button
                onClick={doExport}
                className="hard-btn w-full border border-phos bg-phos/10 px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest text-phos"
              >
                Export Report (JSON)
              </button>
            </div>
          )}
        </Card>

        {/* Evidence stats */}
        <Card title="EVIDENCE INVENTORY">
          <dl className="space-y-3">
            <div className="flex items-center justify-between border border-line bg-ink-900/50 p-3">
              <dt className="text-xs text-moss">Security Events</dt>
              <dd className="font-display text-xl font-bold text-fog">{events.length}</dd>
            </div>
            <div className="flex items-center justify-between border border-line bg-ink-900/50 p-3">
              <dt className="text-xs text-moss">Commands Issued</dt>
              <dd className="font-display text-xl font-bold text-fog">{commands.length}</dd>
            </div>
            <div className="flex items-center justify-between border border-line bg-ink-900/50 p-3">
              <dt className="text-xs text-moss">Critical Events</dt>
              <dd className="font-display text-xl font-bold text-ember">
                {events.filter((e) => e.severity === "critical").length}
              </dd>
            </div>
            <div className="flex items-center justify-between border border-line bg-ink-900/50 p-3">
              <dt className="text-xs text-moss">Storage</dt>
              <dd className="font-mono text-xs text-fog">Local (encrypted)</dd>
            </div>
          </dl>
        </Card>
      </div>

      {/* Report preview */}
      {report && (
        <div className="mt-6">
          <Card title="REPORT PREVIEW">
            <div className="max-h-[400px] overflow-y-auto">
              <pre className="whitespace-pre-wrap break-words font-mono text-[10px] leading-relaxed text-moss">
                {JSON.stringify(report, null, 2)}
              </pre>
            </div>
          </Card>
        </div>
      )}

      {/* Capabilities */}
      <div className="mt-6">
        <Card title="EVIDENCE COLLECTION CAPABILITIES">
          <div className="grid gap-2 sm:grid-cols-2">
            {[
              { label: "Security events", available: true, notes: "Local-first, encrypted" },
              { label: "Command history", available: true, notes: "All issued commands logged" },
              { label: "Device identity", available: true, notes: "IMEI, serial (encrypted)" },
              { label: "Location history", available: false, notes: "Requires native app" },
              { label: "App usage logs", available: false, notes: "Requires native app" },
              { label: "Network logs", available: false, notes: "Requires native app" },
              { label: "File backups", available: false, notes: "Requires explicit authorization" },
              { label: "Photo/media collection", available: false, notes: "Never automatic" },
            ].map((cap) => (
              <div key={cap.label} className="flex items-start gap-2 border border-line bg-ink-900/50 p-2">
                <span className={`mt-0.5 h-2 w-2 shrink-0 ${cap.available ? "bg-phos" : "bg-moss/40"}`} />
                <div>
                  <p className="text-xs text-fog">{cap.label}</p>
                  <p className="text-[10px] text-moss">{cap.notes}</p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
