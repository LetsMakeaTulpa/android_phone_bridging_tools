import { useState, useEffect } from "react";
import { IconX, IconArrow } from "./icons";

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  visual?: React.ReactNode;
  action?: string;
}

const STEPS: OnboardingStep[] = [
  {
    id: "welcome",
    title: "Welcome to TETHER",
    description: "A device defense and recovery console for protecting your Android phone from theft and unauthorized access.",
    visual: (
      <div className="flex h-32 items-center justify-center border border-ice/30 bg-ice/5">
        <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-ice">
          <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        </svg>
      </div>
    ),
  },
  {
    id: "how-it-works",
    title: "How It Works",
    description: "TETHER runs in your browser and connects to your Android phone via WebRTC. It monitors device status, logs security events, and provides recovery tools if your phone is stolen.",
    visual: (
      <div className="flex h-32 items-center justify-center gap-4 border border-ice/30 bg-ice/5">
        <div className="flex flex-col items-center gap-1">
          <div className="flex h-12 w-12 items-center justify-center border border-ice bg-ice/10">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-ice">
              <rect x="2" y="3" width="20" height="14" rx="2" />
              <path d="M8 21h8M12 17v4" />
            </svg>
          </div>
          <span className="font-mono text-[10px] text-slate">Browser</span>
        </div>
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-ice">
          <path d="M5 12h14M12 5l7 7-7 7" />
        </svg>
        <div className="flex flex-col items-center gap-1">
          <div className="flex h-12 w-12 items-center justify-center border border-ice bg-ice/10">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-ice">
              <rect x="5" y="2" width="14" height="20" rx="2" />
              <path d="M12 18h.01" />
            </svg>
          </div>
          <span className="font-mono text-[10px] text-slate">Android</span>
        </div>
      </div>
    ),
  },
  {
    id: "pair-device",
    title: "Pair Your Device",
    description: "Open this page on your Android phone (Chrome recommended). Each screen shows a 7-character code. Type one code into the other screen to establish a secure peer-to-peer connection.",
    visual: (
      <div className="flex h-32 flex-col items-center justify-center gap-3 border border-ice/30 bg-ice/5 p-4">
        <div className="flex items-center gap-2 font-mono text-lg font-bold text-ice">
          <span className="border border-ice/50 bg-ink-900 px-3 py-1">TT-ABCD</span>
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-ice">
            <path d="M5 12h14M12 5l7 7-7 7" />
          </svg>
          <span className="border border-ice/50 bg-ink-900 px-3 py-1">TT-XYZW</span>
        </div>
        <p className="text-center text-xs text-slate">Swap codes between screens</p>
      </div>
    ),
  },
  {
    id: "configure-identity",
    title: "Configure Device Identity",
    description: "Go to Settings and enter your device name, IMEI (dial *#06# on your phone), and serial number. This information is encrypted locally and used for recovery.",
    visual: (
      <div className="flex h-32 flex-col items-center justify-center gap-2 border border-ice/30 bg-ice/5 p-4">
        <div className="w-full max-w-xs space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] text-slate w-16">Name:</span>
            <div className="flex-1 border border-ice/30 bg-ink-900 px-2 py-1 text-xs text-fog">My Galaxy A16</div>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] text-slate w-16">IMEI:</span>
            <div className="flex-1 border border-ice/30 bg-ink-900 px-2 py-1 font-mono text-xs text-fog">•••••••••••••••</div>
          </div>
        </div>
        <p className="text-center text-[10px] text-slate">AES-256-GCM encrypted</p>
      </div>
    ),
  },
  {
    id: "security-checklist",
    title: "Complete Security Checklist",
    description: "Go to Guard and manually verify each security setting on your phone. This includes screen lock, biometrics, backup status, and account recovery options.",
    visual: (
      <div className="flex h-32 items-center justify-center border border-ice/30 bg-ice/5 p-4">
        <div className="space-y-2">
          {[true, true, false, false].map((checked, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className={`flex h-4 w-4 items-center justify-center border ${checked ? "border-ice bg-ice/20" : "border-line bg-ink-800"}`}>
                {checked && <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" className="text-ice"><path d="m4 12.5 5.5 5.5L20 6.5" /></svg>}
              </div>
              <span className="text-xs text-slate">Security item {i + 1}</span>
            </div>
          ))}
        </div>
      </div>
    ),
  },
  {
    id: "lockdown",
    title: "Anti-Theft Lockdown",
    description: "If your phone is stolen, use Lockdown to block account changes, disable settings, and make the device useless to the thief. Requires the TETHER Android companion app for enforcement.",
    visual: (
      <div className="flex h-32 items-center justify-center border border-ember/30 bg-ember/5">
        <div className="text-center">
          <div className="mb-2 inline-flex h-12 w-12 items-center justify-center border-2 border-ember bg-ember/20">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-ember">
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
          <p className="font-mono text-xs text-ember">Lockdown Ready</p>
        </div>
      </div>
    ),
  },
  {
    id: "recovery-ready",
    title: "You're Ready",
    description: "TETHER is now monitoring your device. If your phone is stolen, go to Recovery to initiate the response workflow, then use Lockdown to brick the device. Use Investigate to review security events, and Evidence to generate incident reports.",
    visual: (
      <div className="flex h-32 items-center justify-center border border-ice/30 bg-ice/5">
        <div className="text-center">
          <div className="mb-2 inline-flex h-12 w-12 items-center justify-center border-2 border-ice bg-ice/20">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-ice">
              <path d="m4 12.5 5.5 5.5L20 6.5" />
            </svg>
          </div>
          <p className="font-mono text-xs text-ice">Protection Active</p>
        </div>
      </div>
    ),
  },
];

