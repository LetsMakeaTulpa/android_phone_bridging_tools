import { useState } from "react";
import { IconX } from "./icons";
import { Card, SectionHeader, TabBar } from "./ui";

type GuideCategory = "activation" | "stealth" | "troubleshooting";

interface Guide {
  id: string;
  title: string;
  steps: string[];
  notes?: string[];
  warning?: string;
}

const GUIDES: Record<GuideCategory, Guide[]> = {
  activation: [
    {
      id: "first-pair",
      title: "First-Time Pairing",
      steps: [
        "Open this page on your computer browser",
        "Open the same URL on your Android phone (Chrome recommended)",
        "Note the 7-character code shown on each screen (e.g., TT-ABCD)",
        "On your computer, click the code to copy it",
        "On your phone, paste the code into the pairing input field",
        "Alternatively, copy the phone's code and paste it into the computer's input",
        "The status LED should turn green (LINKED)",
        "Test the connection by sending a chat message or transferring a small file",
      ],
      notes: [
        "Pairing is symmetric — either device can initiate",
        "Both devices must be online and the page must be open",
        "The connection uses WebRTC peer-to-peer — no data passes through a server",
      ],
    },
    {
      id: "lockdown-setup",
      title: "Setting Up Anti-Theft Lockdown",
      steps: [
        "Navigate to the Lockdown workspace",
        "Review the four lockdown features: Block Accounts, Block Settings, Disable Apps, Full Lockdown",
        "Note: These features require the TETHER Android companion app with Device Admin privileges",
        "Commands are queued and will execute when the native app is installed",
        "In a theft scenario, activate lockdown immediately from the Recovery workflow",
        "Use 'Full Lockdown' to brick the device completely",
        "Only you can unlock the device with owner authentication",
      ],
      warning: "Lockdown features require the native Android app. Without it, commands are queued but not enforced.",
      notes: [
        "Device Admin privileges prevent the thief from removing the app",
        "Device Owner enrollment prevents factory reset",
        "Lockdown persists across reboots when properly configured",
        "Samsung Knox provides additional protection on Samsung devices",
      ],
    },
    {
      id: "re-pair",
      title: "Re-Pairing After Disconnect",
      steps: [
        "If the connection drops, the status will show SIGNAL LOST",
        "Refresh the page on both devices",
        "New codes will be generated",
        "Repeat the pairing process with the new codes",
        "Your device identity and security events are preserved",
      ],
      notes: [
        "Codes change each time the page loads for security",
        "Encrypted data (IMEI, serial) persists across sessions",
      ],
    },
    {
      id: "configure-identity",
      title: "Configure Device Identity",
      steps: [
        "Navigate to the Settings workspace",
        "Enter a descriptive device name (e.g., 'My Galaxy A16')",
        "Find your IMEI: Dial *#06# on your phone or check Settings > About phone > Status",
        "Enter the IMEI (it will be encrypted locally)",
        "Find your serial number in Settings > About phone",
        "Enter the serial number (also encrypted)",
        "Set a recovery message (shown on lock screen if page is open)",
        "Set a recovery contact email or phone number",
        "Click 'Save Identity'",
      ],
      notes: [
        "All sensitive data is encrypted with AES-256-GCM",
        "The encryption key is derived from a fixed salt — for maximum security, consider this a deterrent, not military-grade protection",
        "IMEI and serial are critical for police reports and carrier blocking",
      ],
    },
  ],
  stealth: [
    {
      id: "hide-tab",
      title: "Hide Browser Tab",
      steps: [
        "On Android Chrome, tap the tab switcher (square icon)",
        "Find the TETHER tab",
        "Tap the three-dot menu on the tab preview",
        "Select 'Close tab' — but note this will disconnect",
        "Alternative: Use a tab management app to hide specific tabs",
        "Or: Pin the tab so it's less obvious in the tab list",
      ],
      warning: "Closing the tab will disconnect the bridge. The page must remain open for monitoring.",
      notes: [
        "Consider using a generic tab title by editing the page title in browser dev tools",
        "Chrome's 'Recent tabs' feature may reveal the URL — clear browsing history regularly",
      ],
    },
    {
      id: "disguise-url",
      title: "Disguise the URL",
      steps: [
        "Deploy TETHER to a custom domain with a generic name (e.g., 'notes.example.com')",
        "Use a URL shortener to create an innocuous link",
        "Bookmark the page with a generic name like 'Notes' or 'Calculator'",
        "On Android, add to home screen with a custom icon and name",
      ],
      notes: [
        "The app itself has no identifying branding in the UI — it's a generic security console",
        "Consider self-hosting on a VPS with a neutral domain",
        "Use HTTPS with a valid certificate to avoid browser warnings",
      ],
    },
    {
      id: "clear-evidence",
      title: "Clear Local Evidence",
      steps: [
        "Go to Settings workspace",
        "Scroll to 'Danger Zone'",
        "Click 'Clear All Data' to remove all local storage",
        "This deletes: device identity, security events, commands, settings",
        "Confirm the action in the dialog",
        "The page will reload with a clean state",
      ],
      warning: "This action is irreversible. All encrypted data, event logs, and configuration will be permanently deleted.",
      notes: [
        "Browser history may still contain the URL — clear it manually",
        "Download history may show exported JSON files — delete them",
        "Consider using incognito/private mode for sensitive sessions",
      ],
    },
    {
      id: "incognito-mode",
      title: "Use Incognito Mode",
      steps: [
        "Open Chrome on Android",
        "Tap the three-dot menu",
        "Select 'New incognito tab'",
        "Navigate to the TETHER URL",
        "When done, close all incognito tabs",
        "No history, cookies, or local storage will persist",
      ],
      warning: "Incognito mode clears all data when closed — you'll need to re-pair and re-configure each session.",
      notes: [
        "Best for one-time use or testing",
        "Not suitable for ongoing monitoring (data doesn't persist)",
        "Combine with a custom domain for maximum stealth",
      ],
    },
    {
      id: "browser-choice",
      title: "Choose a Discreet Browser",
      steps: [
        "Avoid using your default browser if it's synced across devices",
        "Install a secondary browser (Firefox, Brave, or a privacy-focused option)",
        "Use this browser exclusively for TETHER",
        "Disable sync, history, and autofill for this browser",
        "Clear data after each session",
      ],
      notes: [
        "Brave has built-in tracking protection",
        "Firefox supports container tabs for isolation",
        "Consider using a browser that supports custom user agents",
      ],
    },
  ],
  troubleshooting: [
    {
      id: "connection-failed",
      title: "Connection Failed",
      steps: [
        "Check that both devices are online",
        "Verify the codes match exactly (case-insensitive)",
        "Ensure no typos in the code (7 characters: TT-XXXX)",
        "Try refreshing both pages and re-pairing",
        "Check browser console for errors (F12 > Console)",
        "Ensure WebRTC is not blocked by firewall or network policy",
      ],
      notes: [
        "PeerJS uses a free public signaling server — it may be rate-limited",
        "Corporate networks may block WebRTC — try a different network",
        "Some mobile carriers block P2P connections — try WiFi",
      ],
    },
    {
      id: "location-unavailable",
      title: "Location Not Available",
      steps: [
        "Check browser permissions: Settings > Site settings > Location",
        "Ensure location services are enabled on the phone",
        "Grant permission when prompted",
        "The page must be in the foreground for location updates",
        "High-accuracy mode uses GPS — may take 10-30 seconds",
      ],
      notes: [
        "Location only works while the page is open and visible",
        "Background location requires a native Android app",
        "Accuracy varies: GPS (5-20m), WiFi (20-100m), Cell tower (100-1000m)",
      ],
    },
    {
      id: "battery-unavailable",
      title: "Battery Status Unavailable",
      steps: [
        "Battery API is only supported in Chromium browsers (Chrome, Edge, Brave)",
        "Firefox and Safari do not support the Battery API",
        "Try Chrome on Android for battery monitoring",
        "Some devices may block battery access for privacy",
      ],
      notes: [
        "Battery status is a nice-to-have, not critical for recovery",
        "The native Android app (when available) will provide battery data",
      ],
    },
    {
      id: "audio-alert-fails",
      title: "Audio Alert Not Playing",
      steps: [
        "Ensure the page is in the foreground on the target device",
        "Check that media volume is not muted",
        "Browsers require user interaction before playing audio",
        "Click anywhere on the page to enable audio",
        "Some Android devices restrict background audio",
      ],
      notes: [
        "Audio alerts only work while the page is open and visible",
        "Persistent alarms require a native Android app",
        "Consider using the vibration API as a fallback (works on most devices)",
      ],
    },
    {
      id: "data-not-saving",
      title: "Data Not Persisting",
      steps: [
        "Check if you're in incognito/private mode (data doesn't persist)",
        "Ensure browser storage is not disabled",
        "Clear browser cache and reload",
        "Check browser settings: ensure cookies and site data are allowed",
        "Try a different browser",
      ],
      notes: [
        "Incognito mode clears all data when closed",
        "Some privacy extensions block localStorage",
        "Corporate device policies may restrict storage",
      ],
    },
    {
      id: "slow-performance",
      title: "Slow Performance",
      steps: [
        "Close other browser tabs to free memory",
        "Clear browser cache",
        "Disable browser extensions (especially ad blockers)",
        "Check device storage — low storage slows browsers",
        "Restart the browser",
        "Update to the latest browser version",
      ],
      notes: [
        "The packet-lane background animation uses canvas — disable on low-end devices",
        "Large event logs (>1000 events) may slow the Investigate workspace",
        "Export and clear old events periodically",
      ],
    },
    {
      id: "emergency-recovery",
      title: "Emergency: Phone Stolen",
      steps: [
        "Stay calm and act quickly",
        "Go to Recovery workspace",
        "Click 'Start Recovery Incident'",
        "Follow the 12-step checklist in order",
        "Go to Lockdown workspace and activate lockdown features",
        "Use 'Full Lockdown' to brick the device if needed",
        "Use Google Find Hub to locate, lock, or erase the device",
        "Contact your carrier to suspend the SIM",
        "File a police report with IMEI and serial number",
        "Change passwords for Google, email, banking, and social accounts",
        "Enable 2FA on all critical accounts if not already done",
        "Monitor for suspicious activity",
      ],
      warning: "Do not attempt to retrieve the device yourself. Let law enforcement handle it.",
      notes: [
        "Time is critical — the longer you wait, the harder recovery becomes",
        "Lockdown features make the device useless to the thief",
        "Google Find Hub can remotely lock or erase the device",
        "Your carrier can block the IMEI, making the phone unusable on networks",
        "Police need IMEI and serial number — have them ready",
      ],
    },
    {
      id: "lockdown-not-working",
      title: "Lockdown Features Not Working",
      steps: [
        "Verify the TETHER Android companion app is installed on the device",
        "Check that Device Admin privileges are granted to the app",
        "Ensure the device is paired and connected to TETHER",
        "Check the Lockdown workspace for command status",
        "If commands show 'pending', the native app may not be running",
        "Restart the TETHER app on the Android device",
        "Re-pair the devices if connection was lost",
      ],
      warning: "Without the native app, lockdown commands are queued but not enforced.",
      notes: [
        "Device Admin must be granted in Settings > Security > Device Admin Apps",
        "Device Owner enrollment requires ADB or initial device setup",
        "Some features require Android 10+ for full functionality",
        "Samsung devices may need Knox enrollment for maximum protection",
      ],
    },
  ],
};

