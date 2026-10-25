/* ============================================================================
 * TETHER CORE — Local-first security infrastructure
 * Encryption, storage, events, commands, capabilities
 * ============================================================================ */

import { uid } from "../hooks/useBridge";

/* --------------------------------- Crypto --------------------------------- */

const SALT = "tether-v1-salt";
const IV_LENGTH = 12;

async function getKey(password: string): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );
  return crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: enc.encode(SALT),
      iterations: 100000,
      hash: "SHA-256",
    },
    keyMaterial,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  );
}

export async function encrypt(text: string, password: string): Promise<string> {
  const key = await getKey(password);
  const iv = crypto.getRandomValues(new Uint8Array(IV_LENGTH));
  const enc = new TextEncoder();
  const encrypted = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv },
    key,
    enc.encode(text)
  );
  const combined = new Uint8Array(iv.length + encrypted.byteLength);
  combined.set(iv);
  combined.set(new Uint8Array(encrypted), iv.length);
  return btoa(String.fromCharCode(...combined));
}

export async function decrypt(base64: string, password: string): Promise<string> {
  const key = await getKey(password);
  const combined = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));
  const iv = combined.slice(0, IV_LENGTH);
  const data = combined.slice(IV_LENGTH);
  const decrypted = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, data);
  return new TextDecoder().decode(decrypted);
}

/* --------------------------------- Storage -------------------------------- */

const STORAGE_PREFIX = "tether:";

