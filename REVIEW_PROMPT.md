# REVIEW PROMPT — TETHER (browser↔Android bridge)

> Paste this into any LLM, Notion page, PR description, or email to get structured review feedback on the build.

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
- **PeerJS / WebRTC datachannel** pairing via 7-character codes (`TT-XXXX`).
- **Symmetric handshake** — either device can dial the other; no client/server.
- **Five live panels** once paired:
  - Chat (with typing indicators and synth blips)
  - Files (drag-and-drop, chunked at 64 KB, live progress both directions)
  - Clipboard (compose + beam; one-tap copy on arrival)
  - Sketch (shared canvas, strokes replayed from normalized coords)
  - Link (device telemetry, battery, haptic buzz)
- **Mirror mode** — pair the page with itself for solo testing.
- **Event log** — timestamped stream of link events.
- **Ambient packet-lane canvas** background that reacts to link state.

### 2.2 The answer to "what can you make" (the editorial half)
- Opening statement: "HOLD THE BROWSER TO THE PHONE."
- Marquee strip of capabilities.
- **Field manual** — 8-row ledger covering: tools/utilities, dashboards, games, landing pages, docs, creative experiments, prototypes, API-connected things.
- Each row has title, description, and tags.

### 2.3 Tech stack
- React 18, Vite 6, Tailwind CSS v4 (CSS-first `@theme`), TypeScript
- PeerJS for WebRTC signaling (free public broker)
- Custom SVG icon set (no icon library)
- Google Fonts: Bricolage Grotesque, Instrument Sans, Space Mono
- Framer Motion is available but not used (kept the motion CSS-only)

---

## 3. Design decisions to scrutinize

Please push back on any of these — they're the ones I'd most like a second opinion on:

1. **PeerJS public broker** — free, zero-config, but third-party. Should I self-host or offer a broker URL input?
2. **7-char code format** (`TT-XXXX`) — easy to read/type, but only ~1.6M combinations. Collision risk if two users pick at the same time.
3. **File chunking at 64 KB** — tuned for WebRTC reliability. Too small? Too big?
4. **No persistence** — everything dies with the tab. Intentional (privacy), but users may expect history.
5. **Mirror mode** — neat for testing, but could confuse real users. Worth keeping?
6. **CSS-only motion** — no Framer Motion despite it being installed. Right call?
7. **Single-page layout** — everything on one scroll. Would tabbed sections be better for mobile?
8. **No auth / no accounts** — matches the privacy pitch, but limits multi-device pairing.

---

## 4. How to try it

1. Open the deployed page on your desktop.
2. Open the same URL on your Android phone (Chrome recommended).
3. On each screen, copy the 7-character code and paste it into the other screen's input.
4. The status LED should go green ("LINKED").
5. Try each panel: send a chat, drop a file, beam clipboard text, draw on the sketch pad, hit "buzz the phone."

**Solo test:** click *"close a mirror loop"* on one device to pair the page with itself.

---

## 5. Specific review questions

Please answer these in your review:

### UX
- Is the pairing flow obvious to someone who's never seen WebRTC?
- Does the status language ("ON AIR", "HANDSHAKE", "LINKED") read clearly?
- Is the mirror-mode affordance discoverable enough?
- Are the 5 bridge panels discoverable and self-explanatory?

### Trust & safety
- Does the "no data stored anywhere" claim feel credible?
- Is the PeerJS dependency explained well enough for a privacy-conscious user?
- Should there be an explicit "this is a demo / not for sensitive data" warning?

### Code quality
- Is the `useBridge` hook well-factored, or has it become a god-hook?
- Are the types (Msg union, DrawOp, etc.) tight enough?
- Any obvious bugs, race conditions, or memory leaks (especially in the canvas/sketch)?
- Is the toast system over-engineered for what it does?

### Performance
- Does the packet-lane background canvas drain battery on mobile?
- Is the sketch pad efficient at high stroke counts (cap at 8000 ops)?
- File chunking — does 64 KB feel right for mobile connections?

### Editorial
- Does the "field manual" actually answer "what can you make"?
- Is the tone (technical-but-human, "tether not a brochure") consistent?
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
- No end-to-end encryption beyond WebRTC's DTLS (fine for the use case).

---

## 7. What I want from you

Pick one of these review modes and go:

**A. Brutal critic** — find every flaw, every overclaim, every UX dead-end. Assume the reviewer is a skeptical senior engineer.

**B. Product reviewer** — would a non-technical user actually pair their phone and use this? Where do they drop off?

**C. Code reviewer** — focus on architecture, types, state management, and potential bugs.

**D. Design reviewer** — typography, motion, color, layout, hierarchy. Does the brutalist-technical aesthetic work or is it self-indulgent?

**E. All of the above** — structured report with sections for each.

---

## 8. Output format

Please structure your review as:

```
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
```

---

## 9. Files to look at (if you have repo access)

- `src/hooks/useBridge.ts` — the core WebRTC state machine (~350 LOC)
- `src/components/Workspace.tsx` — the 5 bridge panels
- `src/components/Console.tsx` — the pairing UI
- `src/components/Ledger.tsx` — the field manual
- `src/components/Background.tsx` — the packet-lane canvas
- `src/index.css` — Tailwind v4 theme + custom animations
- `src/App.tsx` — composition

---

## 10. One-liner for sharing

> Built a working browser↔Android bridge using WebRTC. It pairs via 7-char codes, beams chat/files/clipboard/sketches P2P, and uses itself as the demo that answers "what can you make." Review prompt attached — roast it.

---

*End of review prompt.*
