/* ============================================================================
 * TETHER GUARD — Security readiness and protection workflow
 * ============================================================================ */

import { useEffect, useState } from "react";
import { addEvent, getIdentity, setIdentity, type DeviceIdentity } from "../../lib/core";
import { Card, CheckboxRow, ExternalLink, SectionHeader, StatusPill } from "../ui";

interface ChecklistItem {
  id: string;
  label: string;
  description: string;
  category: "lock" | "backup" | "account" | "permissions" | "system";
  verified: boolean;
  notes?: string;
}

const DEFAULT_CHECKLIST: ChecklistItem[] = [
  {
    id: "screen-lock",
    label: "Screen lock enabled",
    description: "PIN, pattern, or password required to unlock",
    category: "lock",
    verified: false,
  },
  {
    id: "biometric",
    label: "Biometric authentication",
    description: "Fingerprint or face unlock configured",
    category: "lock",
    verified: false,
  },
  {
    id: "find-hub",
    label: "Google Find Hub enabled",
    description: "Device can be located, locked, or erased remotely",
    category: "system",
    verified: false,
  },
  {
    id: "atp",
    label: "Android Theft Protection",
    description: "Theft detection and lockdown (Pixel 8+)",
    category: "system",
    verified: false,
    notes: "Not available on all devices",
  },
  {
    id: "backup",
    label: "Google backup enabled",
    description: "Apps, data, and settings backed up to Google",
    category: "backup",
    verified: false,
  },
  {
    id: "backup-recent",
    label: "Recent backup verified",
    description: "Last backup within 7 days",
    category: "backup",
    verified: false,
  },
  {
    id: "2fa",
    label: "Google 2-step verification",
    description: "Two-factor authentication on Google account",
    category: "account",
    verified: false,
  },
  {
    id: "recovery-phone",
    label: "Account recovery phone",
    description: "Recovery phone number configured",
    category: "account",
    verified: false,
  },
  {
    id: "recovery-email",
    label: "Account recovery email",
    description: "Recovery email address configured",
    category: "account",
    verified: false,
  },
  {
    id: "unknown-sources",
    label: "Unknown sources disabled",
    description: "Block apps from unknown sources",
    category: "permissions",
    verified: false,
  },
  {
    id: "accessibility-audit",
    label: "Accessibility services audited",
    description: "Review apps with accessibility access",
    category: "permissions",
    verified: false,
    notes: "Check Settings > Accessibility",
  },
  {
    id: "notification-access",
    label: "Notification access audited",
    description: "Review apps with notification access",
    category: "permissions",
    verified: false,
    notes: "Check Settings > Apps > Special access",
  },
  {
    id: "device-admin",
    label: "Device admin apps reviewed",
    description: "Review apps with device admin privileges",
    category: "permissions",
    verified: false,
    notes: "Check Settings > Security > Device admin apps",
  },
  {
    id: "vpn-config",
    label: "VPN configurations reviewed",
    description: "Review installed VPN profiles",
    category: "permissions",
    verified: false,
  },
  {
    id: "usb-debugging",
    label: "USB debugging disabled",
    description: "Developer options USB debugging off",
    category: "system",
    verified: false,
    notes: "Cannot auto-detect from browser",
  },
  {
    id: "encryption",
    label: "Storage encryption enabled",
    description: "Device storage is encrypted",
    category: "system",
    verified: false,
    notes: "Standard on Android 6+",
  },
  {
    id: "security-updates",
    label: "Security updates current",
    description: "Latest security patch installed",
    category: "system",
    verified: false,
    notes: "Check Settings > System > System update",
  },
];

