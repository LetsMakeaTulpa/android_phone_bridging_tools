import { useState, type FormEvent } from "react";
import type { Bridge, LinkStatus } from "../hooks/useBridge";
import { fmtTime } from "../hooks/useBridge";
import { toast } from "../lib/toast";
import { IconAndroid, IconArrow, IconCheck, IconCopy, IconNodes, IconRadar } from "./icons";

const STATUS_META: Record<LinkStatus, { word: string; led: string; ledClass: string }> = {
  boot: { word: "BOOTING", led: "text-glowamber", ledClass: "bg-glowamber animate-ledblink" },
  ready: { word: "ON AIR", led: "text-phos", ledClass: "bg-phos" },
  connecting: { word: "HANDSHAKE", led: "text-glowamber", ledClass: "bg-glowamber animate-ledblink" },
  linked: { word: "LINKED", led: "text-phos", ledClass: "bg-phos shadow-[0_0_12px_2px_rgba(127,224,167,0.7)]" },
  error: { word: "SIGNAL LOST", led: "text-ember", ledClass: "bg-ember animate-ledblink" },
};

function copyText(text: string, what: string) {
  navigator.clipboard
    ?.writeText(text)
    .then(() => toast(`${what} copied to clipboard`, "ok"))
    .catch(() => toast("Clipboard blocked — select and copy manually", "err"));
}

function Line({ dir, active }: { dir: "row" | "col"; active: boolean }) {
  const dashClass = active ? "animate-dashflow" : "";
  if (dir === "col") {
    return (
      <svg className="h-10 w-2 flex-1" viewBox="0 0 2 40" preserveAspectRatio="none" aria-hidden="true">
        <line x1="1" y1="0" x2="1" y2="40" stroke="currentColor" strokeWidth="1.4" strokeDasharray="3 4" className={dashClass} />
      </svg>
    );
  }
  return (
    <svg className="h-2 w-full min-w-8 flex-1" viewBox="0 0 40 2" preserveAspectRatio="none" aria-hidden="true">
      <line x1="0" y1="1" x2="40" y2="1" stroke="currentColor" strokeWidth="1.4" strokeDasharray="3 4" className={dashClass} />
    </svg>
  );
}

function NodeDot({ label, lit }: { label: string; lit: boolean }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div
        className={`flex h-10 w-10 items-center justify-center border transition-colors duration-500 ${
          lit ? "border-phos bg-phos/10 text-phos" : "border-line bg-ink-800 text-moss"
        }`}
      >
        <IconNodes size={18} />
      </div>
      <span className="mono-label text-moss">{label}</span>
    </div>
  );
}

function BattBar({ level }: { level: number | null }) {
  if (level == null) return <span className="font-mono text-[11px] text-moss">n/a</span>;
  const pct = Math.round(level * 100);
  return (
    <span className="inline-flex items-center gap-2">
      <span className="inline-flex h-2.5 w-8 border border-line p-[2px]">
        <span
          className={`block h-full ${pct > 50 ? "bg-phos" : pct > 20 ? "bg-glowamber" : "bg-ember"}`}
          style={{ width: `${pct}%` }}
        />
      </span>
      <span className="font-mono text-[11px] text-moss">{pct}%</span>
    </span>
  );
}

