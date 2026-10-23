import { useEffect, useState } from "react";
import Background from "./components/Background";
import Console, { copyText } from "./components/Console";
import Ledger from "./components/Ledger";
import Marquee from "./components/Marquee";
import ReviewBrief from "./components/ReviewBrief";
import Toasts from "./components/Toasts";
import Workspace from "./components/Workspace";
import { useBridge, type LinkStatus } from "./hooks/useBridge";
import { Reveal } from "./hooks/useReveal";
import { IconBolt, IconCheck, IconCopy } from "./components/icons";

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

function TopBar({ bridge, onOpenReview }: { bridge: ReturnType<typeof useBridge>; onOpenReview: () => void }) {
  const [copied, setCopied] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink-900/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        <a href="#top" className="flex items-center gap-2.5">
          <span className="flex h-7 w-7 items-center justify-center bg-signal text-ink-950">
            <IconBolt size={16} />
          </span>
          <span className="font-display text-lg font-extrabold tracking-tight">TETHER</span>
          <span className="mono-label hidden text-moss/70 sm:inline">/ browser↔android</span>
        </a>
        <nav className="hidden items-center gap-5 md:flex">
          {[
            ["console", "Pair"],
            ["bridge", "Bridge"],
            ["manual", "Manual"],
          ].map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className="mono-label text-moss transition-colors hover:text-signal"
            >
              {label}
            </a>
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
            onClick={onOpenReview}
            className="flex items-center gap-1.5 border border-signal bg-signal/10 px-2.5 py-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-signal transition-colors hover:bg-signal hover:text-ink-950"
            title="Open the review brief — a shareable prompt for reviewers"
          >
            <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M4 4h16v16H4z" />
              <path d="M8 8h8M8 12h8M8 16h5" />
            </svg>
            <span className="hidden sm:inline">Review</span>
          </button>
          {bridge.myId && (
            <button
              onClick={() => {
                copyText(bridge.myId, "Device code");
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1400);
              }}
              className="flex items-center gap-1.5 border border-line bg-ink-850 px-2.5 py-1.5 font-mono text-[11px] font-bold tracking-widest text-signal transition-colors hover:border-signal"
              title="Copy this device's code"
            >
              {copied ? <IconCheck size={11} className="text-phos" /> : <IconCopy size={11} />}
              {bridge.myId}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

function Opening() {
  return (
    <section className="relative mx-auto w-full max-w-6xl px-4 pt-14 sm:px-6 sm:pt-20">
      <div className="grid items-end gap-10 lg:grid-cols-[1.25fr_1fr]">
        <div>
          <p className="mono-label flex items-center gap-2 text-phos">
            <span className="inline-block h-1.5 w-1.5 bg-phos" />
            live prototype — not a promise
          </p>
          <h1 className="mt-4 font-display text-[13vw] font-extrabold leading-[0.95] tracking-tight sm:text-7xl lg:text-[5.2rem]">
            HOLD THE
            <br />
            BROWSER
            <br />
            TO THE <span className="text-signal">PHONE.</span>
          </h1>
        </div>
        <div className="pb-2">
          <p className="max-w-md text-base leading-relaxed text-moss sm:text-lg">
            You wanted a bridge to your Android — <span className="text-fog">so here it is, already running.</span>{" "}
            Pair the two screens below, then beam chat, files, clipboard and sketches straight down a
            WebRTC pipe. No account, no app store, nothing stored anywhere.
          </p>
          <dl className="mt-6 grid grid-cols-2 gap-px border border-line bg-line font-mono text-[11px]">
            {[
              ["protocol", "WebRTC datachannel"],
              ["signaling", "PeerJS cloud (free)"],
              ["install", "none"],
              ["data stored", "none — P2P"],
            ].map(([k, v]) => (
              <div key={k} className="bg-ink-900 px-3 py-2.5">
                <dt className="uppercase tracking-[0.2em] text-moss/70">{k}</dt>
                <dd className="mt-0.5 text-fog">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="relative z-10 mt-24 border-t border-line bg-ink-950/70">
      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="font-display text-6xl font-extrabold leading-none tracking-tight text-ink-700 sm:text-8xl">
              TETHER
            </p>
            <p className="mt-3 max-w-md font-mono text-[11px] leading-relaxed text-moss">
              The signaling server only introduces the two peers — every message, file and stroke
              after that travels device-to-device. Close the tab and the link is gone for good.
            </p>
          </div>
          <div className="font-mono text-[11px] leading-relaxed text-moss">
            <p className="text-fog">BUILT WITH</p>
            <p className="mt-1">React 18 · Vite · Tailwind 4 · PeerJS</p>
            <p className="mt-1">Bricolage Grotesque · Instrument Sans · Space Mono</p>
          </div>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
          <p className="mono-label text-moss/60">tether / a working answer, not a brochure</p>
          <a href="#top" className="mono-label text-signal transition-colors hover:text-phos">
            back to the console ↑
          </a>
        </div>
      </div>
    </footer>
  );
}

export default function App() {
  const bridge = useBridge();
  const [reviewOpen, setReviewOpen] = useState(false);

  return (
    <div id="top" className="relative min-h-screen">
      <Background status={bridge.status} />
      <div className="relative z-10">
        <TopBar bridge={bridge} onOpenReview={() => setReviewOpen(true)} />
        <main>
          <Opening />
          <Console bridge={bridge} />
          <Marquee />
          <Workspace bridge={bridge} />
          <Reveal className="mx-auto mt-20 max-w-6xl px-4 sm:px-6">
            <div className="border-l-4 border-signal bg-ink-850/70 p-5 sm:p-6">
              <p className="font-display text-xl font-bold sm:text-2xl">
                "Tell me about all the things you can make" —
              </p>
              <p className="mt-2 max-w-3xl text-base leading-relaxed text-moss">
                …is best answered with one of them running in your hands. Scroll the field manual
                below for the full terrain, then open this same page on your Android and type the
                code across. That handshake is the demo.
              </p>
            </div>
          </Reveal>
          <Ledger />
        </main>
        <Footer />
      </div>
      <ReviewBrief open={reviewOpen} onClose={() => setReviewOpen(false)} />
      <Toasts />
    </div>
  );
}
