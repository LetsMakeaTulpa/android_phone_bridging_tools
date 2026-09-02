import Peer from "peerjs";
import type { DataConnection } from "peerjs";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "../lib/toast";

/* ---------------------------------- types ---------------------------------- */

export type LinkStatus = "boot" | "ready" | "connecting" | "linked" | "error";

export interface DeviceInfo {
  name: string;
  platform: string;
  browser: string;
  screen: string;
  battery: number | null;
}

export interface ChatMsg {
  id: string;
  me: boolean;
  text: string;
  ts: number;
}

export interface ClipItem {
  id: string;
  me: boolean;
  text: string;
  ts: number;
}

export interface RxFile {
  fid: string;
  name: string;
  size: number;
  mime: string;
  got: number;
  done: boolean;
  url?: string;
}

export interface TxFile {
  fid: string;
  name: string;
  size: number;
  sent: number;
  done: boolean;
}

export interface DrawOp {
  op: "start" | "move" | "end" | "clear";
  x?: number;
  y?: number;
  s?: number;
  me: boolean;
}

export interface LogLine {
  ts: number;
  tag: string;
  text: string;
  tone: "ok" | "warn" | "err" | "info";
}

type Msg =
  | ({ t: "hello" } & DeviceInfo)
  | { t: "batt"; level: number }
  | { t: "chat"; id: string; text: string; ts: number }
  | { t: "typing"; on: boolean }
  | { t: "clip"; id: string; text: string; ts: number }
  | { t: "buzz"; ts: number }
  | ({ t: "draw" } & DrawOp)
  | { t: "file-meta"; fid: string; name: string; size: number; mime: string }
  | { t: "file-chunk"; fid: string; data: ArrayBuffer; seq: number }
  | { t: "file-done"; fid: string };

/* --------------------------------- helpers --------------------------------- */

const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function genCode() {
  let s = "";
  for (let i = 0; i < 4; i++) s += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  return `TT-${s}`;
}

export function normalizeCode(raw: string) {
  const s = raw.trim().toUpperCase().replace(/\s+/g, "");
  if (!s) return "";
  return s.startsWith("TT-") ? s : `TT-${s.replace(/^TT/, "")}`;
}

export function fmtBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  if (n < 1024 * 1024 * 1024) return `${(n / 1024 / 1024).toFixed(1)} MB`;
  return `${(n / 1024 / 1024 / 1024).toFixed(2)} GB`;
}

export function fmtTime(ts: number) {
  return new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
}

function deviceGuess(): DeviceInfo {
  const ua = navigator.userAgent;
  const android = /Android/i.test(ua);
  const ios = /iPhone|iPad|iPod/i.test(ua);
  const mac = /Macintosh/i.test(ua);
  const win = /Windows/i.test(ua);
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /OPR\//.test(ua)
      ? "Opera"
      : /Firefox\//.test(ua)
        ? "Firefox"
        : /Chrome\//.test(ua)
          ? "Chrome"
          : /Safari\//.test(ua)
            ? "Safari"
            : "Browser";
  const name = android
    ? "ANDROID DEVICE"
    : ios
      ? "iOS DEVICE"
      : mac
        ? "MAC"
        : win
          ? "WINDOWS PC"
          : /Linux/.test(ua)
            ? "LINUX NODE"
            : "UNKNOWN NODE";
  return {
    name,
    platform: android ? "Android" : ios ? "iOS" : mac ? "macOS" : win ? "Windows" : "Linux",
    browser,
    screen: `${window.innerWidth}×${window.innerHeight}`,
    battery: null,
  };
}

/* tiny synth feedback */
let actx: AudioContext | null = null;
function blip(kind: "up" | "msg" | "file") {
  try {
    actx = actx || new AudioContext();
    const o = actx.createOscillator();
    const g = actx.createGain();
    o.connect(g);
    g.connect(actx.destination);
    const t = actx.currentTime;
    const seq = kind === "up" ? [520, 780] : kind === "msg" ? [660] : [440, 560, 700];
    seq.forEach((f, i) => {
      o.frequency.setValueAtTime(f, t + i * 0.09);
    });
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(0.05, t + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, t + seq.length * 0.09 + 0.08);
    o.start(t);
    o.stop(t + seq.length * 0.09 + 0.12);
  } catch {
    /* audio unavailable */
  }
}

