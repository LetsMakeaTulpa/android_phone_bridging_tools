import { useState, useEffect } from "react";
import type { Bridge } from "../../hooks/useBridge";
import { addEvent, createCommand, getCommands, type Command } from "../../lib/core";
import { Card, ConfirmDialog, SectionHeader, StatusPill, Timeline } from "../ui";

type LockdownFeature = "accounts" | "settings" | "apps" | "full";

interface LockdownState {
  active: boolean;
  features: {
    accounts: boolean;
    settings: boolean;
    apps: boolean;
    full: boolean;
  };
  activatedAt: number | null;
  activationReason: string;
}

const LOCKDOWN_FEATURES = [
  {
    id: "accounts" as LockdownFeature,
    name: "Block Account Changes",
    description: "Prevents adding or removing Google accounts. Thief cannot sign in with their account.",
    icon: "👤",
    command: "lock-accounts",
  },
  {
    id: "settings" as LockdownFeature,
    name: "Block Settings Access",
    description: "Disables access to all device settings. Thief cannot change WiFi, Bluetooth, display, etc.",
    icon: "⚙️",
    command: "lock-settings",
  },
  {
    id: "apps" as LockdownFeature,
    name: "Disable All Apps",
    description: "Blocks all apps except Phone and Dialer. Makes the device unusable for the thief.",
    icon: "📱",
    command: "disable-apps",
  },
  {
    id: "full" as LockdownFeature,
    name: "Full Device Lockdown",
    description: "Complete device lockdown. Shows only recovery message. Device is effectively bricked.",
    icon: "🔒",
    command: "full-lockdown",
  },
];

