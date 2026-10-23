import { useEffect, useState } from "react";
import { IconCopy, IconX } from "./icons";
import { toast } from "../lib/toast";

const MARKDOWN = `# REVIEW PROMPT — TETHER (browser↔Android bridge)

Paste this into any LLM, Notion page, PR description, or email to get structured review feedback on the build.

---

## 1. Context

I asked an AI to build a working web app that bridges my desktop browser to my Android phone. It chose to build **TETHER** — a peer-to-peer pairing tool using WebRTC, and use the tool itself as the demo that answers "what can you make."

**Original user request (verbatim):**
> "tell me about all of the things you can make. i want to bridge to my android phon"

So the deliverable had to do two things at once:
1. Actually bridge a browser to an Android phone, working end-to-end.
2. Answer the broader "what can you make" question.

---

## 2. What was built

A single-page React app (Vite + Tailwind v4 + TypeScript) with these pieces:

### 2.1 The bridge itself (the functional half)
- **PeerJS / WebRTC datachannel** pairing via 7-character codes (TT-XXXX).
- **Symmetric handshake** — either device can dial the other; no client/server.
- **Five live panels** once paired: Chat, Files, Clipboard, Sketch, Link.
- **Mirror mode** — pair the page with itself for solo testing.
- **Event log** — timestamped stream of link events.
- **Ambient packet-lane canvas** background that reacts to link state.

### 2.2 The answer to "what can you make" (the editorial half)
- Opening statement: "HOLD THE BROWSER TO THE PHONE."
- Marquee strip of capabilities.
- **Field manual** — 8-row ledger covering: tools/utilities, dashboards, games, landing pages, docs, creative experiments, prototypes, API-connected things.

### 2.3 Tech stack
- React 18, Vite 6, Tailwind CSS v4 (CSS-first @theme), TypeScript
- PeerJS for WebRTC signaling (free public broker)
- Custom SVG icon set (no icon library)
- Google Fonts: Bricolage Grotesque, Instrument Sans, Space Mono

---

## 3. Design decisions to scrutinize

1. **PeerJS public broker** — free, zero-config, but third-party.
2. **7-char code format** — easy to read/type, but only ~1.6M combinations.
3. **File chunking at 64 KB** — tuned for WebRTC reliability.
4. **No persistence** — everything dies with the tab. Intentional (privacy).
5. **Mirror mode** — neat for testing, but could confuse real users.
6. **CSS-only motion** — no Framer Motion despite it being installed.
7. **Single-page layout** — everything on one scroll.
8. **No auth / no accounts** — matches the privacy pitch.

---

## 4. How to try it

1. Open the deployed page on your desktop.
2. Open the same URL on your Android phone (Chrome recommended).
3. On each screen, copy the 7-character code and paste it into the other screen's input.
4. The status LED should go green ("LINKED").
5. Try each panel: send a chat, drop a file, beam clipboard text, draw on the sketch pad, hit "buzz the phone."

**Solo test:** click "close a mirror loop" on one device to pair the page with itself.

---

## 5. Specific review questions

### UX
- Is the pairing flow obvious to someone who's never seen WebRTC?
- Does the status language ("ON AIR", "HANDSHAKE", "LINKED") read clearly?
- Are the 5 bridge panels discoverable and self-explanatory?

### Trust & safety
- Does the "no data stored anywhere" claim feel credible?
- Is the PeerJS dependency explained well enough for a privacy-conscious user?

### Code quality
- Is the useBridge hook well-factored, or has it become a god-hook?
- Are the types (Msg union, DrawOp, etc.) tight enough?
- Any obvious bugs, race conditions, or memory leaks?

### Performance
- Does the packet-lane background canvas drain battery on mobile?
- Is the sketch pad efficient at high stroke counts (cap at 8000 ops)?
- File chunking — does 64 KB feel right for mobile connections?

### Editorial
- Does the "field manual" actually answer "what can you make"?
- Is the tone consistent?
- Are there any claims that oversell what the build actually does?

### Accessibility
- Keyboard navigation through the pairing form?
- Screen reader labels on the canvas, tabs, and status LEDs?
- Color contrast on the moss/signal/phos palette?
- Reduced-motion respected?

---

## 6. Known limitations (don't flag these)

- No iOS Safari support for some WebRTC features (intentional Android focus).
- Battery API only works in Chromium-based browsers.
- Clipboard read requires a user gesture and is blocked in some contexts.
- Vibration API is Android-only.
- PeerJS public broker has rate limits; heavy use needs self-hosting.
- No end-to-end encryption beyond WebRTC's DTLS.

---

## 7. What I want from you

Pick one of these review modes and go:

**A. Brutal critic** — find every flaw, every overclaim, every UX dead-end.
**B. Product reviewer** — would a non-technical user actually pair their phone and use this?
**C. Code reviewer** — focus on architecture, types, state management, and potential bugs.
**D. Design reviewer** — typography, motion, color, layout, hierarchy.
**E. All of the above** — structured report with sections for each.

---

## 8. Output format

Please structure your review as:

## Verdict
[one paragraph — ship it / ship with fixes / rework]

## Top 3 wins
- ...

## Top 3 issues
- ...

## Specific feedback
[by category: UX / code / design / editorial / perf / a11y]

## Questions for the builder
[anything unclear or worth discussing]

---

## 9. Files to look at (if you have repo access)

- src/hooks/useBridge.ts — the core WebRTC state machine (~350 LOC)
- src/components/Workspace.tsx — the 5 bridge panels
- src/components/Console.tsx — the pairing UI
- src/components/Ledger.tsx — the field manual
- src/components/Background.tsx — the packet-lane canvas
- src/index.css — Tailwind v4 theme + custom animations
- src/App.tsx — composition

---

## 10. One-liner for sharing

> Built a working browser↔Android bridge using WebRTC. It pairs via 7-char codes, beams chat/files/clipboard/sketches P2P, and uses itself as the demo that answers "what can you make." Review prompt attached — roast it.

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
        {/* header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-ink-900/95 px-4 py-3 backdrop-blur-sm sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-7 w-7 items-center justify-center bg-signal text-ink-950">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 4h16v16H4z" />
                <path d="M8 8h8M8 12h8M8 16h5" />
              </svg>
            </span>
            <div>
              <p className="mono-label text-signal">Review brief</p>
              <p className="font-display text-sm font-bold">TETHER — structured review prompt</p>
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
              className="flex h-8 w-8 items-center justify-center border border-line text-moss transition-colors hover:border-ember hover:text-ember"
            >
              <IconX size={16} />
            </button>
          </div>
        </div>

        {/* body */}
        <div className="max-h-[75vh] overflow-y-auto px-4 py-6 sm:px-8 sm:py-8">
          <article className="prose-brief space-y-6 text-sm leading-relaxed text-fog/90">
            <div>
              <p className="mono-label text-signal">1 — Context</p>
              <p className="mt-2">
                I asked an AI to build a working web app that bridges my desktop browser to my Android phone. It chose to build{" "}
                <span className="font-bold text-signal">TETHER</span> — a peer-to-peer pairing tool using WebRTC, and use the tool itself as the demo that answers "what can you make."
              </p>
              <blockquote className="mt-3 border-l-2 border-signal pl-4 font-mono text-[12px] italic text-moss">
                "tell me about all of the things you can make. i want to bridge to my android phon"
              </blockquote>
              <p className="mt-3">So the deliverable had to do two things at once:</p>
              <ol className="ml-5 mt-1.5 list-decimal space-y-1 text-moss">
                <li>Actually bridge a browser to an Android phone, working end-to-end.</li>
                <li>Answer the broader "what can you make" question.</li>
              </ol>
            </div>

            <div>
              <p className="mono-label text-signal">2 — What was built</p>
              <p className="mt-2">A single-page React app (Vite + Tailwind v4 + TypeScript) with two halves:</p>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="border border-line bg-ink-850 p-3">
                  <p className="mono-label text-phos">The bridge (functional)</p>
                  <ul className="mt-2 space-y-1 text-[13px] text-moss">
                    <li>• PeerJS / WebRTC pairing via 7-char codes</li>
                    <li>• Symmetric handshake — either side can dial</li>
                    <li>• 5 live panels: Chat, Files, Clipboard, Sketch, Link</li>
                    <li>• Mirror mode for solo testing</li>
                    <li>• Event log + ambient packet-lane background</li>
                  </ul>
                </div>
                <div className="border border-line bg-ink-850 p-3">
                  <p className="mono-label text-glowamber">The answer (editorial)</p>
                  <ul className="mt-2 space-y-1 text-[13px] text-moss">
                    <li>• "HOLD THE BROWSER TO THE PHONE" hero</li>
                    <li>• Marquee of capabilities</li>
                    <li>• Field manual — 8-row ledger of what I can make</li>
                    <li>• Custom SVG icons, no icon library</li>
                    <li>• 3 Google Fonts, CSS-only motion</li>
                  </ul>
                </div>
              </div>
            </div>

            <div>
              <p className="mono-label text-signal">3 — Design decisions to scrutinize</p>
              <ul className="mt-2 space-y-1.5 text-[13px] text-moss">
                <li><span className="text-fog">1.</span> PeerJS public broker — free, zero-config, but third-party.</li>
                <li><span className="text-fog">2.</span> 7-char code format — easy to type, but only ~1.6M combinations.</li>
                <li><span className="text-fog">3.</span> File chunking at 64 KB — tuned for WebRTC reliability.</li>
                <li><span className="text-fog">4.</span> No persistence — everything dies with the tab. Intentional (privacy).</li>
                <li><span className="text-fog">5.</span> Mirror mode — neat for testing, but could confuse real users.</li>
                <li><span className="text-fog">6.</span> CSS-only motion — no Framer Motion despite it being installed.</li>
                <li><span className="text-fog">7.</span> Single-page layout — everything on one scroll.</li>
                <li><span className="text-fog">8.</span> No auth / no accounts — matches the privacy pitch.</li>
              </ul>
            </div>

            <div>
              <p className="mono-label text-signal">4 — How to try it</p>
              <ol className="mt-2 ml-5 list-decimal space-y-1 text-[13px] text-moss">
                <li>Open the deployed page on your desktop.</li>
                <li>Open the same URL on your Android phone (Chrome recommended).</li>
                <li>On each screen, copy the 7-character code and paste it into the other screen's input.</li>
                <li>The status LED should go green ("LINKED").</li>
                <li>Try each panel: send a chat, drop a file, beam clipboard text, draw on the sketch pad, hit "buzz the phone."</li>
              </ol>
              <p className="mt-2 text-[13px] text-moss">
                <span className="font-bold text-fog">Solo test:</span> click "close a mirror loop" on one device to pair the page with itself.
              </p>
            </div>

            <div>
              <p className="mono-label text-signal">5 — Specific review questions</p>
              <div className="mt-2 grid gap-2 text-[13px] text-moss sm:grid-cols-2">
                {[
                  ["UX", "Is pairing obvious? Does status language read clearly? Are the 5 panels discoverable?"],
                  ["Trust", "Does 'no data stored anywhere' feel credible? Is PeerJS explained well?"],
                  ["Code", "Is useBridge a god-hook? Are types tight? Any race conditions or leaks?"],
                  ["Perf", "Does the background canvas drain battery? Is 64 KB chunking right for mobile?"],
                  ["Editorial", "Does the field manual answer the question? Any overselling?"],
                  ["A11y", "Keyboard nav? Screen reader labels? Color contrast? Reduced-motion?"],
                ].map(([cat, q]) => (
                  <div key={cat} className="border border-line bg-ink-850 p-2.5">
                    <p className="mono-label text-fog">{cat}</p>
                    <p className="mt-1 text-[12px]">{q}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="mono-label text-signal">6 — Known limitations (don't flag these)</p>
              <ul className="mt-2 space-y-1 text-[12px] text-moss">
                <li>• No iOS Safari support for some WebRTC features (intentional Android focus).</li>
                <li>• Battery API only works in Chromium-based browsers.</li>
                <li>• Clipboard read requires a user gesture.</li>
                <li>• Vibration API is Android-only.</li>
                <li>• PeerJS public broker has rate limits.</li>
                <li>• No E2E encryption beyond WebRTC's DTLS.</li>
              </ul>
            </div>

            <div>
              <p className="mono-label text-signal">7 — Review modes</p>
              <div className="mt-2 grid gap-2 text-[13px] sm:grid-cols-2">
                {[
                  ["A. Brutal critic", "Find every flaw, overclaim, UX dead-end."],
                  ["B. Product reviewer", "Would a non-technical user actually pair their phone?"],
                  ["C. Code reviewer", "Architecture, types, state management, bugs."],
                  ["D. Design reviewer", "Typography, motion, color, layout, hierarchy."],
                  ["E. All of the above", "Structured report with sections for each."],
                ].map(([mode, desc]) => (
                  <div key={mode} className="border border-line bg-ink-850 p-2.5">
                    <p className="font-bold text-signal">{mode}</p>
                    <p className="mt-0.5 text-[12px] text-moss">{desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <p className="mono-label text-signal">8 — Output format</p>
              <pre className="mt-2 overflow-x-auto border border-line bg-ink-950 p-3 font-mono text-[11px] leading-relaxed text-moss">
{`## Verdict
[one paragraph — ship it / ship with fixes / rework]