export default function Onboarding({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(0);
  const currentStep = STEPS[step];
  const isLast = step === STEPS.length - 1;

  const next = () => {
    if (isLast) {
      onComplete();
    } else {
      setStep(step + 1);
    }
  };

  const prev = () => {
    if (step > 0) setStep(step - 1);
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-ink-950/95 p-4 backdrop-blur-md">
      <div className="relative w-full max-w-2xl border-2 border-ice bg-ink-900 shadow-[0_0_40px_rgba(77,212,255,0.15)]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-line p-4">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center bg-ice text-ink-950">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </span>
            <div>
              <p className="mono-label text-ice">Getting Started</p>
              <p className="font-display text-sm font-bold">Step {step + 1} of {STEPS.length}</p>
            </div>
          </div>
          <button
            onClick={onComplete}
            className="flex h-8 w-8 items-center justify-center border border-line text-slate transition-colors hover:border-ember hover:text-ember"
            aria-label="Skip onboarding"
          >
            <IconX size={16} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <h2 className="mb-2 font-display text-2xl font-bold">{currentStep.title}</h2>
          <p className="mb-6 text-sm leading-relaxed text-slate">{currentStep.description}</p>
          
          {currentStep.visual && (
            <div className="mb-6 animate-fadeup">{currentStep.visual}</div>
          )}

          {/* Progress dots */}
          <div className="mb-6 flex justify-center gap-2">
            {STEPS.map((_, i) => (
              <div
                key={i}
                className={`h-1.5 w-8 transition-colors ${
                  i === step ? "bg-ice" : i < step ? "bg-ice/40" : "bg-line"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-line p-4">
          <button
            onClick={prev}
            disabled={step === 0}
            className="hard-btn flex items-center gap-2 border border-line bg-ink-800 px-4 py-2 font-mono text-[11px] uppercase tracking-widest text-slate disabled:opacity-30"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
            Back
          </button>
          <button
            onClick={next}
            className="hard-btn flex items-center gap-2 border border-ice bg-ice px-6 py-2 font-mono text-[11px] font-bold uppercase tracking-widest text-ink-950"
          >
            {isLast ? "Finish" : "Next"}
            <IconArrow size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