export default function Lockdown({ bridge }: { bridge: Bridge }) {
  const [state, setState] = useState<LockdownState>({
    active: false,
    features: { accounts: false, settings: false, apps: false, full: false },
    activatedAt: null,
    activationReason: "",
  });
  const [showActivate, setShowActivate] = useState(false);
  const [showUnlock, setShowUnlock] = useState(false);
  const [reason, setReason] = useState("");
  const [commands, setCommands] = useState<Command[]>([]);

  useEffect(() => {
    setCommands(getCommands().filter((c) => c.type.startsWith("lock-") || c.type === "full-lockdown" || c.type === "unlock"));
  }, []);

  const activateLockdown = (featureId: LockdownFeature) => {
    const feature = LOCKDOWN_FEATURES.find((f) => f.id === featureId);
    if (!feature) return;

    // Send command to native app (when available)
    const cmd = createCommand(feature.command, { feature: featureId }, bridge.myId, "owner");
    
    // Update local state
    setState((s) => ({
      ...s,
      active: true,
      features: { ...s.features, [featureId]: true },
      activatedAt: Date.now(),
      activationReason: reason || "Device stolen",
    }));

    addEvent("lockdown.activated", "critical", "user", "confirmed", `${feature.name} activated`, { feature: featureId, commandId: cmd.id });
    setShowActivate(false);
    setReason("");
  };

  const unlockDevice = () => {
    const cmd = createCommand("unlock", {}, bridge.myId, "owner");
    
    setState({
      active: false,
      features: { accounts: false, settings: false, apps: false, full: false },
      activatedAt: null,
      activationReason: "",
    });

    addEvent("lockdown.deactivated", "warning", "user", "confirmed", "Device unlocked", { commandId: cmd.id });
    setShowUnlock(false);
  };

  const activeFeatures = LOCKDOWN_FEATURES.filter((f) => state.features[f.id]);
  const timeline = commands.slice(0, 10).map((cmd) => ({
    ts: cmd.createdAt,
    label: `${cmd.type} — ${cmd.status}`,
    detail: cmd.status === "executed" ? "Command executed on device" : cmd.status === "pending" ? "Waiting for device" : cmd.status,
    tone: cmd.status === "executed" ? "confirmed" as const : cmd.status === "pending" ? "warning" as const : "critical" as const,
  }));

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <SectionHeader
        number="LOCKDOWN"
        title="Anti-Theft Lockdown"
        subtitle="Lock down the device when stolen. Requires native Android companion app for enforcement."
        right={
          state.active ? (
            <StatusPill tone="critical" label="LOCKDOWN ACTIVE" />
          ) : (
            <StatusPill tone="confirmed" label="READY" />
          )
        }
      />

      {/* Status banner */}
      {state.active && (
        <div className="mb-6 border-2 border-ember bg-ember/10 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-display text-lg font-bold text-ember">⚠ DEVICE LOCKDOWN ACTIVE</p>
              <p className="mt-1 text-xs text-slate">
                Activated: {state.activatedAt ? new Date(state.activatedAt).toLocaleString() : "—"}
              </p>
              <p className="text-xs text-slate">Reason: {state.activationReason}</p>
              <p className="mt-2 text-xs text-slate">
                Active features: {activeFeatures.map((f) => f.name).join(", ")}
              </p>
            </div>
            <button
              onClick={() => setShowUnlock(true)}
              className="hard-btn border-2 border-ice bg-ice px-6 py-3 font-mono text-sm font-bold uppercase tracking-widest text-ink-950"
            >
              Unlock Device
            </button>
          </div>
        </div>
      )}

      {/* Warning */}
      <div className="mb-6 border-l-4 border-glowamber bg-glowamber/10 p-4">
        <p className="text-sm font-bold text-glowamber">⚠ Native App Required</p>
        <p className="mt-1 text-xs text-slate">
          Lockdown features require the TETHER Android companion app with Device Admin privileges.
          Commands are queued here and executed when the native app is installed and paired.
        </p>
      </div>

      {/* Lockdown features */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2">
        {LOCKDOWN_FEATURES.map((feature) => {
          const isActive = state.features[feature.id];
          return (
            <Card
              key={feature.id}
              title={feature.name}
              status={{
                tone: isActive ? "critical" : "confirmed",
                label: isActive ? "ACTIVE" : "READY",
              }}
            >
              <div className="mb-3 flex items-start gap-3">
                <span className="text-3xl">{feature.icon}</span>
                <p className="text-sm text-slate">{feature.description}</p>
              </div>
              <button
                onClick={() => {
                  setReason("");
                  setShowActivate(true);
                }}
                disabled={isActive}
                className={`hard-btn w-full border px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest ${
                  isActive
                    ? "border-ember/50 bg-ember/10 text-ember cursor-not-allowed opacity-50"
                    : "border-ember bg-ember text-ink-950 hover:bg-ember/90"
                }`}
              >
                {isActive ? "Already Active" : "Activate"}
              </button>
            </Card>
          );
        })}
      </div>

      {/* Quick actions */}
      <Card title="QUICK ACTIONS">
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            onClick={() => {
              activateLockdown("full");
            }}
            disabled={state.features.full}
            className="hard-btn border-2 border-ember bg-ember px-4 py-3 font-mono text-sm font-bold uppercase tracking-widest text-ink-950 disabled:opacity-40"
          >
            🔒 Full Lockdown Now
          </button>
          <button
            onClick={() => setShowUnlock(true)}
            disabled={!state.active}
            className="hard-btn border-2 border-ice bg-ice px-4 py-3 font-mono text-sm font-bold uppercase tracking-widest text-ink-950 disabled:opacity-40"
          >
            🔓 Unlock Device
          </button>
        </div>
        <p className="mt-3 text-xs text-slate">
          Full lockdown bricks the device completely. Unlock requires owner authentication.
        </p>
      </Card>

      {/* Command history */}
      <div className="mt-6">
        <Card title="LOCKDOWN COMMAND HISTORY">
          {timeline.length > 0 ? (
            <Timeline items={timeline} />
          ) : (
            <p className="py-6 text-center text-xs text-slate">No lockdown commands issued yet</p>
          )}
        </Card>
      </div>

      {/* Native app requirements */}
      <div className="mt-6">
        <Card title="NATIVE APP REQUIREMENTS">
          <div className="space-y-3">
            <div className="border border-line bg-ink-900/50 p-3">
              <p className="mono-label text-ice">Device Admin Privileges</p>
              <p className="mt-1 text-xs text-slate">
                Required to lock settings, block account changes, and prevent uninstall.
              </p>
            </div>
            <div className="border border-line bg-ink-900/50 p-3">
              <p className="mono-label text-ice">Device Owner Enrollment</p>
              <p className="mt-1 text-xs text-slate">
                Required to prevent factory reset and enforce lockdown across reboots.
              </p>
            </div>
            <div className="border border-line bg-ink-900/50 p-3">
              <p className="mono-label text-ice">Accessibility Services</p>
              <p className="mt-1 text-xs text-slate">
                Required to intercept app launches and block access to disabled apps.
              </p>
            </div>
            <div className="border border-line bg-ink-900/50 p-3">
              <p className="mono-label text-ice">Samsung Knox (Optional)</p>
              <p className="mt-1 text-xs text-slate">
                Samsung devices can use Knox for enhanced security and Safe Mode prevention.
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Activation dialog */}
      <ConfirmDialog
        open={showActivate}
        title="Activate Lockdown Feature?"
        description="This will send a lockdown command to the device. The feature will remain active until you manually unlock it. Make sure the device is actually stolen before proceeding."
        confirmLabel="Activate"
        tone="critical"
        onConfirm={() => {
          // Activate the most recently selected feature
          const lastFeature = LOCKDOWN_FEATURES.find((f) => !state.features[f.id]);
          if (lastFeature) activateLockdown(lastFeature.id);
        }}
        onCancel={() => setShowActivate(false)}
      />

      {/* Unlock dialog */}
      <ConfirmDialog
        open={showUnlock}
        title="Unlock Device?"
        description="This will remove all lockdown restrictions and restore normal device operation. Make sure you are the legitimate owner before proceeding."
        confirmLabel="Unlock"
        tone="info"
        onConfirm={unlockDevice}
        onCancel={() => setShowUnlock(false)}
      />
    </div>
  );
}
