/* ============================================================================
 * TETHER SETTINGS — Configuration and identity management
 * ============================================================================ */

import { useEffect, useState } from "react";
import { clearIdentity, getIdentity, setIdentity, storageClear, type DeviceIdentity } from "../../lib/core";
import { addEvent } from "../../lib/core";
import { Card, ConfirmDialog, SectionHeader, StatusPill } from "../ui";

export default function Settings() {
  const [identity, setIdentityState] = useState<DeviceIdentity | null>(null);
  const [name, setName] = useState("");
  const [imei, setImei] = useState("");
  const [serial, setSerial] = useState("");
  const [recoveryMessage, setRecoveryMessage] = useState("");
  const [recoveryContact, setRecoveryContact] = useState("");
  const [showClear, setShowClear] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getIdentity().then((id) => {
      if (id) {
        setIdentityState(id);
        setName(id.name);
        setImei(id.imei || "");
        setSerial(id.serial || "");
        setRecoveryMessage(id.recoveryMessage || "");
        setRecoveryContact(id.recoveryContact || "");
      }
    });
  }, []);

  const save = async () => {
    setSaving(true);
    const id: DeviceIdentity = {
      id: identity?.id || crypto.randomUUID?.() || Date.now().toString(),
      name: name.trim() || "My Device",
      imei: imei.trim() || undefined,
      serial: serial.trim() || undefined,
      recoveryMessage: recoveryMessage.trim() || undefined,
      recoveryContact: recoveryContact.trim() || undefined,
      createdAt: identity?.createdAt || Date.now(),
      lastSeen: Date.now(),
    };
    await setIdentity(id);
    setIdentityState(id);
    addEvent("settings.identity.saved", "info", "user", "confirmed", "Device identity saved");
    setSaving(false);
  };

  const doClear = async () => {
    await clearIdentity();
    setIdentityState(null);
    setName("");
    setImei("");
    setSerial("");
    setRecoveryMessage("");
    setRecoveryContact("");
    setShowClear(false);
    addEvent("settings.identity.cleared", "warning", "user", "confirmed", "Device identity cleared");
  };

  const clearAllData = () => {
    storageClear();
    addEvent("settings.data.cleared", "critical", "user", "confirmed", "All local data cleared");
    window.location.reload();
  };

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <SectionHeader
        number="SETTINGS"
        title="Configuration"
        subtitle="Device identity, recovery settings, and data management"
        right={
          identity ? (
            <StatusPill tone="confirmed" label="IDENTITY SET" />
          ) : (
            <StatusPill tone="warning" label="NOT CONFIGURED" />
          )
        }
      />

      {/* Device identity */}
      <Card title="DEVICE IDENTITY">
        <p className="mb-4 text-xs text-moss">
          Configure your device identity for recovery purposes. IMEI and serial are encrypted locally using AES-256-GCM.
        </p>
        <div className="space-y-3">
          <div>
            <label className="mono-label text-moss">Device Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My Samsung Galaxy A16"
              className="mt-1 w-full border border-line bg-ink-900 px-3 py-2 text-sm text-fog focus:border-signal focus:outline-none"
            />
          </div>
          <div>
            <label className="mono-label text-moss">IMEI (encrypted)</label>
            <input
              type="text"
              value={imei}
              onChange={(e) => setImei(e.target.value)}
              placeholder="Dial *#06# on your phone to find IMEI"
              className="mt-1 w-full border border-line bg-ink-900 px-3 py-2 font-mono text-sm text-fog focus:border-signal focus:outline-none"
            />
            <p className="mt-1 text-[10px] text-moss/60">
              Find IMEI: Dial *#06# or check Settings &gt; About phone &gt; Status
            </p>
          </div>
          <div>
            <label className="mono-label text-moss">Serial Number (encrypted)</label>
            <input
              type="text"
              value={serial}
              onChange={(e) => setSerial(e.target.value)}
              placeholder="Check Settings &gt; About phone"
              className="mt-1 w-full border border-line bg-ink-900 px-3 py-2 font-mono text-sm text-fog focus:border-signal focus:outline-none"
            />
          </div>
          <button
            onClick={save}
            disabled={saving || !name.trim()}
            className="hard-btn border border-signal bg-signal px-6 py-2 font-mono text-xs font-bold uppercase tracking-widest text-ink-950 disabled:opacity-40"
          >
            {saving ? "Saving..." : "Save Identity"}
          </button>
        </div>
      </Card>

      {/* Recovery settings */}
      <div className="mt-6">
        <Card title="RECOVERY SETTINGS">
          <p className="mb-4 text-xs text-moss">
            Configure recovery message and contact info. Displayed when the page is open on a lost device.
          </p>
          <div className="space-y-3">
            <div>
              <label className="mono-label text-moss">Recovery Message</label>
              <textarea
                value={recoveryMessage}
                onChange={(e) => setRecoveryMessage(e.target.value)}
                placeholder="This device is lost. Please contact the owner."
                rows={3}
                className="mt-1 w-full resize-y border border-line bg-ink-900 px-3 py-2 text-sm text-fog focus:border-signal focus:outline-none"
              />
              <p className="mt-1 text-[10px] text-moss/60">
                Shown on the lock screen when the page is open and visible
              </p>
            </div>
            <div>
              <label className="mono-label text-moss">Recovery Contact</label>
              <input
                type="text"
                value={recoveryContact}
                onChange={(e) => setRecoveryContact(e.target.value)}
                placeholder="owner@example.com or +1-555-0123"
                className="mt-1 w-full border border-line bg-ink-900 px-3 py-2 text-sm text-fog focus:border-signal focus:outline-none"
              />
            </div>
            <button
              onClick={save}
              disabled={saving}
              className="hard-btn border border-signal bg-signal px-6 py-2 font-mono text-xs font-bold uppercase tracking-widest text-ink-950 disabled:opacity-40"
            >
              Save Recovery Settings
            </button>
          </div>
        </Card>
      </div>

      {/* Data management */}
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        <Card title="DATA MANAGEMENT">
          <p className="mb-3 text-xs text-moss">
            All data is stored locally and encrypted. Clear data to remove everything.
          </p>
          <button
            onClick={() => setShowClear(true)}
            className="hard-btn border border-ember/50 px-4 py-2 font-mono text-xs uppercase tracking-widest text-ember"
          >
            Clear Device Identity
          </button>
        </Card>

        <Card title="DANGER ZONE">
          <p className="mb-3 text-xs text-moss">
            Permanently delete all local data: events, commands, identity, settings.
          </p>
          <button
            onClick={clearAllData}
            className="hard-btn border-2 border-ember bg-ember px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest text-ink-950"
          >
            Clear All Data
          </button>
        </Card>
      </div>

      {/* About */}
      <div className="mt-6">
        <Card title="ABOUT TETHER">
          <dl className="space-y-2 font-mono text-xs">
            <div className="flex justify-between">
              <dt className="text-moss">Version</dt>
              <dd className="text-fog">2.0.0 (Security Console)</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-moss">Protocol</dt>
              <dd className="text-fog">WebRTC via PeerJS</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-moss">Encryption</dt>
              <dd className="text-fog">AES-256-GCM (local storage)</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-moss">Storage</dt>
              <dd className="text-fog">localStorage (encrypted)</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-moss">Backend</dt>
              <dd className="text-fog">None (peer-to-peer)</dd>
            </div>
          </dl>
        </Card>
      </div>

      <ConfirmDialog
        open={showClear}
        title="Clear device identity?"
        description="This will remove your device identity (name, IMEI, serial, recovery settings). Security events and commands will be preserved."
        confirmLabel="Clear Identity"
        tone="warning"
        onConfirm={doClear}
        onCancel={() => setShowClear(false)}
      />
    </div>
  );
}
