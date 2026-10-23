/* ============================================================================
 * TETHER RECOVERY — Stolen device response workflow
 * ============================================================================ */

import { useState } from "react";
import type { Bridge } from "../../hooks/useBridge";
import { addEvent, createCommand, getIdentity, type DeviceIdentity } from "../../lib/core";
import { playAlertSound } from "../../hooks/useSensors";
import { Card, ConfirmDialog, ExternalLink, SectionHeader, StatusPill, Timeline } from "../ui";

interface RecoveryState {
  incidentActive: boolean;
  incidentTime: number | null;
  lastKnownStatus: string;
  stepsCompleted: string[];
}

export default function Recovery({ bridge }: { bridge: Bridge }) {
  const [state, setState] = useState<RecoveryState>({
    incidentActive: false,
    incidentTime: null,
    lastKnownStatus: "",
    stepsCompleted: [],
  });
  const [showConfirm, setShowConfirm] = useState(false);
  const [identity, setIdentity] = useState<DeviceIdentity | null>(null);

  useState(() => {
    getIdentity().then(setIdentity);
  });

  const startIncident = () => {
    setState({
      incidentActive: true,
      incidentTime: Date.now(),
      lastKnownStatus: bridge.status === "linked" ? "Device was connected" : "Device was offline",
      stepsCompleted: [],
    });
    addEvent("recovery.incident.started", "critical", "user", "confirmed", "Recovery incident initiated");
  };

  const completeStep = (stepId: string) => {
    setState((s) => ({
      ...s,
      stepsCompleted: [...s.stepsCompleted, stepId],
    }));
    addEvent("recovery.step.completed", "info", "user", "confirmed", `Step completed: ${stepId}`);
  };

  const sendAlert = () => {
    if (bridge.status !== "linked") return;
    playAlertSound("alarm");
    const cmd = createCommand("audio-alert", { type: "alarm" }, bridge.myId, "owner");
    addEvent("recovery.alert.sent", "warning", "user", "confirmed", "Audible alert sent", { commandId: cmd.id });
  };

  const sendRecoveryMessage = () => {
    if (bridge.status !== "linked" || !identity?.recoveryMessage) return;
    const cmd = createCommand("recovery-message", { message: identity.recoveryMessage }, bridge.myId, "owner");
    addEvent("recovery.message.sent", "warning", "user", "confirmed", "Recovery message sent", { commandId: cmd.id });
  };

  const steps = [
    { id: "mark-lost", label: "Mark device as lost", description: "Initiate recovery incident" },
    { id: "locate", label: "Attempt location refresh", description: "Request last known location" },
    { id: "alert", label: "Send audible alert", description: "Play alarm on device (if reachable)" },
    { id: "message", label: "Display recovery message", description: "Show message on lock screen (if reachable)" },
    { id: "find-hub", label: "Open Google Find Hub", description: "Locate, lock, or erase via Google" },
    { id: "secure-account", label: "Secure Google account", description: "Change password, revoke sessions" },
    { id: "secure-email", label: "Secure email accounts", description: "Change passwords, enable 2FA" },
    { id: "secure-financial", label: "Secure financial accounts", description: "Contact banks, freeze cards" },
    { id: "contact-carrier", label: "Contact carrier", description: "Suspend SIM, block device" },
    { id: "report-police", label: "Report to police", description: "File theft report with IMEI" },
    { id: "replace-sim", label: "Replace SIM card", description: "Get new SIM from carrier" },
    { id: "restore-backup", label: "Restore from backup", description: "Set up replacement device" },
  ];

  const timeline = state.incidentActive
    ? [
        { ts: state.incidentTime!, label: "Recovery incident started", detail: state.lastKnownStatus, tone: "critical" as const },
        ...state.stepsCompleted.map((stepId) => ({
          ts: Date.now(),
          label: `Step completed: ${stepId}`,
          tone: "confirmed" as const,
        })),
      ]
    : [];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <SectionHeader
        number="RECOVERY"
        title="Stolen Device Response"
        subtitle="Guided workflow for responding to a theft incident. Follow steps in order."
        right={
          state.incidentActive ? (
            <StatusPill tone="critical" label="INCIDENT ACTIVE" />
          ) : (
            <StatusPill tone="unknown" label="STANDBY" />
          )
        }
      />

      {/* Incident status */}
      {!state.incidentActive ? (
        <Card title="INITIATE RECOVERY">
          <p className="mb-4 text-sm text-moss">
            If your device has been stolen, start the recovery process. This will guide you through
            securing your accounts and attempting to locate or recover your device.
          </p>
          <button
            onClick={() => setShowConfirm(true)}
            className="hard-btn border-2 border-ember bg-ember px-6 py-3 font-mono text-sm font-bold uppercase tracking-widest text-ink-950"
          >
            Start Recovery Incident
          </button>
        </Card>
      ) : (
        <>
          {/* Incident header */}
          <div className="mb-6 border-2 border-ember bg-ember/10 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-display text-lg font-bold text-ember">⚠ RECOVERY INCIDENT ACTIVE</p>
                <p className="mt-1 text-xs text-moss">
                  Started: {state.incidentTime ? new Date(state.incidentTime).toLocaleString() : "—"}
                </p>
                <p className="text-xs text-moss">Last status: {state.lastKnownStatus}</p>
              </div>
              <StatusPill tone="critical" label="ACTIVE" />
            </div>
          </div>

          {/* Quick actions */}
          <div className="mb-6 grid gap-3 sm:grid-cols-2">
            <Card title="QUICK ACTIONS">
              <div className="space-y-2">
                <button
                  onClick={sendAlert}
                  disabled={bridge.status !== "linked"}
                  className="hard-btn w-full border border-glowamber bg-glowamber/10 px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest text-glowamber disabled:opacity-40"
                >
                  🔊 Send Audible Alert
                </button>
                <button
                  onClick={sendRecoveryMessage}
                  disabled={bridge.status !== "linked" || !identity?.recoveryMessage}
                  className="hard-btn w-full border border-signal bg-signal/10 px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest text-signal disabled:opacity-40"
                >
                  💬 Send Recovery Message
                </button>
                <p className="text-[10px] text-moss/60">
                  Actions only work if device is reachable and page is open
                </p>
              </div>
            </Card>

            <Card title="GOOGLE FIND HUB">
              <p className="mb-3 text-xs text-moss">
                Use Google's official tools to locate, lock, or erase your device remotely.
              </p>
              <ExternalLink
                href="https://www.google.com/android/find"
                label="Open Find Hub"
                description="Locate, lock, or erase"
              />
            </Card>
          </div>

          {/* Recovery steps */}
          <Card title="RECOVERY CHECKLIST">
            <div className="space-y-2">
              {steps.map((step, i) => {
                const completed = state.stepsCompleted.includes(step.id);
                return (
                  <div
                    key={step.id}
                    className={`flex items-start gap-3 border p-3 transition-colors ${
                      completed ? "border-phos/40 bg-phos/5" : "border-line bg-ink-900/50"
                    }`}
                  >
                    <div className="flex h-6 w-6 shrink-0 items-center justify-center border font-mono text-xs font-bold">
                      {completed ? (
                        <span className="text-phos">✓</span>
                      ) : (
                        <span className="text-moss">{i + 1}</span>
                      )}
                    </div>
                    <div className="flex-1">
                      <p className={`text-sm font-medium ${completed ? "text-phos" : "text-fog"}`}>
                        {step.label}
                      </p>
                      <p className="mt-0.5 text-xs text-moss">{step.description}</p>
                    </div>
                    {!completed && (
                      <button
                        onClick={() => completeStep(step.id)}
                        className="shrink-0 border border-line bg-ink-800 px-3 py-1 font-mono text-[10px] uppercase tracking-widest text-moss hover:border-phos hover:text-phos"
                      >
                        Complete
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Timeline */}
          <div className="mt-6">
            <Card title="RECOVERY TIMELINE">
              <Timeline items={timeline} />
            </Card>
          </div>
        </>
      )}

      {/* Confirmation dialog */}
      <ConfirmDialog
        open={showConfirm}
        title="Start Recovery Incident?"
        description="This will initiate the stolen device recovery workflow. You'll be guided through securing your accounts and attempting to locate your device."
        confirmLabel="Start Incident"
        tone="critical"
        onConfirm={() => {
          startIncident();
          setShowConfirm(false);
        }}
        onCancel={() => setShowConfirm(false)}
      />
    </div>
  );
}