export default function Console({ bridge }: { bridge: Bridge }) {
  const [target, setTarget] = useState("");
  const [copied, setCopied] = useState(false);
  const meta = STATUS_META[bridge.status];
  const linked = bridge.status === "linked";
  const active = linked || bridge.status === "connecting";

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    bridge.connect(target);
  };

  const doCopy = () => {
    if (!bridge.myId) return;
    copyText(bridge.myId, "Device code");
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };

  return (
    <section id="console" className="relative mx-auto w-full max-w-6xl px-4 pt-10 sm:px-6">
      {/* section header */}
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mono-label text-signal">01 — Pairing console</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Put this page on your phone,<br className="hidden sm:block" /> then close the loop.
          </h2>
        </div>
        <div className={`flex items-center gap-2 ${meta.led}`}>
          <span className={`h-2 w-2 ${meta.ledClass}`} />
          <span className="mono-label">{meta.word}</span>
          {bridge.mirror && linked && (
            <span className="mono-label ml-2 border border-glowamber/50 px-1.5 py-0.5 text-glowamber">MIRROR</span>
          )}
        </div>
      </div>

      {/* console body */}
      <div className="corner-ticks border border-line bg-ink-850/80 p-4 sm:p-6">
        <div className="grid gap-6 lg:grid-cols-[1fr_auto_1fr]">
          {/* this device */}
          <div className="border border-line bg-ink-900/70 p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <p className="mono-label text-moss">This device</p>
              <IconRadar size={15} className={bridge.myId ? "text-phos" : "text-moss"} />
            </div>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <span className="font-mono text-3xl font-bold tracking-[0.14em] text-fog sm:text-4xl">
                {bridge.myId || "··-····"}
              </span>
              <button
                onClick={doCopy}
                disabled={!bridge.myId}
                className="hard-btn flex items-center gap-1.5 border border-line bg-ink-800 px-3 py-2 font-mono text-[11px] uppercase tracking-widest text-fog hover:border-signal hover:text-signal"
              >
                {copied ? <IconCheck size={13} className="text-phos" /> : <IconCopy size={13} />}
                {copied ? "copied" : "copy"}
              </button>
            </div>
            <dl className="mt-4 space-y-1.5 border-t border-line pt-3 font-mono text-[11px] text-moss">
              <div className="flex justify-between gap-4"><dt className="uppercase tracking-widest">node</dt><dd className="text-fog">{bridge.myInfo.name}</dd></div>
              <div className="flex justify-between gap-4"><dt className="uppercase tracking-widest">stack</dt><dd>{bridge.myInfo.browser} · {bridge.myInfo.platform}</dd></div>
              <div className="flex justify-between gap-4"><dt className="uppercase tracking-widest">viewport</dt><dd>{bridge.myInfo.screen}</dd></div>
              <div className="flex items-center justify-between gap-4"><dt className="uppercase tracking-widest">cell</dt><dd><BattBar level={bridge.myInfo.battery} /></dd></div>
            </dl>
          </div>

          {/* link diagram */}
          <div className="flex flex-row items-center justify-center gap-2 text-line lg:flex-col lg:py-2">
            <NodeDot label="here" lit />
            <Line dir="row" active={active} />
            <div className={`mono-label px-1 ${meta.led} lg:py-1`}>
              {bridge.status === "connecting" ? "···" : linked ? "P2P" : "idle"}
            </div>
            <Line dir="row" active={active} />
            <NodeDot label="remote" lit={linked} />
          </div>

          {/* target device */}
          <div className="border border-line bg-ink-900/70 p-4 sm:p-5">
            <div className="flex items-center justify-between">
              <p className="mono-label text-moss">Target device</p>
              <IconAndroid size={15} className={linked ? "text-signal" : "text-moss"} />
            </div>
            <form onSubmit={onSubmit} className="mt-3">
              <label htmlFor="target-code" className="sr-only">Target device code</label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id="target-code"
                  value={target}
                  onChange={(e) => setTarget(e.target.value.toUpperCase())}
                  placeholder="TT-XXXX"
                  autoComplete="off"
                  spellCheck={false}
                  className="w-full border border-line bg-ink-950 px-3 py-2.5 font-mono text-lg font-bold tracking-[0.18em] text-signal placeholder:text-moss/40 focus:border-signal focus:outline-none"
                />
                <button
                  type="submit"
                  disabled={!target || bridge.status === "connecting" || !bridge.myId}
                  className="hard-btn flex items-center justify-center gap-2 border border-signal bg-signal px-5 py-2.5 font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-ink-950"
                >
                  Link up
                  <IconArrow size={14} />
                </button>
              </div>
            </form>
            <p className="mt-3 font-mono text-[11px] leading-relaxed text-moss">
              {linked && bridge.peerInfo
                ? `⇢ ${bridge.peerInfo.name} · ${bridge.peerInfo.browser} on ${bridge.peerInfo.platform}`
                : bridge.status === "connecting"
                  ? "⇢ dialing — hold both devices online…"
                  : "⇢ type the code shown on the other screen. Either direction works."}
            </p>
            <div className="mt-3 border-t border-line pt-3">
              <button
                onClick={bridge.startMirror}
                disabled={bridge.status !== "ready"}
                className="mono-label flex items-center gap-2 text-moss transition-colors hover:text-glowamber disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span className="inline-block h-1.5 w-1.5 rotate-45 bg-glowamber" />
                no second device? close a mirror loop
              </button>
            </div>
          </div>
        </div>

        {/* event log */}
        <div className="mt-5 border border-line bg-ink-950/80 p-3">
          <div className="flex items-center justify-between">
            <p className="mono-label text-moss">Event log</p>
            <span className="h-2 w-3 bg-signal animate-blink" aria-hidden="true" />
          </div>
          <ul className="mt-2 max-h-28 space-y-1 overflow-y-auto font-mono text-[11px] leading-relaxed">
            {bridge.log.length === 0 && (
              <li className="text-moss/60">-- radio warming up…</li>
            )}
            {[...bridge.log].reverse().map((l, i) => (
              <li key={l.ts + i} className="flex gap-3">
                <span className="shrink-0 text-moss/60">{fmtTime(l.ts)}</span>
                <span
                  className={`shrink-0 font-bold ${
                    l.tone === "ok" ? "text-phos" : l.tone === "err" ? "text-ember" : l.tone === "warn" ? "text-glowamber" : "text-signal"
                  }`}
                >
                  [{l.tag}]
                </span>
                <span className="text-fog/80">{l.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* pairing steps */}
      <ol className="mt-8 grid gap-6 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-start">
        {[
          { n: "1", t: "Open this page on the phone", d: "Chrome on Android, same URL. Nothing to install, nothing to sign." },
          { n: "2", t: "Swap the 7-character codes", d: "Each screen shows a code. Type one into the other — the handshake is symmetric." },
          { n: "3", t: "Beam things across", d: "Chat, files, clipboard, live sketches — straight down the WebRTC pipe." },
        ].map((s, i) => (
          <li key={s.n} className="contents">
            <div className="group flex gap-4">
              <span className="font-display text-6xl font-extrabold leading-none text-line transition-colors duration-300 group-hover:text-signal">
                {s.n}
              </span>
              <div className="pt-1">
                <p className="font-display text-lg font-bold">{s.t}</p>
                <p className="mt-1 text-sm leading-relaxed text-moss">{s.d}</p>
              </div>
            </div>
            {i < 2 && (
              <div className="hidden items-center pt-5 text-line md:flex" aria-hidden="true">
                <IconArrow size={22} />
              </div>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}

export { copyText };