export default function HelpCenter({ onClose }: { onClose: () => void }) {
  const [category, setCategory] = useState<GuideCategory>("activation");
  const [selectedGuide, setSelectedGuide] = useState<Guide | null>(null);

  const guides = GUIDES[category];

  return (
    <div className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-ink-950/90 p-4 backdrop-blur-sm sm:p-8" onClick={onClose}>
      <div
        className="relative w-full max-w-4xl animate-fadeup border-2 border-ice bg-ink-900 shadow-[0_0_40px_rgba(77,212,255,0.15)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-ink-900/95 px-4 py-3 backdrop-blur-sm sm:px-6">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center bg-ice text-ink-950">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01" />
              </svg>
            </span>
            <div>
              <p className="mono-label text-ice">Help Center</p>
              <p className="font-display text-sm font-bold">Guides & Troubleshooting</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center border border-line text-slate transition-colors hover:border-ember hover:text-ember"
            aria-label="Close help center"
          >
            <IconX size={16} />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 sm:p-6">
          {!selectedGuide ? (
            <>
              <TabBar
                tabs={[
                  { id: "activation", label: "Activation" },
                  { id: "stealth", label: "Stealth Mode" },
                  { id: "troubleshooting", label: "Troubleshooting" },
                ]}
                active={category}
                onChange={(c) => setCategory(c as GuideCategory)}
              />

              <div className="space-y-3">
                {guides.map((guide) => (
                  <button
                    key={guide.id}
                    onClick={() => setSelectedGuide(guide)}
                    className="group w-full border border-line bg-ink-850/80 p-4 text-left transition-all hover:border-ice/50 hover:bg-ink-800"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-base font-bold text-fog group-hover:text-ice">
                        {guide.title}
                      </h3>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="text-slate transition-colors group-hover:text-ice"
                      >
                        <path d="M5 12h14M12 5l7 7-7 7" />
                      </svg>
                    </div>
                    <p className="mt-1 text-xs text-slate">
                      {guide.steps.length} steps {guide.warning && "· includes warning"}
                    </p>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <>
              <button
                onClick={() => setSelectedGuide(null)}
                className="mb-4 flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-slate hover:text-ice"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
                Back to guides
              </button>

              <h2 className="mb-4 font-display text-2xl font-bold">{selectedGuide.title}</h2>

              {selectedGuide.warning && (
                <div className="mb-4 border-l-4 border-ember bg-ember/10 p-3">
                  <p className="text-sm font-bold text-ember">⚠ Warning</p>
                  <p className="mt-1 text-xs text-slate">{selectedGuide.warning}</p>
                </div>
              )}

              <div className="mb-6">
                <p className="mono-label mb-3 text-ice">Steps</p>
                <ol className="space-y-2">
                  {selectedGuide.steps.map((step, i) => (
                    <li key={i} className="flex gap-3 border border-line bg-ink-850/50 p-3">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center border border-ice bg-ice/10 font-mono text-xs font-bold text-ice">
                        {i + 1}
                      </span>
                      <p className="text-sm text-fog">{step}</p>
                    </li>
                  ))}
                </ol>
              </div>

              {selectedGuide.notes && selectedGuide.notes.length > 0 && (
                <div>
                  <p className="mono-label mb-3 text-ice">Notes</p>
                  <ul className="space-y-2">
                    {selectedGuide.notes.map((note, i) => (
                      <li key={i} className="flex gap-2 text-xs text-slate">
                        <span className="text-ice">ℹ</span>
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
