import { useEffect, useRef, useState, type DragEvent, type FormEvent, type PointerEvent } from "react";
import type { Bridge, DrawOp } from "../hooks/useBridge";
import { fmtBytes, fmtTime } from "../hooks/useBridge";
import { toast } from "../lib/toast";
import { copyText } from "./Console";
import {
  IconBuzz, IconChat, IconCheck, IconClip, IconCopy, IconDownload,
  IconFile, IconNodes, IconPen, IconSend, IconTrash, IconX,
} from "./icons";

type TabId = "chat" | "files" | "clip" | "sketch" | "link";

/* ------------------------------- sketch pad ------------------------------- */

function SketchPad({ bridge }: { bridge: Bridge }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const strokeId = useRef(0);
  const drawing = useRef(false);
  const last = useRef<{ x: number; y: number } | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);

  const replay = (ops: DrawOp[]) => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const r = wrap.getBoundingClientRect();
    if (canvas.width !== Math.round(r.width * dpr) || canvas.height !== Math.round(r.height * dpr)) {
      canvas.width = Math.round(r.width * dpr);
      canvas.height = Math.round(r.height * dpr);
      canvas.style.width = `${r.width}px`;
      canvas.style.height = `${r.height}px`;
    }
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, r.width, r.height);
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    let pen: { x: number; y: number } | null = null;
    ops.forEach((o) => {
      if (o.op === "start" && o.x != null && o.y != null) {
        pen = { x: o.x * r.width, y: o.y * r.height };
        ctx.strokeStyle = o.me ? "rgba(127,224,167,0.95)" : "rgba(255,122,69,0.95)";
        ctx.beginPath();
        ctx.arc(pen.x, pen.y, 1.1, 0, Math.PI * 2);
        ctx.fillStyle = ctx.strokeStyle;
        ctx.fill();
      } else if (o.op === "move" && pen && o.x != null && o.y != null) {
        ctx.beginPath();
        ctx.moveTo(pen.x, pen.y);
        pen = { x: o.x * r.width, y: o.y * r.height };
        ctx.lineTo(pen.x, pen.y);
        ctx.stroke();
      } else if (o.op === "end") {
        pen = null;
      }
    });
  };

  useEffect(() => {
    replay(bridge.drawOps);
  });

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const ro = new ResizeObserver(() => replay(bridge.drawOps));
    ro.observe(wrap);
    return () => ro.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const norm = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return {
      x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)),
      y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)),
    };
  };

  const down = (e: PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = true;
    const p = norm(e);
    strokeId.current += 1;
    last.current = p;
    bridge.sendDraw({ op: "start", ...p, s: strokeId.current, me: true });
    setCursor(`${p.x.toFixed(2)}, ${p.y.toFixed(2)}`);
  };
  const move = (e: PointerEvent<HTMLCanvasElement>) => {
    const p = norm(e);
    setCursor(`${p.x.toFixed(2)}, ${p.y.toFixed(2)}`);
    if (!drawing.current) return;
    bridge.sendDraw({ op: "move", ...p, s: strokeId.current, me: true });
    last.current = p;
  };
  const up = () => {
    if (!drawing.current) return;
    drawing.current = false;
    bridge.sendDraw({ op: "end", s: strokeId.current, me: true });
  };

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-4 font-mono text-[11px] text-moss">
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 bg-phos" /> you</span>
          <span className="flex items-center gap-1.5"><span className="h-2 w-2 bg-signal" /> remote</span>
          <span className="hidden text-moss/60 sm:inline">xy {cursor ?? "—"}</span>
        </div>
        <button
          onClick={bridge.clearDraw}
          className="hard-btn flex items-center gap-1.5 border border-line bg-ink-800 px-3 py-1.5 font-mono text-[11px] uppercase tracking-widest text-moss hover:border-ember hover:text-ember"
        >
          <IconTrash size={13} /> clear pad
        </button>
      </div>
      <div
        ref={wrapRef}
        className="relative h-[340px] cursor-crosshair border border-line bg-ink-950/70 sm:h-[420px]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(234,240,227,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(234,240,227,0.04) 1px, transparent 1px)",
          backgroundSize: "26px 26px",
        }}
      >
        <canvas
          ref={canvasRef}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          onPointerLeave={up}
          className="absolute inset-0 touch-none"
        />
        {bridge.drawOps.length === 0 && (
          <p className="pointer-events-none absolute inset-0 flex items-center justify-center font-mono text-[11px] uppercase tracking-[0.25em] text-moss/50">
            draw here — it mirrors live
          </p>
        )}
      </div>
    </div>
  );
}