## Top 3 wins
- ...

## Top 3 issues
- ...

## Specific feedback
[by category: UX / code / design / editorial / perf / a11y]

## Questions for the builder
[anything unclear or worth discussing]`}
              </pre>
            </div>

            <div>
              <p className="mono-label text-signal">9 — Files to look at</p>
              <ul className="mt-2 space-y-1 font-mono text-[12px] text-moss">
                <li>src/hooks/useBridge.ts — the core WebRTC state machine (~350 LOC)</li>
                <li>src/components/Workspace.tsx — the 5 bridge panels</li>
                <li>src/components/Console.tsx — the pairing UI</li>
                <li>src/components/Ledger.tsx — the field manual</li>
                <li>src/components/Background.tsx — the packet-lane canvas</li>
                <li>src/index.css — Tailwind v4 theme + custom animations</li>
                <li>src/App.tsx — composition</li>
              </ul>
            </div>

            <div>
              <p className="mono-label text-signal">10 — One-liner for sharing</p>
              <blockquote className="mt-2 border-l-2 border-signal pl-4 font-mono text-[12px] italic text-fog">
                Built a working browser↔Android bridge using WebRTC. It pairs via 7-char codes, beams chat/files/clipboard/sketches P2P, and uses itself as the demo that answers "what can you make." Review prompt attached — roast it.
              </blockquote>
            </div>

            <p className="pt-4 text-center font-mono text-[11px] uppercase tracking-[0.25em] text-moss/60">
              — end of review prompt —
            </p>
          </article>
        </div>
      </div>
    </div>
  );
}
