import { useEffect, useState } from "react";
import Background from "./components/Background";
import ReviewBrief from "./components/ReviewBrief";
import Toasts from "./components/Toasts";
import { useBridge, type LinkStatus } from "./hooks/useBridge";
import { addEvent, expireOldCommands } from "./lib/core";
import { IconBolt } from "./components/icons";

// Workspaces
import Overview from "./components/workspaces/Overview";
import Guard from "./components/workspaces/Guard";
import Recovery from "./components/workspaces/Recovery";
import Device from "./components/workspaces/Device";
import Investigate from "./components/workspaces/Investigate";
import Evidence from "./components/workspaces/Evidence";
import Settings from "./components/workspaces/Settings";

type WorkspaceId = "overview" | "guard" | "recovery" | "device" | "investigate" | "evidence" | "settings";

const WORKSPACES: Array<{ id: WorkspaceId; label: string; short: string }> = [
  { id: "overview", label: "Overview", short: "OVR" },
  { id: "guard", label: "Guard", short: "GRD" },
  { id: "recovery", label: "Recovery", short: "REC" },
  { id: "device", label: "Device", short: "DEV" },
  { id: "investigate", label: "Investigate", short: "INV" },
  { id: "evidence", label: "Evidence", short: "EVD" },
  { id: "settings", label: "Settings", short: "SET" },
];

const STATUS_WORD: Record<LinkStatus, string> = {
  boot: "BOOTING",
  ready: "ON AIR",
  connecting: "HANDSHAKE",
  linked: "LINKED",
  error: "SIGNAL LOST",
};

function Clock() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(t);
  }, []);
  return (
    <span className="font-mono text-[11px] tracking-widest text-moss">
      {now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
    </span>
  );
}

export default function App() {
  const bridge = useBridge();
  const [workspace, setWorkspace] = useState<WorkspaceId>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);

  // Expire old commands periodically
  useEffect(() => {
    const interval = setInterval(expireOldCommands, 30000);
    return () => clearInterval(interval);
  }, []);

  // Log connection state changes
  useEffect(() => {
    if (bridge.status === "linked") {
      addEvent("connection.linked", "info", "system", "confirmed", "Device paired successfully");
    } else if (bridge.status === "ready" && bridge.peerInfo === null) {
      // Only log if we were previously linked
    }
  }, [bridge.status]);

  const renderWorkspace = () => {
    switch (workspace) {
      case "overview":
        return <Overview bridge={bridge} />;
      case "guard":
        return <Guard />;
      case "recovery":
        return <Recovery bridge={bridge} />;
      case "device":
        return <Device bridge={bridge} />;
      case "investigate":
        return <Investigate />;
      case "evidence":
        return <Evidence />;
      case "settings":
        return <Settings />;
    }
  };

  return (
    <div className="relative min-h-screen">
      <Background status={bridge.status} />
      <div className="relative z-10">
        {/* Top bar */}
        <header className="sticky top-0 z-40 border-b border-line bg-ink-900/90 backdrop-blur-md">
          <div className="mx-auto flex h-14 w-full items-center justify-between gap-3 px-4 sm:px-6">
            <div className="flex items-center gap-3">
              <span className="flex h-7 w-7 items-center justify-center bg-signal text-ink-950">
                <IconBolt size={16} />
              </span>
              <div>
                <span className="font-display text-lg font-extrabold tracking-tight">TETHER</span>
                <span className="mono-label ml-2 hidden text-moss/70 sm:inline">/ security console</span>
              </div>
            </div>

            {/* Desktop nav */}
            <nav className="hidden items-center gap-1 md:flex">
              {WORKSPACES.map((ws) => (
                <button
                  key={ws.id}
                  onClick={() => setWorkspace(ws.id)}
                  className={`px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest transition-colors ${
                    workspace === ws.id
                      ? "border border-signal bg-signal/10 text-signal"
                      : "text-moss hover:text-fog"
                  }`}
                >
                  {ws.label}
                </button>
              ))}
            </nav>

            <div className="flex items-center gap-3">
              <span className="hidden sm:block"><Clock /></span>
              <span
                className={`mono-label hidden items-center gap-1.5 lg:flex ${
                  bridge.status === "linked" ? "text-phos" : bridge.status === "error" ? "text-ember" : "text-moss"
                }`}
              >
                <span className={`h-1.5 w-1.5 ${bridge.status === "linked" ? "bg-phos" : bridge.status === "error" ? "bg-ember" : "bg-glowamber animate-ledblink"}`} />
                {STATUS_WORD[bridge.status]}
              </span>
              <button
                onClick={() => setReviewOpen(true)}
                className="flex items-center gap-1.5 border border-signal bg-signal/10 px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-signal transition-colors hover:bg-signal hover:text-ink-950"
                title="Open the review brief"
              >
                <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                </svg>
                <span className="hidden sm:inline">Review</span>
              </button>

              {/* Mobile menu button */}
              <button
                onClick={() => setMobileNavOpen(!mobileNavOpen)}
                className="flex h-8 w-8 items-center justify-center border border-line md:hidden"
                aria-label="Toggle navigation"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  {mobileNavOpen ? <path d="M18 6 6 18M6 6l12 12" /> : <path d="M3 12h18M3 6h18M3 18h18" />}
                </svg>
              </button>
            </div>
          </div>

          {/* Mobile nav */}
          {mobileNavOpen && (
            <nav className="border-t border-line bg-ink-900 md:hidden">
              {WORKSPACES.map((ws) => (
                <button
                  key={ws.id}
                  onClick={() => {
                    setWorkspace(ws.id);
                    setMobileNavOpen(false);
                  }}
                  className={`block w-full px-4 py-3 text-left font-mono text-xs uppercase tracking-widest ${
                    workspace === ws.id ? "border-l-2 border-signal bg-signal/10 text-signal" : "text-moss hover:bg-ink-800"
                  }`}
                >
                  <span className="mr-2 text-moss/50">{ws.short}</span>
                  {ws.label}
                </button>
              ))}
            </nav>
          )}
        </header>

        {/* Main content */}
        <main className="py-8">
          {renderWorkspace()}
        </main>

        {/* Footer */}
        <footer className="border-t border-line bg-ink-950/70 py-8">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="font-display text-2xl font-extrabold text-ink-700">TETHER</p>
                <p className="mt-1 font-mono text-[10px] text-moss">
                  Device defense & recovery console · v2.0
                </p>
              </div>
              <div className="font-mono text-[10px] text-moss">
                <p>WebRTC · PeerJS · AES-256-GCM</p>
                <p>Local-first · Privacy-first</p>
              </div>
            </div>
            <div className="mt-6 border-t border-line pt-4">
              <p className="text-center font-mono text-[10px] text-moss/60">
                ⚠ Browser pages cannot access Android system settings. For full device defense, a native Android companion app is required.
              </p>
            </div>
          </div>
        </footer>
      </div>
      <ReviewBrief open={reviewOpen} onClose={() => setReviewOpen(false)} />
      <Toasts />
    </div>
  );
}