/* ------------------------------- chat panel ------------------------------- */

function ChatPanel({ bridge }: { bridge: Bridge }) {
  const [val, setVal] = useState("");
  const lastTyping = useRef(0);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [bridge.messages.length, bridge.typing]);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    bridge.sendChat(val);
    setVal("");
  };

  return (
    <div>
      <div className="flex h-[340px] flex-col border border-line bg-ink-950/70 sm:h-[420px]">
        <div className="flex items-center justify-between border-b border-line px-3 py-2">
          <span className="mono-label text-moss">Channel 01 — text</span>
          <span className={`mono-label ${bridge.typing ? "text-glowamber" : "text-moss/50"}`}>
            {bridge.typing ? "remote is typing" : "idle"}
          </span>
        </div>
        <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto p-3">
          {bridge.messages.length === 0 && (
            <p className="pt-10 text-center font-mono text-[11px] uppercase tracking-[0.25em] text-moss/50">
              {bridge.status === "linked" ? "channel open — say something" : "link a device to open the channel"}
            </p>
          )}
          {bridge.messages.map((m) => (
            <div key={m.id} className={`flex ${m.me ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[82%] border px-3 py-2 ${
                  m.me
                    ? "animate-pop border-signal/50 bg-signal/10"
                    : "animate-pop border-line bg-ink-800"
                }`}
              >
                <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{m.text}</p>
                <p className={`mt-1 font-mono text-[10px] ${m.me ? "text-signal/70" : "text-moss/70"}`}>
                  {m.me ? "you" : "remote"} · {fmtTime(m.ts)}
                </p>
              </div>
            </div>
          ))}
        </div>
        <form onSubmit={submit} className="flex gap-2 border-t border-line p-2.5">
          <input
            value={val}
            onChange={(e) => {
              setVal(e.target.value);
              if (Date.now() - lastTyping.current > 1000) {
                lastTyping.current = Date.now();
                bridge.sendTyping(true);
                window.setTimeout(() => bridge.sendTyping(false), 1400);
              }
            }}
            placeholder={bridge.status === "linked" ? "type to beam text across…" : "link a device first"}
            className="min-w-0 flex-1 border border-line bg-ink-900 px-3 py-2.5 text-sm focus:border-signal focus:outline-none"
          />
          <button
            type="submit"
            disabled={!val.trim() || bridge.status !== "linked"}
            className="hard-btn flex items-center gap-2 border border-signal bg-signal px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-widest text-ink-950"
          >
            <IconSend size={14} />
            <span className="hidden sm:inline">send</span>
          </button>
        </form>
      </div>
    </div>
  );
}

/* ------------------------------- files panel ------------------------------ */

