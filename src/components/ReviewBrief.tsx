import { useEffect, useState } from "react";
import { IconCopy, IconX } from "./icons";
import { toast } from "../lib/toast";

const MARKDOWN = `# REVIEW PROMPT — TETHER v2.0 (Device Defense Console)

Paste this into any LLM, Notion page, PR description, or email to get structured review feedback.

---

## 1. Context

TETHER v2.0 is a device defense and recovery console built as a browser page. It was upgraded from a simple browser↔Android bridge into a security operations interface with 7 workspaces.

**Original request:** Transform TETHER into a personal device-defense, anti-theft recovery, and security-investigation system for Samsung Galaxy A16.

**Key constraint:** This is a static browser page — no backend, no native Android app. Every feature must be honest about what's possible from a browser.

---

## 2. What was built

### 7 Workspaces
1. **OVERVIEW** — Security posture dashboard (6 factors, real-time)
2. **GUARD** — 17-item security readiness checklist (manual verification)
3. **RECOVERY** — 12-step stolen-device response workflow
4. **DEVICE** — Live telemetry + capability matrix (17 capabilities)
5. **INVESTIGATE** — Security event ledger with filtering/timeline
6. **EVIDENCE** — Encrypted evidence vault + incident reports
7. **SETTINGS** — Device identity (encrypted IMEI/serial), recovery settings

### Core Infrastructure
- AES-256-GCM encryption for local storage
- Security event ledger (local-first)
- Command queue with delivery tracking
- Capability matrix (honest browser vs. native indicators)
- WebRTC bridge (preserved from v1.0)
- Audio alert system (Web Audio API)
- Geolocation, battery, network, visibility sensors

### Design
- Professional security operations console aesthetic
- Responsive: mobile-first with desktop command center
- 7 status tones (confirmed, warning, critical, stale, unknown, ok, unavailable)
- Restrained motion, functional animations
- Bricolage Grotesque + Instrument Sans + Space Mono

---

## 3. Design decisions to scrutinize

1. **No backend** — All data in localStorage. Is this sufficient for a security tool?
2. **Manual checklist verification** — Cannot auto-detect Android settings from browser. Is the UX clear enough?
3. **PeerJS public broker** — Free, third-party signaling. Should this be self-hosted?
4. **Encrypted IMEI storage** — AES-256-GCM with a hardcoded key. Is this meaningful security?
5. **Audio alerts** — Only work while page is open. Should this be more prominent?
6. **No authentication** — Single-user, no access control. Is this acceptable?
7. **7 workspaces** — Is this too many? Should some be combined?
8. **Honest capability indicators** — Is the "unavailable" messaging clear enough?

---

## 4. How to try it

1. Open the deployed page
2. Navigate between workspaces using the top nav (or hamburger on mobile)
3. In Settings: configure device identity (name, IMEI, serial, recovery message)
4. In Guard: manually verify security checklist items
5. In Recovery: start a test incident and walk through the workflow
6. In Investigate: filter and search security events
7. In Evidence: generate and export an incident report
8. Pair with another device to test the WebRTC bridge

---

## 5. Specific review questions

### UX
- Is the 7-workspace navigation intuitive?
- Does the security posture score make sense?
- Is the manual verification workflow clear?
- Are the recovery steps in the right order?

### Trust & Honesty
- Does the app clearly communicate what it can/cannot do?
- Are the "requires native app" indicators visible enough?
- Is the encryption story credible?
- Does the capability matrix build trust?

### Security
- Is AES-256-GCM with a hardcoded key meaningful?
- Should there be a user-configurable encryption password?
- Is localStorage secure enough for IMEI/serial?
- Should there be a timeout/lock feature?

### Code Quality
- Is the core.ts module well-factored?
- Are the workspace components too large?
- Is the event logging comprehensive enough?
- Are there any race conditions in the command queue?

### Design
- Does the security operations aesthetic work?
- Is the information density appropriate?
- Are the status tones consistent and readable?
- Does the mobile layout work well?

### Product
- Is this useful as a browser-only tool?
- What's the minimum viable native Android app?
- Should this be a PWA?
- What's the go-to-market for this?

---

## 6. Known limitations (don't flag these)

- Cannot auto-detect Android system settings (browser limitation)
- Audio alerts only work while page is open
- Location only available while page is open with permission
- No remote lock/erase (must use Google Find Hub)
- Cannot survive factory reset
- PeerJS public broker has rate limits
- No backend = no multi-device sync
- No authentication = no access control

---

## 7. Review modes

**A. Security reviewer** — Focus on encryption, threat model, data handling
**B. Product reviewer** — Is this useful? What's missing? What's the native app scope?
**C. UX reviewer** — Is the workflow clear? Is the information hierarchy right?
**D. Code reviewer** — Architecture, types, state management, performance
**E. Design reviewer** — Typography, color, layout, information density
**F. All of the above** — Comprehensive review

---

## 8. Output format

## Verdict
[ship it / ship with fixes / rework]

## Top 3 wins
- ...

## Top 3 issues
- ...

## Specific feedback
[by category]

## Questions for the builder
[...]

---

## 9. Files to look at

- src/lib/core.ts — Encryption, storage, events, commands, capabilities
- src/hooks/useSensors.ts — Geolocation, battery, network, visibility, audio
- src/components/ui.tsx — Shared UI components
- src/components/workspaces/*.tsx — 7 workspace components
- src/App.tsx — Main composition with navigation
- IMPLEMENTATION_REPORT.md — Full implementation report

---

## 10. One-liner for sharing

> Built a device defense console as a browser page. 7 workspaces, encrypted local storage, honest capability indicators, complete recovery workflow. The catch: it's honest about what a browser can't do. Review prompt attached.

---

*End of review prompt.*`;

