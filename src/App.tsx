import { useEffect, useState, useCallback } from "react";
import Background from "./components/Background";
import HelpCenter from "./components/HelpCenter";
import Onboarding from "./components/Onboarding";
import ReviewBrief from "./components/ReviewBrief";
import Toasts from "./components/Toasts";
import CommandPalette from "./components/CommandPalette";
import QuickActions from "./components/QuickActions";
import NotificationProvider, { notify } from "./components/NotificationProvider";
import ErrorBoundary from "./components/ErrorBoundary";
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
import Lockdown from "./components/workspaces/Lockdown";

type WorkspaceId = "overview" | "guard" | "recovery" | "device" | "investigate" | "evidence" | "settings" | "lockdown";

const WORKSPACES: Array<{ id: WorkspaceId; label: string; short: string }> = [
  { id: "overview", label: "Overview", short: "OVR" },
  { id: "guard", label: "Guard", short: "GRD" },
  { id: "recovery", label: "Recovery", short: "REC" },
  { id: "lockdown", label: "Lockdown", short: "LKD" },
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
    <span className="font-mono text-[11px] tracking-widest text-slate">
      {now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
    </span>
  );
}

export default function App() {
  const bridge = useBridge();
  const [workspace, setWorkspace] = useState<WorkspaceId>("overview");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  // Check if onboarding has been completed
  useEffect(() => {
    const onboardingComplete = localStorage.getItem("tether:onboarding-complete");
    if (!onboardingComplete) {
      setShowOnboarding(true);
    }
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + K for command palette
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen(true);
      }
      // Number keys for workspace navigation (when not in input)
      if (!e.metaKey && !e.ctrlKey && !e.altKey && document.activeElement?.tagName !== 'INPUT' && document.activeElement?.tagName !== 'TEXTAREA') {
        const num = parseInt(e.key);
        if (num >= 1 && num <= 8) {
          const ws = WORKSPACES[num - 1];
          if (ws) {
            setWorkspace(ws.id);
            notify({ type: 'info', title: `Navigated to ${ws.label}` });
          }
        }
      }
      // Escape to close modals
      if (e.key === 'Escape') {
        setCommandPaletteOpen(false);
        setHelpOpen(false);
        setReviewOpen(false);
        setMobileNavOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Export all data
  const handleExport = useCallback(() => {
    const data = {
      events: JSON.parse(localStorage.getItem('tether:events') || '[]'),
      commands: JSON.parse(localStorage.getItem('tether:commands') || '[]'),
      identity: localStorage.getItem('tether:identity'),
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tether-full-export-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    notify({ type: 'success', title: 'Data exported successfully' });
  }, []);

  const completeOnboarding = () => {
    localStorage.setItem("tether:onboarding-complete", "true");
    setShowOnboarding(false);
    addEvent("onboarding.completed", "info", "user", "confirmed", "Onboarding completed");
  };

  // Expire old commands periodically
  useEffect(() => {
    const interval = setInterval(expireOldCommands, 30000);
    return () => clearInterval(interval);
  }, []);

  // Log connection state changes
  useEffect(() => {
    if (bridge.status === "linked") {
      addEvent("connection.linked", "info", "system", "confirmed", "Device paired successfully");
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
      case "lockdown":
        return <Lockdown bridge={bridge} />;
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
              <span className="flex h-7 w-7 items-center justify-center bg-ice text-ink-950">
                <IconBolt size={16} />
              </span>
              <div>
                <span className="font-display text-lg font-extrabold tracking-tight">TETHER</span>
                <span className="mono-label ml-2 hidden text-slate/70 sm:inline">/ security console</span>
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
                      ? "border border-ice bg-ice/10 text-ice"
                      : "text-slate hover:text-fog"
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
                  bridge.status === "linked" ? "text-ice" : bridge.status === "error" ? "text-ember" : "text-slate"
                }`}
              >
                <span className={`h-1.5 w-1.5 ${bridge.status === "linked" ? "bg-ice" : bridge.status === "error" ? "bg-ember" : "bg-glowamber animate-ledblink"}`} />
                {STATUS_WORD[bridge.status]}
              </span>
              <button
                onClick={() => setCommandPaletteOpen(true)}
                className="hidden md:flex items-center gap-1.5 border border-line bg-ink-850 px-2.5 py-1.5 font-mono text-[10px] text-slate hover:border-ice hover:text-ice transition-colors"
                title="Command palette (Ctrl+K)"
              >
                <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8" />
                  <path d="m21 21-4.35-4.35" />
                </svg>
                <span className="hidden lg:inline">Search</span>
                <kbd className="hidden lg:inline-flex px-1 text-[9px] bg-ink-800 border border-line rounded">⌘K</kbd>
              </button>
              <button
                onClick={() => setHelpOpen(true)}
                className="flex items-center gap-1.5 border border-ice bg-ice/10 px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-ice transition-colors hover:bg-ice hover:text-ink-950"
                title="Help & guides"
              >
                <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01" />
                </svg>
                <span className="hidden sm:inline">Help</span>
              </button>
              <button
                onClick={() => setReviewOpen(true)}
                className="flex items-center gap-1.5 border border-signal bg-signal/10 px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-signal transition-colors hover:bg-signal hover:text-ink-950"
                title="Open the review brief"
              >
                <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M4 4h16v16H4z" />
                  <path d="M8 8h8M8 12h8M8 16h5" />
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
                    workspace === ws.id ? "border-l-2 border-ice bg-ice/10 text-ice" : "text-slate hover:bg-ink-800"
                  }`}
                >
                  <span className="mr-2 text-slate/50">{ws.short}</span>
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
                <p className="mt-1 font-mono text-[10px] text-slate">
                  Device defense & recovery console · v2.0
                </p>
              </div>
              <div className="font-mono text-[10px] text-slate">
                <p>WebRTC · PeerJS · AES-256-GCM</p>
                <p>Local-first · Privacy-first</p>
              </div>
            </div>
            <div className="mt-6 border-t border-line pt-4">
              <p className="text-center font-mono text-[10px] text-slate/60">
                ⚠ Browser pages cannot access Android system settings. For full device defense, a native Android companion app is required.
              </p>
            </div>
          </div>
        </footer>
      </div>
      {showOnboarding && <Onboarding onComplete={completeOnboarding} />}
      {helpOpen && <HelpCenter onClose={() => setHelpOpen(false)} />}
      <ReviewBrief open={reviewOpen} onClose={() => setReviewOpen(false)} />
      <CommandPalette
        isOpen={commandPaletteOpen}
        onClose={() => setCommandPaletteOpen(false)}
        onNavigate={(ws) => {
          setWorkspace(ws as WorkspaceId);
          setCommandPaletteOpen(false);
          notify({ type: 'info', title: `Navigated to ${ws}` });
        }}
      />
      <QuickActions
        onNavigate={(ws) => setWorkspace(ws as WorkspaceId)}
        onExport={handleExport}
        onLockdown={() => setWorkspace('lockdown')}
      />
      <Toasts />
    </div>
  );
}