/* ---------------------------------- hook ----------------------------------- */

export function useBridge() {
  const peerRef = useRef<Peer | null>(null);
  const connRef = useRef<DataConnection | null>(null);
  const rxChunks = useRef<Map<string, ArrayBuffer[]>>(new Map());
  const connectTimer = useRef<number | null>(null);
  const batteryRef = useRef<{ level: number } | null>(null);

  const [status, setStatus] = useState<LinkStatus>("boot");
  const [myId, setMyId] = useState("");
  const [myInfo, setMyInfo] = useState<DeviceInfo>(() => deviceGuess());
  const [peerInfo, setPeerInfo] = useState<DeviceInfo | null>(null);
  const [mirror, setMirror] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [typing, setTyping] = useState(false);
  const [clips, setClips] = useState<ClipItem[]>([]);
  const [rxFiles, setRxFiles] = useState<RxFile[]>([]);
  const [txFiles, setTxFiles] = useState<TxFile[]>([]);
  const [drawOps, setDrawOps] = useState<DrawOp[]>([]);
  const [log, setLog] = useState<LogLine[]>([]);

  const statusRef = useRef(status);
  statusRef.current = status;

  const pushLog = useCallback((tag: string, text: string, tone: LogLine["tone"] = "info") => {
    setLog((l) => [...l.slice(-29), { ts: Date.now(), tag, text, tone }]);
  }, []);

  /* ------------------------------ receive path ------------------------------ */

  const receive = useCallback(
    (m: Msg) => {
      switch (m.t) {
        case "hello":
          setPeerInfo({ name: m.name, platform: m.platform, browser: m.browser, screen: m.screen, battery: m.battery });
          pushLog("RX", `handshake — ${m.name} · ${m.browser} on ${m.platform}`, "ok");
          break;
        case "batt":
          setPeerInfo((p) => (p ? { ...p, battery: m.level } : p));
          break;
        case "chat":
          setMessages((ms) => [...ms.slice(-199), { id: m.id, me: false, text: m.text, ts: m.ts }]);
          navigator.vibrate?.(24);
          blip("msg");
          break;
        case "typing":
          setTyping(m.on);
          break;
        case "clip":
          setClips((c) => [{ id: m.id, me: false, text: m.text, ts: m.ts }, ...c.slice(0, 19)]);
          toast("Clipboard payload received", "ok");
          break;
        case "buzz":
          navigator.vibrate?.([120, 60, 120, 60, 200]);
          toast("Remote device buzzed you", "warn");
          pushLog("RX", "haptic buzz", "warn");
          break;
        case "draw":
          setDrawOps((ops) => {
            if (m.op === "clear") return [];
            const next = [...ops, { ...m, me: false }];
            return next.length > 8000 ? next.slice(4000) : next;
          });
          break;
        case "file-meta":
          rxChunks.current.set(m.fid, []);
          setRxFiles((f) => [{ fid: m.fid, name: m.name, size: m.size, mime: m.mime, got: 0, done: false }, ...f.slice(0, 11)]);
          pushLog("RX", `incoming file — ${m.name} (${fmtBytes(m.size)})`, "info");
          break;
        case "file-chunk": {
          const arr = rxChunks.current.get(m.fid);
          if (arr) arr.push(m.data);
          setRxFiles((f) =>
            f.map((x) => (x.fid === m.fid ? { ...x, got: x.got + m.data.byteLength } : x))
          );
          break;
        }
        case "file-done":
          setRxFiles((f) =>
            f.map((x) => {
              if (x.fid !== m.fid) return x;
              const parts = rxChunks.current.get(m.fid) ?? [];
              rxChunks.current.delete(m.fid);
              const blob = new Blob(parts, { type: x.mime || "application/octet-stream" });
              return { ...x, done: true, url: URL.createObjectURL(blob) };
            })
          );
          toast("File complete — ready to save", "ok");
          blip("file");
          pushLog("RX", "file complete", "ok");
          break;
      }
    },
    [pushLog]
  );

  /* ------------------------------- attach path ------------------------------ */

  const wire = useCallback(
    (conn: DataConnection, isMirror: boolean) => {
      conn.on("open", () => {
        if (connectTimer.current) {
          window.clearTimeout(connectTimer.current);
          connectTimer.current = null;
        }
        setStatus("linked");
        blip("up");
        pushLog("LNK", isMirror ? "mirror loop closed — talking to yourself" : "datachannel OPEN", "ok");
        const hello: Msg = { t: "hello", ...myInfo, battery: batteryRef.current?.level ?? null };
        conn.send(hello);
      });
      conn.on("data", (d) => receive(d as Msg));
      conn.on("close", () => {
        if (connRef.current === conn || isMirror) {
          connRef.current = null;
          setPeerInfo(null);
          setTyping(false);
          setMirror(false);
          if (statusRef.current !== "boot") {
            setStatus(peerRef.current && !peerRef.current.destroyed ? "ready" : "error");
            pushLog("LNK", "link closed", "warn");
          }
        }
      });
      conn.on("error", (e) => pushLog("ERR", e.message || "connection error", "err"));
    },
    [myInfo, pushLog, receive]
  );

  const attach = useCallback(
    (conn: DataConnection) => {
      const self = peerRef.current?.id != null && conn.peer === peerRef.current.id;
      if (connRef.current && self) {
        wire(conn, true); // second leg of a mirror loop: wire it, keep primary
        return;
      }
      if (connRef.current) connRef.current.close();
      connRef.current = conn;
      setMirror(self);
      setStatus("connecting");
      setPeerInfo(null);
      pushLog("LNK", self ? "closing local mirror loop…" : `handshake with ${conn.peer}…`, "info");
      wire(conn, self);
      connectTimer.current = window.setTimeout(() => {
        if (statusRef.current === "connecting") {
          setStatus("ready");
          pushLog("ERR", "handshake timed out — is the other device online?", "err");
          toast("Handshake timed out", "err");
        }
      }, 15000);
    },
    [pushLog, wire]
  );

  /* -------------------------------- boot peer ------------------------------- */

  useEffect(() => {
    const peer = new Peer(genCode());
    peerRef.current = peer;

    peer.on("open", (id) => {
      setMyId(id);
      setStatus("ready");
      pushLog("NET", `on air as ${id} — signaling via PeerJS cloud`, "ok");
    });
    peer.on("connection", (conn) => attach(conn));
    peer.on("disconnected", () => {
      if (!peer.destroyed) {
        pushLog("NET", "signaling dropped — re-dialing", "warn");
        try {
          peer.reconnect();
        } catch {
          /* noop */
        }
      }
    });
    peer.on("error", (err) => {
      const e = err as Error & { type?: string };
      if (e.type === "peer-unavailable") {
        setStatus((s) => (s === "connecting" ? "ready" : s));
        pushLog("ERR", "that code is not on the air", "err");
        toast("Code not found — check the other screen", "err");
      } else if (e.type === "unavailable-id" || e.type === "network") {
        pushLog("ERR", e.type === "network" ? "signaling server unreachable — check your connection" : "id clash, re-rolling", "err");
        setStatus("error");
      } else {
        pushLog("ERR", e.message || "peer error", "err");
      }
    });

    // battery telemetry (works in Chrome on Android)
    const nav = navigator as Navigator & { getBattery?: () => Promise<{ level: number; addEventListener: (t: string, f: () => void) => void }> };
    nav.getBattery?.().then((b) => {
      batteryRef.current = { level: b.level };
      setMyInfo((i) => ({ ...i, battery: b.level }));
      b.addEventListener("levelchange", () => {
        batteryRef.current = { level: b.level };
        setMyInfo((i) => ({ ...i, battery: b.level }));
        if (connRef.current?.open) connRef.current.send({ t: "batt", level: b.level } satisfies Msg);
      });
    }).catch(() => undefined);

    return () => {
      try {
        peer.destroy();
      } catch {
        /* noop */
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ------------------------------- public API ------------------------------- */

  const connect = useCallback(
    (raw: string) => {
      const peer = peerRef.current;
      if (!peer || peer.destroyed) {
        toast("Radio still booting — one second", "warn");
        return;
      }
      const code = normalizeCode(raw);
      if (!code) return;
      if (code === peer.id) {
        toast("That's your own code — use mirror mode instead", "warn");
        return;
      }
      if (connRef.current) connRef.current.close();
      attach(peer.connect(code, { reliable: true }));
    },
    [attach]
  );

  const startMirror = useCallback(() => {
    const peer = peerRef.current;
    if (!peer || !peer.id || connRef.current) return;
    attach(peer.connect(peer.id, { reliable: true }));
  }, [attach]);

  const disconnect = useCallback(() => {
    if (connRef.current) {
      pushLog("LNK", "link terminated by operator", "warn");
      connRef.current.close();
      connRef.current = null;
      setPeerInfo(null);
      setMirror(false);
      setStatus("ready");
    }
  }, [pushLog]);

  const send = useCallback((m: Msg) => {
    if (connRef.current?.open) {
      connRef.current.send(m);
      return true;
    }
    return false;
  }, []);

  const requireLink = useCallback(() => {
    if (!connRef.current?.open) {
      toast("Link is down — pair a device first", "warn");
      return false;
    }
    return true;
  }, []);

  const sendChat = useCallback(
    (text: string) => {
      const body = text.trim();
      if (!body || !requireLink()) return;
      const msg: ChatMsg = { id: uid(), me: true, text: body, ts: Date.now() };
      setMessages((ms) => [...ms.slice(-199), msg]);
      send({ t: "chat", id: msg.id, text: body, ts: msg.ts });
      send({ t: "typing", on: false });
    },
    [requireLink, send]
  );

  const sendTyping = useCallback(
    (on: boolean) => {
      send({ t: "typing", on });
    },
    [send]
  );

  const sendClip = useCallback(
    (text: string) => {
      const body = text.trim();
      if (!body || !requireLink()) return;
      const item: ClipItem = { id: uid(), me: true, text: body, ts: Date.now() };
      setClips((c) => [item, ...c.slice(0, 19)]);
      send({ t: "clip", id: item.id, text: body, ts: item.ts });
      toast("Clipboard beamed to remote", "ok");
    },
    [requireLink, send]
  );

  const sendBuzz = useCallback(() => {
    if (!requireLink()) return;
    send({ t: "buzz", ts: Date.now() });
    toast("Buzz sent — their phone should hum", "ok");
  }, [requireLink, send]);

  const sendDraw = useCallback(
    (op: DrawOp) => {
      setDrawOps((ops) => {
        if (op.op === "clear") return [];
        const next = [...ops, op];
        return next.length > 8000 ? next.slice(4000) : next;
      });
      send({ t: "draw", ...op });
    },
    [send]
  );

  const clearDraw = useCallback(() => {
    setDrawOps([]);
    send({ t: "draw", op: "clear", me: true });
  }, [send]);

  const sendFile = useCallback(
    async (file: File) => {
      if (!requireLink()) return;
      const fid = uid();
      const size = file.size;
      setTxFiles((f) => [{ fid, name: file.name, size, sent: 0, done: false }, ...f.slice(0, 11)]);
      send({ t: "file-meta", fid, name: file.name, size, mime: file.type });
      pushLog("TX", `beaming ${file.name} (${fmtBytes(size)})`, "info");
      const CHUNK = 64 * 1024;
      const buf = await file.arrayBuffer();
      let offset = 0;
      let seq = 0;
      while (offset < buf.byteLength) {
        const slice = buf.slice(offset, offset + CHUNK);
        if (!send({ t: "file-chunk", fid, data: slice, seq: seq++ })) {
          toast("Link dropped mid-transfer", "err");
          return;
        }
        offset += slice.byteLength;
        setTxFiles((f) => f.map((x) => (x.fid === fid ? { ...x, sent: offset } : x)));
        await new Promise((r) => setTimeout(r, 0));
      }
      send({ t: "file-done", fid });
      setTxFiles((f) => f.map((x) => (x.fid === fid ? { ...x, done: true } : x)));
      toast(`${file.name} delivered`, "ok");
      pushLog("TX", `${file.name} delivered`, "ok");
    },
    [pushLog, requireLink, send]
  );

  return {
    status,
    myId,
    myInfo,
    peerInfo,
    mirror,
    messages,
    typing,
    clips,
    rxFiles,
    txFiles,
    drawOps,
    log,
    connect,
    startMirror,
    disconnect,
    sendChat,
    sendTyping,
    sendClip,
    sendBuzz,
    sendDraw,
    clearDraw,
    sendFile,
  };
}

export type Bridge = ReturnType<typeof useBridge>;