export default function ReviewBrief({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  const doCopy = async () => {
    try {
      await navigator.clipboard.writeText(MARKDOWN);
      setCopied(true);
      toast("Review prompt copied to clipboard", "ok");
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      toast("Clipboard blocked — select and copy manually", "err");
    }
  };

  const doDownload = () => {
    const blob = new Blob([MARKDOWN], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "REVIEW_PROMPT.md";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast("Downloaded REVIEW_PROMPT.md", "ok");
  };

  return (
    <div
      className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-ink-950/80 p-4 backdrop-blur-sm sm:p-8"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Review brief"
    >
      <div
        className="relative w-full max-w-3xl animate-fadeup border border-line bg-ink-900 shadow-[8px_8px_0_0_rgba(255,122,69,0.4)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-ink-900/95 px-4 py-3 backdrop-blur-sm sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-7 w-7 items-center justify-center bg-signal text-ink-950">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
            </span>
            <div>
              <p className="mono-label text-signal">Review brief</p>
              <p className="font-display text-sm font-bold">TETHER v2.0 — Device Defense Console</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={doCopy}
              className="hard-btn flex items-center gap-1.5 border border-line bg-ink-800 px-3 py-1.5 font-mono text-[10px] uppercase tracking-widest text-fog hover:border-signal hover:text-signal"
            >
              {copied ? "copied ✓" : "copy all"}
            </button>
            <button
              onClick={doDownload}
              className="hard-btn flex items-center gap-1.5 border border-signal bg-signal px-3 py-1.5 font-mono text-[10px] font-bold uppercase tracking-widest text-ink-950"
            >
              <IconCopy size={11} /> .md
            </button>
            <button
              onClick={onClose}
              aria-label="Close review brief"
              className="flex h-8 w-8 items-center justify-center border border-line text-slate transition-colors hover:border-ember hover:text-ember"
            >
              <IconX size={16} />
            </button>
          </div>
        </div>

        <div className="max-h-[75vh] overflow-y-auto px-4 py-6 sm:px-8 sm:py-8">
          <article className="space-y-6 text-sm leading-relaxed text-fog/90">
            <div>
              <p className="mono-label text-signal">What was built</p>
              <p className="mt-2">
                A device defense and recovery console with 7 workspaces: Overview, Guard, Recovery, Device, Investigate, Evidence, Settings.
                All data encrypted locally with AES-256-GCM. Honest about what a browser can and cannot do.
              </p>
            </div>

            <div>
              <p className="mono-label text-signal">Key question</p>
              <p className="mt-2 text-fog">
                Is a browser-based security tool useful, or does it need a native Android app to be credible?
              </p>
            </div>

            <div>
              <p className="mono-label text-signal">Review modes</p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {[
                  ["Security", "Encryption, threat model, data handling"],
                  ["Product", "Usefulness, missing features, native app scope"],
                  ["UX", "Workflow clarity, information hierarchy"],
                  ["Code", "Architecture, types, state management"],
                  ["Design", "Typography, color, layout, density"],
                  ["All", "Comprehensive review"],
                ].map(([mode, desc]) => (
                  <div key={mode} className="border border-line bg-ink-850 p-2.5">
                    <p className="font-bold text-signal">{mode}</p>
                    <p className="mt-0.5 text-[12px] text-moss">{desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <p className="pt-4 text-center font-mono text-[11px] uppercase tracking-[0.25em] text-moss/60">
              Click "copy all" or ".md" to get the full review prompt
            </p>
          </article>
        </div>
      </div>
    </div>
  );
}
