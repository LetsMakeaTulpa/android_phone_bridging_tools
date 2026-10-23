/* ============================================================================
 * TETHER SENSORS — Geolocation, battery, network, visibility
 * Honest capability indicators — only reports what's actually measurable
 * ============================================================================ */

import { useCallback, useEffect, useRef, useState } from "react";

/* ------------------------------- Geolocation ------------------------------ */

export interface GeoPosition {
  lat: number;
  lon: number;
  accuracy: number;
  altitude: number | null;
  timestamp: number;
  source: "browser-geolocation";
}

export interface GeoState {
  position: GeoPosition | null;
  loading: boolean;
  error: string | null;
  permission: "granted" | "denied" | "prompt" | "unknown";
  watching: boolean;
  lastUpdated: number | null;
}

export function useGeolocation() {
  const [state, setState] = useState<GeoState>({
    position: null,
    loading: false,
    error: null,
    permission: "unknown",
    watching: false,
    lastUpdated: null,
  });
  const watchId = useRef<number | null>(null);

  useEffect(() => {
    if (!("geolocation" in navigator)) {
      setState((s) => ({ ...s, error: "Geolocation API unavailable", permission: "denied" }));
      return;
    }
    if ("permissions" in navigator) {
      navigator.permissions.query({ name: "geolocation" }).then((r) => {
        setState((s) => ({ ...s, permission: r.state as GeoState["permission"] }));
      }).catch(() => undefined);
    }
    return () => {
      if (watchId.current != null) navigator.geolocation.clearWatch(watchId.current);
    };
  }, []);

  const requestOnce = useCallback(() => {
    if (!("geolocation" in navigator)) return;
    setState((s) => ({ ...s, loading: true, error: null }));
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setState((s) => ({
          ...s,
          position: {
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
            altitude: pos.coords.altitude,
            timestamp: pos.timestamp,
            source: "browser-geolocation",
          },
          loading: false,
          lastUpdated: Date.now(),
          permission: "granted",
        }));
      },
      (err) => {
        setState((s) => ({
          ...s,
          loading: false,
          error: err.message,
          permission: err.code === 1 ? "denied" : s.permission,
        }));
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  const startWatching = useCallback(() => {
    if (!("geolocation" in navigator) || watchId.current != null) return;
    setState((s) => ({ ...s, watching: true }));
    watchId.current = navigator.geolocation.watchPosition(
      (pos) => {
        setState((s) => ({
          ...s,
          position: {
            lat: pos.coords.latitude,
            lon: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
            altitude: pos.coords.altitude,
            timestamp: pos.timestamp,
            source: "browser-geolocation",
          },
          lastUpdated: Date.now(),
          permission: "granted",
        }));
      },
      (err) => {
        setState((s) => ({ ...s, error: err.message }));
      },
      { enableHighAccuracy: true, maximumAge: 30000, timeout: 15000 }
    );
  }, []);

  const stopWatching = useCallback(() => {
    if (watchId.current != null) {
      navigator.geolocation.clearWatch(watchId.current);
      watchId.current = null;
    }
    setState((s) => ({ ...s, watching: false }));
  }, []);

  return { ...state, requestOnce, startWatching, stopWatching };
}

/* --------------------------------- Battery -------------------------------- */

export interface BatteryState {
  level: number | null;
  charging: boolean | null;
  chargingTime: number | null;
  dischargingTime: number | null;
  supported: boolean;
}

export function useBattery() {
  const [state, setState] = useState<BatteryState>({
    level: null,
    charging: null,
    chargingTime: null,
    dischargingTime: null,
    supported: "getBattery" in navigator,
  });

  useEffect(() => {
    const nav = navigator as Navigator & { getBattery?: () => Promise<any> };
    if (!nav.getBattery) return;
    let bm: any = null;

    nav.getBattery().then((b: any) => {
      bm = b;
      const update = () =>
        setState({
          level: b.level,
          charging: b.charging,
          chargingTime: b.chargingTime === Infinity ? null : b.chargingTime,
          dischargingTime: b.dischargingTime === Infinity ? null : b.dischargingTime,
          supported: true,
        });
      update();
      b.addEventListener("levelchange", update);
      b.addEventListener("chargingchange", update);
      b.addEventListener("chargingtimechange", update);
      b.addEventListener("dischargingtimechange", update);
    }).catch(() => undefined);

    return () => {
      if (bm) {
        bm.removeEventListener("levelchange", () => undefined);
        bm.removeEventListener("chargingchange", () => undefined);
      }
    };
  }, []);

  return state;
}

/* --------------------------------- Network -------------------------------- */

export interface NetworkState {
  online: boolean;
  type: string;
  downlink: number | null;
  rtt: number | null;
  supported: boolean;
}

export function useNetwork() {
  const [state, setState] = useState<NetworkState>(() => {
    const conn = (navigator as Navigator & { connection?: { effectiveType?: string; downlink?: number; rtt?: number } }).connection;
    return {
      online: navigator.onLine,
      type: conn?.effectiveType ?? "unknown",
      downlink: conn?.downlink ?? null,
      rtt: conn?.rtt ?? null,
      supported: "onLine" in navigator,
    };
  });

  useEffect(() => {
    const update = () => {
      const conn = (navigator as Navigator & { connection?: { effectiveType?: string; downlink?: number; rtt?: number } }).connection;
      setState({
        online: navigator.onLine,
        type: conn?.effectiveType ?? "unknown",
        downlink: conn?.downlink ?? null,
        rtt: conn?.rtt ?? null,
        supported: true,
      });
    };
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  return state;
}

/* ------------------------------- Visibility ------------------------------- */

export interface VisibilityState {
  visible: boolean;
  hidden: boolean;
  lastHidden: number | null;
  lastVisible: number | null;
}

export function useVisibility() {
  const [state, setState] = useState<VisibilityState>({
    visible: !document.hidden,
    hidden: document.hidden,
    lastHidden: null,
    lastVisible: null,
  });

  useEffect(() => {
    const handler = () => {
      const now = Date.now();
      setState((s) => ({
        visible: !document.hidden,
        hidden: document.hidden,
        lastHidden: document.hidden ? now : s.lastHidden,
        lastVisible: !document.hidden ? now : s.lastVisible,
      }));
    };
    document.addEventListener("visibilitychange", handler);
    return () => document.removeEventListener("visibilitychange", handler);
  }, []);

  return state;
}

/* --------------------------- Audio Alert System --------------------------- */

let audioCtx: AudioContext | null = null;

export function playAlertSound(type: "ping" | "alarm" | "siren" = "alarm") {
  try {
    audioCtx = audioCtx || new AudioContext();
    const ctx = audioCtx;
    if (ctx.state === "suspended") ctx.resume();

    if (type === "ping") {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.connect(g);
      g.connect(ctx.destination);
      o.frequency.setValueAtTime(880, ctx.currentTime);
      o.frequency.setValueAtTime(1100, ctx.currentTime + 0.1);
      g.gain.setValueAtTime(0.3, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.4);
      o.start(ctx.currentTime);
      o.stop(ctx.currentTime + 0.4);
    } else if (type === "alarm") {
      for (let i = 0; i < 5; i++) {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.connect(g);
        g.connect(ctx.destination);
        const t = ctx.currentTime + i * 0.3;
        o.frequency.setValueAtTime(i % 2 === 0 ? 800 : 1000, t);
        g.gain.setValueAtTime(0.4, t);
        g.gain.exponentialRampToValueAtTime(0.01, t + 0.25);
        o.start(t);
        o.stop(t + 0.25);
      }
    } else {
      // siren
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.connect(g);
      g.connect(ctx.destination);
      const t = ctx.currentTime;
      for (let i = 0; i < 8; i++) {
        o.frequency.setValueAtTime(i % 2 === 0 ? 600 : 900, t + i * 0.25);
      }
      g.gain.setValueAtTime(0.35, t);
      g.gain.exponentialRampToValueAtTime(0.01, t + 2);
      o.start(t);
      o.stop(t + 2);
    }
  } catch {
    // audio unavailable
  }
}