export function storageGet<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(STORAGE_PREFIX + key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function storageSet<T>(key: string, value: T): void {
  try {
    localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  } catch (e) {
    console.error("Storage write failed:", e);
  }
}

export function storageRemove(key: string): void {
  localStorage.removeItem(STORAGE_PREFIX + key);
}

export function storageClear(): void {
  Object.keys(localStorage)
    .filter((k) => k.startsWith(STORAGE_PREFIX))
    .forEach((k) => localStorage.removeItem(k));
}

/* --------------------------------- Events --------------------------------- */

export type EventSeverity = "info" | "warning" | "critical";
export type EventSource = "system" | "user" | "remote" | "app";

export interface SecurityEvent {
  id: string;
  ts: number;
  type: string;
  severity: EventSeverity;
  source: EventSource;
  confidence: "confirmed" | "likely" | "possible" | "unknown";
  details: string;
  metadata?: Record<string, unknown>;
}

const EVENTS_KEY = "events";
const MAX_EVENTS = 1000;

export function getEvents(): SecurityEvent[] {
  return storageGet<SecurityEvent[]>(EVENTS_KEY, []);
}

export function addEvent(
  type: string,
  severity: EventSeverity,
  source: EventSource,
  confidence: SecurityEvent["confidence"],
  details: string,
  metadata?: Record<string, unknown>
): SecurityEvent {
  const event: SecurityEvent = {
    id: uid(),
    ts: Date.now(),
    type,
    severity,
    source,
    confidence,
    details,
    metadata,
  };
  const events = getEvents();
  events.unshift(event);
  storageSet(EVENTS_KEY, events.slice(0, MAX_EVENTS));
  return event;
}

export function clearEvents(): void {
  storageRemove(EVENTS_KEY);
}

export function exportEvents(): string {
  return JSON.stringify(getEvents(), null, 2);
}

/* -------------------------------- Commands -------------------------------- */

export type CommandStatus = "pending" | "delivered" | "executed" | "rejected" | "expired" | "failed";

export interface Command {
  id: string;
  type: string;
  params: Record<string, unknown>;
  targetDeviceId: string;
  ownerId: string;
  nonce: string;
  createdAt: number;
  expiresAt: number;
  status: CommandStatus;
  deliveredAt?: number;
  executedAt?: number;
  result?: string;
  audit: Array<{ ts: number; action: string; details?: string }>;
}

const COMMANDS_KEY = "commands";
const COMMAND_TTL_MS = 5 * 60 * 1000; // 5 minutes

export function getCommands(): Command[] {
  return storageGet<Command[]>(COMMANDS_KEY, []);
}

export function createCommand(
  type: string,
  params: Record<string, unknown>,
  targetDeviceId: string,
  ownerId: string
): Command {
  const cmd: Command = {
    id: uid(),
    type,
    params,
    targetDeviceId,
    ownerId,
    nonce: crypto.randomUUID ? crypto.randomUUID() : uid() + uid(),
    createdAt: Date.now(),
    expiresAt: Date.now() + COMMAND_TTL_MS,
    status: "pending",
    audit: [{ ts: Date.now(), action: "created" }],
  };
  const cmds = getCommands();
  cmds.unshift(cmd);
  storageSet(COMMANDS_KEY, cmds.slice(0, 100));
  addEvent("command.created", "info", "user", "confirmed", `Command ${type} queued`, { commandId: cmd.id });
  return cmd;
}

export function updateCommandStatus(id: string, status: CommandStatus, result?: string): void {
  const cmds = getCommands();
  const cmd = cmds.find((c) => c.id === id);
  if (!cmd) return;
  cmd.status = status;
  cmd.audit.push({ ts: Date.now(), action: `status:${status}`, details: result });
  if (status === "delivered") cmd.deliveredAt = Date.now();
  if (status === "executed") cmd.executedAt = Date.now();
  if (result) cmd.result = result;
  storageSet(COMMANDS_KEY, cmds);
  addEvent(`command.${status}`, status === "executed" ? "info" : "warning", "system", "confirmed", `Command ${cmd.type} ${status}`, { commandId: id });
}

export function expireOldCommands(): void {
  const cmds = getCommands();
  const now = Date.now();
  let changed = false;
  cmds.forEach((cmd) => {
    if (cmd.status === "pending" && cmd.expiresAt < now) {
      cmd.status = "expired";
      cmd.audit.push({ ts: now, action: "status:expired" });
      changed = true;
    }
  });
  if (changed) storageSet(COMMANDS_KEY, cmds);
}

export function clearCommands(): void {
  storageRemove(COMMANDS_KEY);
}

/* ----------------------------- Capabilities ------------------------------- */

export type CapabilityLevel = "full" | "partial" | "requires-native" | "unavailable";

export interface Capability {
  id: string;
  name: string;
  description: string;
  level: CapabilityLevel;
  browserSupported: boolean;
  nativeRequired: boolean;
  permissionRequired?: string;
  notes?: string;
}

export const CAPABILITIES: Capability[] = [
  {
    id: "pairing",
    name: "Device Pairing",
    description: "WebRTC peer-to-peer connection via PeerJS",
    level: "full",
    browserSupported: true,
    nativeRequired: false,
  },
  {
    id: "chat",
    name: "Text Chat",
    description: "Real-time messaging over datachannel",
    level: "full",
    browserSupported: true,
    nativeRequired: false,
  },
  {
    id: "files",
    name: "File Transfer",
    description: "Chunked file transfer (64KB chunks)",
    level: "full",
    browserSupported: true,
    nativeRequired: false,
  },
  {
    id: "clipboard",
    name: "Clipboard Sync",
    description: "Copy/paste between devices",
    level: "partial",
    browserSupported: true,
    nativeRequired: false,
    notes: "Requires user gesture to read clipboard",
  },
  {
    id: "sketch",
    name: "Shared Sketch",
    description: "Real-time collaborative drawing",
    level: "full",
    browserSupported: true,
    nativeRequired: false,
  },
  {
    id: "location",
    name: "Location Tracking",
    description: "GPS coordinates via Geolocation API",
    level: "partial",
    browserSupported: true,
    nativeRequired: false,
    permissionRequired: "geolocation",
    notes: "Only while page is open and in foreground",
  },
  {
    id: "battery",
    name: "Battery Monitoring",
    description: "Battery level and charging status",
    level: "partial",
    browserSupported: true,
    nativeRequired: false,
    permissionRequired: "battery",
    notes: "Chromium browsers only",
  },
  {
    id: "network",
    name: "Network Status",
    description: "Online/offline detection",
    level: "full",
    browserSupported: true,
    nativeRequired: false,
  },
  {
    id: "visibility",
    name: "Page Visibility",
    description: "Detect when page is in background",
    level: "full",
    browserSupported: true,
    nativeRequired: false,
  },
  {
    id: "audio-alert",
    name: "Audible Alert",
    description: "Play sound on remote device",
    level: "partial",
    browserSupported: true,
    nativeRequired: false,
    notes: "Only while page is open and not muted",
  },
  {
    id: "recovery-message",
    name: "Recovery Message",
    description: "Display message on lock screen",
    level: "partial",
    browserSupported: true,
    nativeRequired: false,
    notes: "Only while page is open and visible",
  },
  {
    id: "system-settings",
    name: "System Settings Access",
    description: "Read Android system settings",
    level: "requires-native",
    browserSupported: false,
    nativeRequired: true,
    notes: "Requires native Android app",
  },
  {
    id: "app-inventory",
    name: "Installed Apps",
    description: "List installed applications",
    level: "requires-native",
    browserSupported: false,
    nativeRequired: true,
    notes: "Requires native Android app with QUERY_ALL_PACKAGES",
  },
  {
    id: "remote-lock",
    name: "Remote Lock",
    description: "Lock the device remotely",
    level: "unavailable",
    browserSupported: false,
    nativeRequired: true,
    notes: "Use Google Find Hub instead",
  },
  {
    id: "remote-erase",
    name: "Remote Erase",
    description: "Erase device data remotely",
    level: "unavailable",
    browserSupported: false,
    nativeRequired: true,
    notes: "Use Google Find Hub instead",
  },
  {
    id: "sim-change",
    name: "SIM Change Detection",
    description: "Detect SIM card changes",
    level: "requires-native",
    browserSupported: false,
    nativeRequired: true,
    notes: "Requires native Android app",
  },
  {
    id: "usb-debugging",
    name: "USB Debugging Status",
    description: "Check USB debugging state",
    level: "requires-native",
    browserSupported: false,
    nativeRequired: true,
    notes: "Requires native Android app",
  },
  {
    id: "lock-accounts",
    name: "Block Account Changes",
    description: "Prevent adding/removing Google accounts when stolen",
    level: "requires-native",
    browserSupported: false,
    nativeRequired: true,
    notes: "Requires Device Admin privileges",
  },
  {
    id: "lock-settings",
    name: "Block Settings Access",
    description: "Disable settings when stolen",
    level: "requires-native",
    browserSupported: false,
    nativeRequired: true,
    notes: "Requires Device Admin privileges",
  },
  {
    id: "disable-apps",
    name: "Disable All Apps",
    description: "Block all apps except Phone when stolen",
    level: "requires-native",
    browserSupported: false,
    nativeRequired: true,
    notes: "Requires Accessibility Services",
  },
  {
    id: "full-lockdown",
    name: "Full Device Lockdown",
    description: "Brick the device completely when stolen",
    level: "requires-native",
    browserSupported: false,
    nativeRequired: true,
    notes: "Requires Device Owner enrollment",
  },
  {
    id: "anti-reset",
    name: "Factory Reset Protection",
    description: "Prevent factory reset by thief",
    level: "requires-native",
    browserSupported: false,
    nativeRequired: true,
    notes: "Requires Device Owner enrollment",
  },
];

export function getCapabilities(): Capability[] {
  return CAPABILITIES;
}

export function getCapability(id: string): Capability | undefined {
  return CAPABILITIES.find((c) => c.id === id);
}

/* ----------------------------- Device Identity ---------------------------- */

export interface DeviceIdentity {
  id: string;
  name: string;
  imei?: string; // encrypted
  serial?: string; // encrypted
  recoveryMessage?: string; // encrypted
  recoveryContact?: string;
  createdAt: number;
  lastSeen?: number;
}

const IDENTITY_KEY = "identity";
const ENCRYPTION_PASSWORD = "tether-device-key"; // In production, derive from user auth

export async function getIdentity(): Promise<DeviceIdentity | null> {
  const raw = storageGet<string | null>(IDENTITY_KEY, null);
  if (!raw) return null;
  try {
    const decrypted = await decrypt(raw, ENCRYPTION_PASSWORD);
    return JSON.parse(decrypted);
  } catch {
    return null;
  }
}

export async function setIdentity(identity: DeviceIdentity): Promise<void> {
  const encrypted = await encrypt(JSON.stringify(identity), ENCRYPTION_PASSWORD);
  storageSet(IDENTITY_KEY, encrypted);
}

export async function updateIdentity(updates: Partial<DeviceIdentity>): Promise<void> {
  const current = await getIdentity();
  if (!current) return;
  await setIdentity({ ...current, ...updates });
}

export function clearIdentity(): void {
  storageRemove(IDENTITY_KEY);
}

/* ----------------------------- Incident Report ---------------------------- */

export interface IncidentReport {
  id: string;
  createdAt: number;
  deviceIdentity: DeviceIdentity | null;
  events: SecurityEvent[];
  commands: Command[];
  summary: string;
}

export async function generateIncidentReport(): Promise<IncidentReport> {
  const identity = await getIdentity();
  const events = getEvents();
  const commands = getCommands();
  const summary = `Incident report generated at ${new Date().toISOString()}. ${events.length} security events recorded. ${commands.length} commands issued.`;
  
  return {
    id: uid(),
    createdAt: Date.now(),
    deviceIdentity: identity,
    events,
    commands,
    summary,
  };
}

export function exportIncidentReport(report: IncidentReport): string {
  return JSON.stringify(report, null, 2);
}