function FilesPanel({ bridge }: { bridge: Bridge }) {
  const [drag, setDrag] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const onDrop = (e: DragEvent) => {
    e.preventDefault();
    setDrag(false);
    Array.from(e.dataTransfer.files).forEach((f) => void bridge.sendFile(f));
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div>
        <p className="mono-label mb-2 text-moss">Beam out</p>
        <div
          onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={onDrop}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Enter" && inputRef.current?.click()}
          className={`flex h-40 cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed transition-colors ${
            drag ? "border-signal bg-signal/10 text-signal" : "border-line bg-ink-950/60 text-moss hover:border-signal/60 hover:text-signal"
          }`}
        >
          <IconFile size={26} />
          <p className="font-mono text-[11px] uppercase tracking-[0.2em]">drop files / tap to pick</p>
          <p className="px-6 text-center font-mono text-[10px] text-moss/60">
            any type · chunked over the datachannel · nothing uploaded to a server
          </p>
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => {
              Array.from(e.target.files ?? []).forEach((f) => void bridge.sendFile(f));
              e.target.value = "";
            }}
          />
        </div>
        <ul className="mt-3 space-y-2">
          {bridge.txFiles.map((f) => {
            const pct = f.size ? Math.min(100, Math.round((f.sent / f.size) * 100)) : 0;
            return (
              <li key={f.fid} className="animate-pop border border-line bg-ink-950/60 px-3 py-2">
                <div className="flex items-center justify-between gap-3 font-mono text-[11px]">
                  <span className="truncate text-fog">{f.name}</span>
                  <span className={f.done ? "text-phos" : "text-glowamber"}>{f.done ? "sent ✓" : `${pct}%`}</span>
                </div>
                <div className="mt-1.5 h-1 bg-ink-800">
                  <div className={`h-full transition-all duration-150 ${f.done ? "bg-phos" : "bg-signal"}`} style={{ width: `${pct}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      <div>
        <p className="mono-label mb-2 text-moss">Received</p>
        {bridge.rxFiles.length === 0 ? (
          <div className="flex h-40 items-center justify-center border border-line bg-ink-950/40">
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-moss/50">
              {bridge.status === "linked" ? "waiting for inbound files" : "inbound tray"}
            </p>
          </div>
        ) : (
          <ul className="space-y-2">
            {bridge.rxFiles.map((f) => {
              const pct = f.size ? Math.min(100, Math.round((f.got / f.size) * 100)) : 0;
              return (
                <li key={f.fid} className="animate-pop border border-line bg-ink-950/60 px-3 py-2">
                  <div className="flex items-center justify-between gap-3 font-mono text-[11px]">
                    <span className="truncate text-fog">{f.name}</span>
                    <span className="shrink-0 text-moss">{fmtBytes(f.size)}</span>
                  </div>
                  {!f.done ? (
                    <>
                      <div className="mt-1.5 h-1 bg-ink-800">
                        <div className="h-full bg-phos transition-all duration-150" style={{ width: `${pct}%` }} />
                      </div>
                      <p className="mt-1 font-mono text-[10px] text-moss/70">receiving… {pct}%</p>
                    </>
                  ) : (
                    <a
                      href={f.url}
                      download={f.name}
                      className="hard-btn mt-1.5 inline-flex items-center gap-1.5 border border-phos bg-phos/10 px-3 py-1.5 font-mono text-[11px] font-bold uppercase tracking-widest text-phos"
                    >
                      <IconDownload size={13} /> save file
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}

/* ------------------------------ clipboard panel --------------------------- */

function ClipPanel({ bridge }: { bridge: Bridge }) {
  const [val, setVal] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const pull = async () => {
    try {
      const t = await navigator.clipboard.readText();
      if (t) {
        setVal(t);
        toast("Pulled from your clipboard", "ok");
      } else {
        toast("Your clipboard is empty", "warn");
      }
    } catch {
      toast("Clipboard read blocked — paste manually (Ctrl+V)", "err");
    }
  };

  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div>
        <p className="mono-label mb-2 text-moss">Compose & beam</p>
        <textarea
          value={val}
          onChange={(e) => setVal(e.target.value)}
          rows={6}
          placeholder="Paste or type text — a link, a code, an address…"
          className="w-full resize-y border border-line bg-ink-950/70 p-3 text-sm leading-relaxed focus:border-signal focus:outline-none"
        />
        <div className="mt-2 flex flex-wrap gap-2">
          <button
            onClick={() => { bridge.sendClip(val); setVal(""); }}
            disabled={!val.trim() || bridge.status !== "linked"}
            className="hard-btn flex items-center gap-2 border border-signal bg-signal px-4 py-2 font-mono text-[11px] font-bold uppercase tracking-widest text-ink-950"
          >
            <IconSend size={13} /> beam to remote
          </button>
          <button
            onClick={() => void pull()}
            className="hard-btn flex items-center gap-2 border border-line bg-ink-800 px-4 py-2 font-mono text-[11px] uppercase tracking-widest text-fog hover:border-phos hover:text-phos"
          >
            <IconClip size={13} /> pull my clipboard
          </button>
        </div>
        <p className="mt-3 font-mono text-[10px] leading-relaxed text-moss/70">
          Browsers guard the clipboard, so received payloads land in the tray — one tap copies them on the other side.
        </p>
      </div>
      <div>
        <p className="mono-label mb-2 text-moss">Tray ({bridge.clips.length})</p>
        {bridge.clips.length === 0 ? (
          <div className="flex h-40 items-center justify-center border border-line bg-ink-950/40">
            <p className="font-mono text-[11px] uppercase tracking-[0.25em] text-moss/50">clipboard tray empty</p>
          </div>
        ) : (
          <ul className="max-h-[380px] space-y-2 overflow-y-auto pr-1">
            {bridge.clips.map((c) => (
              <li key={c.id} className={`animate-pop border px-3 py-2 ${c.me ? "border-signal/40 bg-signal/5" : "border-phos/40 bg-phos/5"}`}>
                <div className="flex items-center justify-between gap-2">
                  <span className={`mono-label ${c.me ? "text-signal" : "text-phos"}`}>
                    {c.me ? "you → remote" : "remote → you"}
                  </span>
                  <span className="flex items-center gap-2 font-mono text-[10px] text-moss/70">
                    {fmtTime(c.ts)}
                    <button
                      onClick={() => {
                        copyText(c.text, "Payload");
                        setCopiedId(c.id);
                        window.setTimeout(() => setCopiedId(null), 1400);
                      }}
                      className="flex items-center gap-1 border border-line bg-ink-900 px-2 py-1 text-[10px] uppercase tracking-widest text-fog transition-colors hover:border-phos hover:text-phos"
                    >
                      {copiedId === c.id ? <IconCheck size={11} className="text-phos" /> : <IconCopy size={11} />}
                      copy
                    </button>
                  </span>
                </div>
                <p className="mt-1.5 max-h-24 overflow-y-auto whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-fog/90">
                  {c.text}
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

/* -------------------------------- link panel ------------------------------ */

function DeviceCard({ title, info, id, accent }: { title: string; info: Bridge["myInfo"] | Bridge["peerInfo"]; id?: string; accent: "phos" | "signal" }) {
  const tone = accent === "phos" ? "text-phos" : "text-signal";
  return (
    <div className="border border-line bg-ink-950/60 p-4">
      <p className={`mono-label ${tone}`}>{title}</p>
      {info ? (
        <>
          <p className="mt-2 font-display text-2xl font-bold">{info.name}</p>
          <dl className="mt-3 space-y-1.5 border-t border-line pt-3 font-mono text-[11px] text-moss">
            {id && <div className="flex justify-between"><dt className="uppercase tracking-widest">code</dt><dd className="text-fog">{id}</dd></div>}
            <div className="flex justify-between"><dt className="uppercase tracking-widest">stack</dt><dd>{info.browser} · {info.platform}</dd></div>
            <div className="flex justify-between"><dt className="uppercase tracking-widest">viewport</dt><dd>{info.screen}</dd></div>
            <div className="flex justify-between items-center">
              <dt className="uppercase tracking-widest">cell</dt>
              <dd>
                {info.battery == null ? (
                  <span className="text-moss/60">n/a</span>
                ) : (
                  <span className="flex items-center gap-2">
                    <span className="inline-flex h-2.5 w-9 border border-line p-[2px]">
                      <span
                        className={`block h-full ${info.battery > 0.5 ? "bg-phos" : info.battery > 0.2 ? "bg-glowamber" : "bg-ember"}`}
                        style={{ width: `${Math.round(info.battery * 100)}%` }}
                      />
                    </span>
                    {Math.round(info.battery * 100)}%
                  </span>
                )}
              </dd>
            </div>
          </dl>
        </>
      ) : (
        <p className="mt-6 pb-6 text-center font-mono text-[11px] uppercase tracking-[0.25em] text-moss/50">
          no remote node on the link
        </p>
      )}
    </div>
  );
}

function LinkPanel({ bridge }: { bridge: Bridge }) {
  return (
    <div>
      <div className="grid gap-4 md:grid-cols-2">
        <DeviceCard title="This device" info={bridge.myInfo} id={bridge.myId} accent="phos" />
        <DeviceCard title="Remote device" info={bridge.peerInfo} accent="signal" />
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button
          onClick={bridge.sendBuzz}
          disabled={bridge.status !== "linked"}
          className="hard-btn flex items-center gap-2 border border-glowamber bg-glowamber/10 px-5 py-2.5 font-mono text-[12px] font-bold uppercase tracking-[0.2em] text-glowamber"
        >
          <IconBuzz size={16} /> buzz the phone
        </button>
        <button
          onClick={bridge.disconnect}
          disabled={bridge.status !== "linked"}
          className="hard-btn flex items-center gap-2 border border-ember/70 bg-transparent px-5 py-2.5 font-mono text-[12px] uppercase tracking-[0.2em] text-ember"
        >
          <IconX size={14} /> cut the link
        </button>
        <p className="font-mono text-[10px] leading-relaxed text-moss/70">
          Buzz triggers the remote's vibration motor (Android). Signaling rides the free PeerJS cloud;
          <span className="text-fog/80"> the payload itself is device-to-device.</span>
        </p>
      </div>
    </div>
  );
}

/* -------------------------------- workspace ------------------------------- */

export default function Workspace({ bridge }: { bridge: Bridge }) {
  const [tab, setTab] = useState<TabId>("chat");
  const linked = bridge.status === "linked";

  const tabs: { id: TabId; label: string; icon: typeof IconChat; count?: number }[] = [
    { id: "chat", label: "Chat", icon: IconChat, count: bridge.messages.length },
    { id: "files", label: "Files", icon: IconFile, count: bridge.rxFiles.length + bridge.txFiles.length },
    { id: "clip", label: "Clipboard", icon: IconClip, count: bridge.clips.length },
    { id: "sketch", label: "Sketch", icon: IconPen },
    { id: "link", label: "Link", icon: IconNodes },
  ];

  return (
    <section id="bridge" className="relative mx-auto mt-20 w-full max-w-6xl scroll-mt-24 px-4 sm:px-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="mono-label text-signal">02 — The bridge</p>
          <h2 className="mt-2 font-display text-3xl font-bold tracking-tight sm:text-4xl">
            Five things flow across.
          </h2>
        </div>
        <p className={`mono-label ${linked ? "text-phos" : "text-moss/60"}`}>
          {linked ? "datachannel hot" : "panels preview locally until you pair"}
        </p>
      </div>

      <div className="corner-ticks border border-line bg-ink-850/80 p-3 sm:p-5">
        <div className="mb-4 flex flex-wrap gap-1.5" role="tablist" aria-label="Bridge panels">
          {tabs.map((t) => {
            const Ico = t.icon;
            const on = tab === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                aria-selected={on}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 border px-3 py-2 font-mono text-[11px] uppercase tracking-[0.18em] transition-all duration-150 ${
                  on
                    ? "border-signal bg-signal text-ink-950 shadow-[3px_3px_0_0_rgba(10,18,14,0.9)]"
                    : "border-line bg-ink-900 text-moss hover:border-signal/50 hover:text-fog"
                }`}
              >
                <Ico size={14} />
                {t.label}
                {t.count != null && t.count > 0 && (
                  <span className={`px-1 font-bold ${on ? "bg-ink-950 text-signal" : "bg-ink-700 text-fog"}`}>{t.count}</span>
                )}
              </button>
            );
          })}
        </div>

        <div key={tab} className="animate-fadeup">
          {tab === "chat" && <ChatPanel bridge={bridge} />}
          {tab === "files" && <FilesPanel bridge={bridge} />}
          {tab === "clip" && <ClipPanel bridge={bridge} />}
          {tab === "sketch" && <SketchPad bridge={bridge} />}
          {tab === "link" && <LinkPanel bridge={bridge} />}
        </div>
      </div>
    </section>
  );
}