export default function Guard() {
  const [checklist, setChecklist] = useState<ChecklistItem[]>(DEFAULT_CHECKLIST);
  const [identity, setIdentityState] = useState<DeviceIdentity | null>(null);

  useEffect(() => {
    getIdentity().then(setIdentityState);
  }, []);

  const toggleItem = (id: string) => {
    setChecklist((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        const updated = { ...item, verified: !item.verified };
        addEvent(
          updated.verified ? "guard.checklist.verified" : "guard.checklist.unverified",
          "info",
          "user",
          "confirmed",
          `${updated.label} ${updated.verified ? "verified" : "unverified"}`
        );
        return updated;
      })
    );
  };

  const verifiedCount = checklist.filter((i) => i.verified).length;
  const completionPct = Math.round((verifiedCount / checklist.length) * 100);

  const categories = [
    { id: "lock", label: "LOCK SCREEN & BIOMETRICS" },
    { id: "backup", label: "BACKUP & RECOVERY" },
    { id: "account", label: "ACCOUNT SECURITY" },
    { id: "permissions", label: "PERMISSIONS & ACCESS" },
    { id: "system", label: "SYSTEM SECURITY" },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <SectionHeader
        number="GUARD"
        title="Security Readiness"
        subtitle="Verify your device is protected. Check each item manually — we cannot auto-detect Android system settings from the browser."
        right={
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs text-moss">
              {verifiedCount}/{checklist.length} verified
            </span>
            <StatusPill
              tone={completionPct >= 80 ? "confirmed" : completionPct >= 50 ? "warning" : "critical"}
              label={`${completionPct}%`}
            />
          </div>
        }
      />

      {/* Progress bar */}
      <div className="mb-6 h-2 border border-line bg-ink-900">
        <div
          className={`h-full transition-all ${
            completionPct >= 80 ? "bg-phos" : completionPct >= 50 ? "bg-glowamber" : "bg-ember"
          }`}
          style={{ width: `${completionPct}%` }}
        />
      </div>

      {/* Warning */}
      <div className="mb-6 border-l-4 border-glowamber bg-glowamber/10 p-4">
        <p className="text-sm font-bold text-glowamber">⚠ Manual Verification Required</p>
        <p className="mt-1 text-xs text-moss">
          Browser pages cannot access Android system settings. Verify each item manually on your device.
          This checklist tracks your self-reported verification status.
        </p>
      </div>

      {/* Checklist by category */}
      <div className="space-y-6">
        {categories.map((cat) => {
          const items = checklist.filter((i) => i.category === cat.id);
          const catVerified = items.filter((i) => i.verified).length;
          return (
            <Card key={cat.id} title={cat.label}>
              <div className="mb-3 flex items-center justify-between">
                <span className="font-mono text-xs text-moss">
                  {catVerified}/{items.length} verified
                </span>
                <StatusPill
                  tone={catVerified === items.length ? "confirmed" : catVerified > 0 ? "warning" : "unavailable"}
                  label={catVerified === items.length ? "COMPLETE" : catVerified > 0 ? "PARTIAL" : "PENDING"}
                  size="xs"
                />
              </div>
              <div className="space-y-2">
                {items.map((item) => (
                  <div key={item.id}>
                    <CheckboxRow
                      checked={item.verified}
                      onChange={() => toggleItem(item.id)}
                      label={item.label}
                      description={item.description}
                    />
                    {item.notes && (
                      <p className="ml-8 mt-1 text-[10px] text-moss/60">ℹ {item.notes}</p>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          );
        })}
      </div>

      {/* External resources */}
      <div className="mt-8">
        <Card title="EXTERNAL RESOURCES">
          <div className="grid gap-2 sm:grid-cols-2">
            <ExternalLink
              href="https://www.google.com/android/find"
              label="Google Find Hub"
              description="Locate, lock, or erase your device"
            />
            <ExternalLink
              href="https://myaccount.google.com/security"
              label="Google Account Security"
              description="Manage 2FA, recovery options"
            />
            <ExternalLink
              href="https://support.google.com/accounts/answer/185834"
              label="Account Recovery"
              description="Recover your Google account"
            />
            <ExternalLink
              href="https://support.google.com/pixel/answer/13176920"
              label="Android Theft Protection"
              description="Pixel 8+ theft detection"
            />
          </div>
        </Card>
      </div>
    </div>
  );
}
