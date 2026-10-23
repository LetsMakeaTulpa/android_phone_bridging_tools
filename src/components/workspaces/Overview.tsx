/* ============================================================================
 * TETHER OVERVIEW — Security operations dashboard
 * ============================================================================ */

import type { Bridge } from "../../hooks/useBridge";
import { useBattery, useGeolocation, useNetwork, useVisibility } from "../../hooks/useSensors";
import { getCommands, getEvents, getIdentity, type DeviceIdentity } from "../../lib/core";
import { Card, Metric, SectionHeader, StatusPill, Timeline, type TimelineItem } from "../ui";
import { useEffect, useState } from "react";

export default function Overview({ bridge }: { bridge: Bridge }) {
  const battery = useBattery();
  const geo = useGeolocation();
  const network = useNetwork();
  const visibility = useVisibility();
  const [identity, setIdentity] = useState<DeviceIdentity | null>(null);

  useEffect(() => {
    getIdentity().then(setIdentity);
  }, []);

  const events = getEvents();
  const commands = getCommands();
  const recentEvents = events.slice(0, 5);
  const pendingCommands = commands.filter((c) => c.status === "pending");

  // Security posture score (simplified)
  const postureFactors = [
    { label: "Device paired", ok: bridge.status === "linked" },
    { label: "Network online", ok: network.online },
    { label: "Page visible", ok: visibility.visible },
    { label: "Battery known", ok: battery.level != null },
    { label: "Location available", ok: geo.position != null },
    { label: "Identity configured", ok: identity != null },
  ];
  const postureScore = Math.round((postureFactors.filter((f) => f.ok).length / postureFactors.length) * 100);

  const timelineItems: TimelineItem[] = recentEvents.map((e) => ({
    ts: e.ts,
    label: e.type,
    detail: e.details,
    tone: e.severity === "critical" ? "critical" : e.severity === "warning" ? "warning" : "confirmed",
  }));

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <SectionHeader
        number="OVERVIEW"
        title="Security Operations Console"
        subtitle="Real-time device status, security posture, and recent events"
      />

      {/* Top metrics */}
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Metric
          label="Security Posture"
          value={postureScore}
          unit="%"
          tone={postureScore >= 80 ? "confirmed" : postureScore >= 50 ? "warning" : "critical"}
          hint={`${postureFactors.filter((f) => f.ok).length}/${postureFactors.length} factors active`}
        />
        <Metric
          label="Connection"
          value={bridge.status === "linked" ? "LINKED" : bridge.status.toUpperCase()}
          tone={bridge.status === "linked" ? "confirmed" : bridge.status === "error" ? "critical" : "warning"}
          hint={bridge.peerInfo ? bridge.peerInfo.name : "No remote device"}
        />
        <Metric
          label="Battery"
          value={battery.level != null ? Math.round(battery.level * 100) : "—"}
          unit={battery.level != null ? "%" : ""}
          tone={battery.level != null && battery.level > 0.5 ? "confirmed" : battery.level != null && battery.level > 0.2 ? "warning" : "critical"}
          hint={battery.charging ? "Charging" : battery.level != null ? "Discharging" : "Unavailable"}
        />
        <Metric
          label="Network"
          value={network.online ? "ONLINE" : "OFFLINE"}
          tone={network.online ? "confirmed" : "critical"}
          hint={network.type !== "unknown" ? network.type.toUpperCase() : undefined}
        />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Device identity */}
        <Card
          title="DEVICE IDENTITY"
          status={{
            tone: identity ? "confirmed" : "unknown",
            label: identity ? "CONFIGURED" : "NOT SET",
          }}
        >
          {identity ? (
            <dl className="space-y-2 font-mono text-xs">
              <div className="flex justify-between">
                <dt className="text-moss">Name</dt>
                <dd className="text-fog">{identity.name}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-moss">IMEI</dt>
                <dd className="text-fog">{identity.imei ? "•••••••••••••••" : "Not set"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-moss">Serial</dt>
                <dd className="text-fog">{identity.serial ? "••••••••" : "Not set"}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-moss">Last seen</dt>
                <dd className="text-fog">
                  {identity.lastSeen ? new Date(identity.lastSeen).toLocaleString() : "Never"}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="py-4 text-center text-xs text-moss">
              Configure device identity in Settings to enable recovery features
            </p>
          )}
        </Card>

        {/* Location */}
        <Card
          title="LOCATION"
          status={{
            tone: geo.position ? "confirmed" : geo.loading ? "warning" : "unknown",
            label: geo.position ? "AVAILABLE" : geo.loading ? "LOADING" : "UNAVAILABLE",
          }}
        >
          {geo.position ? (
            <div className="space-y-2">
              <dl className="font-mono text-xs">
                <div className="flex justify-between">
                  <dt className="text-moss">Coordinates</dt>
                  <dd className="text-fog">
                    {geo.position.lat.toFixed(5)}, {geo.position.lon.toFixed(5)}
                  </dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-moss">Accuracy</dt>
                  <dd className="text-fog">±{Math.round(geo.position.accuracy)}m</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-moss">Updated</dt>
                  <dd className="text-fog">{new Date(geo.position.timestamp).toLocaleTimeString()}</dd>
                </div>
              </dl>
              <p className="text-[10px] text-moss/60">
                ⚠ Location only available while page is open and in foreground
              </p>
            </div>
          ) : (
            <p className="py-4 text-center text-xs text-moss">
              {geo.error || "Location not available. Grant permission in Settings."}
            </p>
          )}
        </Card>

        {/* Pending commands */}
        <Card
          title="PENDING COMMANDS"
          status={{
            tone: pendingCommands.length > 0 ? "warning" : "confirmed",
            label: pendingCommands.length > 0 ? `${pendingCommands.length} PENDING` : "NONE",
          }}
        >
          {pendingCommands.length > 0 ? (
            <ul className="space-y-2">
              {pendingCommands.slice(0, 5).map((cmd) => (
                <li key={cmd.id} className="border border-line bg-ink-900/50 p-2">
                  <p className="font-mono text-xs text-fog">{cmd.type}</p>
                  <p className="mt-0.5 text-[10px] text-moss">
                    Queued {new Date(cmd.createdAt).toLocaleTimeString()}
                  </p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="py-4 text-center text-xs text-moss">No pending commands</p>
          )}
        </Card>

        {/* Recent events */}
        <Card title="RECENT EVENTS">
          {timelineItems.length > 0 ? (
            <Timeline items={timelineItems} />
          ) : (
            <p className="py-4 text-center text-xs text-moss">No security events recorded</p>
          )}
        </Card>
      </div>

      {/* Security posture breakdown */}
      <div className="mt-6">
        <Card title="SECURITY POSTURE BREAKDOWN">
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {postureFactors.map((f) => (
              <div key={f.label} className="flex items-center gap-2 border border-line bg-ink-900/50 p-2">
                <span className={`h-2 w-2 ${f.ok ? "bg-phos" : "bg-moss/40"}`} />
                <span className="text-xs text-fog">{f.label}</span>
                <StatusPill tone={f.ok ? "confirmed" : "unavailable"} label={f.ok ? "OK" : "NO"} size="xs" />
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
