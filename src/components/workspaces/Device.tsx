/* ============================================================================
 * TETHER DEVICE — Device information and capability matrix
 * ============================================================================ */

import type { Bridge } from "../../hooks/useBridge";
import { useBattery, useGeolocation, useNetwork, useVisibility } from "../../hooks/useSensors";
import { getCapabilities, type Capability } from "../../lib/core";
import { Card, Metric, SectionHeader, StatusPill } from "../ui";

export default function Device({ bridge }: { bridge: Bridge }) {
  const battery = useBattery();
  const geo = useGeolocation();
  const network = useNetwork();
  const visibility = useVisibility();
  const capabilities = getCapabilities();

  const levelTone = (level: Capability["level"]) =>
    level === "full" ? "confirmed" : level === "partial" ? "warning" : level === "requires-native" ? "unavailable" : "unavailable";

  return (
    <div className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <SectionHeader
        number="DEVICE"
        title="Device Information"
        subtitle="Current device telemetry and capability matrix"
      />

      {/* Live telemetry */}
      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Metric
          label="Battery"
          value={battery.level != null ? Math.round(battery.level * 100) : "—"}
          unit={battery.level != null ? "%" : ""}
          tone={battery.level != null && battery.level > 0.5 ? "confirmed" : battery.level != null && battery.level > 0.2 ? "warning" : "critical"}
          hint={battery.charging ? "Charging" : battery.supported ? "Discharging" : "API unavailable"}
        />
        <Metric
          label="Network"
          value={network.online ? "ONLINE" : "OFFLINE"}
          tone={network.online ? "confirmed" : "critical"}
          hint={network.type !== "unknown" ? network.type.toUpperCase() : "Type unknown"}
        />
        <Metric
          label="Visibility"
          value={visibility.visible ? "FOREGROUND" : "BACKGROUND"}
          tone={visibility.visible ? "confirmed" : "warning"}
          hint={visibility.lastVisible ? `Last visible: ${new Date(visibility.lastVisible).toLocaleTimeString()}` : undefined}
        />
        <Metric
          label="Location"
          value={geo.position ? "FIXED" : "NONE"}
          tone={geo.position ? "confirmed" : "unknown"}
          hint={geo.position ? `±${Math.round(geo.position.accuracy)}m accuracy` : geo.error || "Not available"}
        />
      </div>

      {/* Connection details */}
      <div className="mb-6 grid gap-4 lg:grid-cols-2">
        <Card title="THIS DEVICE" status={{ tone: "confirmed", label: "LOCAL" }}>
          <dl className="space-y-2 font-mono text-xs">
            <div className="flex justify-between">
              <dt className="text-moss">Code</dt>
              <dd className="text-fog">{bridge.myId || "—"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-moss">Platform</dt>
              <dd className="text-fog">{bridge.myInfo.platform}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-moss">Browser</dt>
              <dd className="text-fog">{bridge.myInfo.browser}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-moss">Viewport</dt>
              <dd className="text-fog">{bridge.myInfo.screen}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-moss">Battery API</dt>
              <dd className="text-fog">{battery.supported ? "Supported" : "Unavailable"}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-moss">Geolocation</dt>
              <dd className="text-fog">{"geolocation" in navigator ? "Available" : "Unavailable"}</dd>
            </div>
          </dl>
        </Card>

        <Card
          title="REMOTE DEVICE"
          status={{
            tone: bridge.peerInfo ? "confirmed" : "unknown",
            label: bridge.peerInfo ? "CONNECTED" : "NOT PAIRED",
          }}
        >
          {bridge.peerInfo ? (
            <dl className="space-y-2 font-mono text-xs">
              <div className="flex justify-between">
                <dt className="text-moss">Name</dt>
                <dd className="text-fog">{bridge.peerInfo.name}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-moss">Platform</dt>
                <dd className="text-fog">{bridge.peerInfo.platform}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-moss">Browser</dt>
                <dd className="text-fog">{bridge.peerInfo.browser}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-moss">Viewport</dt>
                <dd className="text-fog">{bridge.peerInfo.screen}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-moss">Battery</dt>
                <dd className="text-fog">
                  {bridge.peerInfo.battery != null ? `${Math.round(bridge.peerInfo.battery * 100)}%` : "Unknown"}
                </dd>
              </div>
            </dl>
          ) : (
            <p className="py-4 text-center text-xs text-moss">
              No remote device paired. Use the Pair workspace to connect.
            </p>
          )}
        </Card>
      </div>

      {/* Capability matrix */}
      <Card title="CAPABILITY MATRIX">
        <p className="mb-4 text-xs text-moss">
          What this browser page can and cannot do. Native Android app required for system-level access.
        </p>
        <div className="max-h-[500px] overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-ink-900">
              <tr className="border-b border-line">
                <th className="p-2 font-mono text-moss">Capability</th>
                <th className="p-2 font-mono text-moss">Status</th>
                <th className="p-2 font-mono text-moss">Browser</th>
                <th className="p-2 font-mono text-moss">Native</th>
                <th className="p-2 font-mono text-moss">Notes</th>
              </tr>
            </thead>
            <tbody>
              {capabilities.map((cap) => (
                <tr key={cap.id} className="border-b border-line/50 hover:bg-ink-800/50">
                  <td className="p-2">
                    <p className="font-medium text-fog">{cap.name}</p>
                    <p className="text-[10px] text-moss">{cap.description}</p>
                  </td>
                  <td className="p-2">
                    <StatusPill tone={levelTone(cap.level)} label={cap.level.toUpperCase().replace("-", " ")} size="xs" />
                  </td>
                  <td className="p-2">
                    <span className={`inline-block h-2 w-2 ${cap.browserSupported ? "bg-phos" : "bg-moss/40"}`} />
                  </td>
                  <td className="p-2">
                    <span className={`inline-block h-2 w-2 ${cap.nativeRequired ? "bg-glowamber" : "bg-moss/40"}`} />
                  </td>
                  <td className="p-2 text-[10px] text-moss">{cap.notes || "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 flex gap-4 font-mono text-[10px] text-moss">
          <span className="flex items-center gap-1"><span className="h-2 w-2 bg-phos" /> Browser supported</span>
          <span className="flex items-center gap-1"><span className="h-2 w-2 bg-glowamber" /> Native required</span>
          <span className="flex items-center gap-1"><span className="h-2 w-2 bg-moss/40" /> Not available</span>
        </div>
      </Card>
    </div>
  );
}
