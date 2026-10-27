# TETHER - Complete Application Specification

## What This Is

TETHER is a device defense and recovery console that runs in a web browser. It connects to an Android phone via WebRTC peer-to-peer connection and provides anti-theft protection, security monitoring, and recovery tools. The app uses a police blue theme with ice-blue accents and orange warning colors.

## Core Concept

The app serves two purposes:
1. **Anti-theft protection** - When a phone is stolen, the owner can lock down the device, block account changes, disable settings, and make it useless to the thief
2. **Security monitoring** - Track device status, log security events, manage recovery workflows, and generate incident reports

The app is honest about its limitations: most enforcement features require a native Android companion app with Device Admin privileges. The browser page serves as the control dashboard.

## Design System

### Color Palette
- **Primary background**: Deep navy `#0a1420`
- **Secondary backgrounds**: Layered navy tones `#0e1a2a`, `#132236`, `#1a2f4a`
- **Primary accent**: Ice blue `#4dd4ff` (for active states, confirmations, links)
- **Secondary accent**: Slate gray `#7a95b3` (for secondary text, muted elements)
- **Warning**: Orange signal `#ff7a45` (preserved from original TETHER brand)
- **Error**: Red `#f0655a`
- **Success**: Ice blue (same as primary accent)
- **Warning**: Amber `#f2c14e`

### Visual Effects
- Layered radial gradients at varying opacities (0.04-0.12) for depth
- Glowing corner ticks on cards (ice blue, turn orange on hover)
- Double-border panels for key sections
- Shimmer animations for loading states
- Blue glow effects on interactive elements
- Animated packet-lane background canvas (ice blue, orange, amber particles)

### Typography
- **Display**: Bricolage Grotesque (headings, large text)
- **Body**: Instrument Sans (paragraphs, UI text)
- **Mono**: Space Mono (code, technical labels, timestamps)

### Component Styles
- **Cards**: Corner ticks, ice-blue section headers, subtle inner glow
- **Buttons**: Hard shadow (4px offset), translate on hover, blue glow on hover
- **Status pills**: Colored dots with uppercase mono labels
- **Inputs**: Dark background, ice-blue focus border
- **Tables**: Sticky headers, hover rows, mono text

## Application Structure

### 8 Workspaces

1. **Overview** - Security operations dashboard
   - Security posture score (0-100%) based on 6 factors
   - Real-time metrics: Connection status, Battery, Network, Location
   - Device identity card (encrypted IMEI/serial display)
   - Pending commands queue
   - Recent security events timeline

2. **Guard** - Security readiness checklist
   - 17-item manual verification checklist
   - Categories: Lock screen, Backup, Account, Permissions, System
   - Progress tracking with percentage
   - External links to Google Find Hub, account security, etc.
   - Warning that browser cannot auto-detect Android settings

3. **Recovery** - Stolen device response workflow
   - 12-step guided checklist
   - Incident timeline
   - Quick actions: Send audible alert, Send recovery message
   - Integration with Google Find Hub (external links)
   - Confirmation dialogs for destructive actions

4. **Lockdown** - Anti-theft device lockdown
   - 4 lockdown features:
     - Block Account Changes (prevents thief from adding Google account)
     - Block Settings Access (disables WiFi, Bluetooth, etc.)
     - Disable All Apps (blocks all apps except Phone/Dialer)
     - Full Device Lockdown (bricks device completely)
   - One-click activation for each feature
   - "Full Lockdown Now" quick action
   - Command history with delivery status
   - Native app requirements documentation

5. **Device** - Device information and capabilities
   - Live telemetry: Battery, Network, Visibility, Location
   - This device vs Remote device cards
   - Capability matrix (22 capabilities)
   - Each capability shows: browser supported, native required, notes
   - Clear indicators of what requires native app

6. **Investigate** - Security event ledger
   - Filterable event list (all, critical, warning, info)
   - Search functionality
   - Timeline view option
   - JSON export
   - Clear all with confirmation
   - Warning about limited browser visibility

7. **Evidence** - Encrypted evidence vault
   - Incident report generator
   - Evidence inventory (events, commands, critical events count)
   - Report preview (JSON)
   - Capability matrix for evidence collection
   - Privacy-first design explanation

8. **Settings** - Configuration
   - Device identity (name, IMEI, serial - encrypted)
   - Recovery settings (message, contact)
   - Data management (clear identity, clear all data)
   - About section (version, protocol, encryption, storage)

## Onboarding Flow

7-step guided walkthrough (shows on first visit only):

1. **Welcome** - Introduces TETHER purpose
2. **How It Works** - Visual diagram of browser↔Android connection
3. **Pair Your Device** - Shows code-swapping process
4. **Configure Identity** - Explains IMEI/serial setup
5. **Security Checklist** - Introduces Guard workspace
6. **Lockdown** - Introduces anti-theft features
7. **You're Ready** - Confirms protection is active

Tracked via localStorage key `tether:onboarding-complete`. Can be skipped with X button.

## Help Center

Accessible via topbar button. Three categories:

### Activation (4 guides)
- First-Time Pairing
- Re-Pairing After Disconnect
- Configure Device Identity
- Setting Up Anti-Theft Lockdown

### Stealth Mode (5 guides)
- Hide Browser Tab
- Disguise the URL
- Clear Local Evidence
- Use Incognito Mode
- Choose a Discreet Browser

### Troubleshooting (8 guides)
- Connection Failed
- Location Not Available
- Battery Status Unavailable
- Audio Alert Not Playing
- Data Not Persisting
- Slow Performance
- Emergency: Phone Stolen
- Lockdown Features Not Working

Each guide includes: steps, warnings (if applicable), notes.

## UX Features

### Command Palette (⌘K / Ctrl+K)
- Searchable command interface
- 11 built-in commands (navigate workspaces, export data, clear data, open help)
- Keyboard navigation (↑↓ Enter Esc)
- Fuzzy search
- Visual feedback with highlighted selections

### Quick Actions Button (⚡)
- Floating button in bottom-right corner
- 4 color-coded actions:
  - 🔒 Activate Lockdown (red)
  - 🚨 Start Recovery (orange)
  - 💾 Export Data (blue)
  - 🔍 View Events (purple)
- Smooth expand/collapse animation
- Backdrop blur when open

### Notification System
- 4 types: Success (ice), Error (red), Warning (orange), Info (blue)
- Auto-dismiss after 5 seconds
- Manual close button
- Stack multiple notifications
- Global API: `notify({ type, title, message, duration })`

### Error Boundary
- Graceful error handling
- User-friendly error screen
- Refresh/reset options
- Logs errors to console

### Keyboard Shortcuts
- `⌘K` / `Ctrl+K` - Command palette
- `1-8` - Navigate to workspaces (when not in input)
- `Escape` - Close any modal/dialog
- Arrow keys - Navigate command palette

### Data Export
- Full JSON export of all data (events, commands, identity)
- Timestamped filenames
- Access via Quick Actions or Command Palette

## Technical Architecture

### Core Infrastructure

**Encryption** (`src/lib/core.ts`)
- AES-256-GCM encryption for local storage
- PBKDF2 key derivation (100,000 iterations)
- Encrypted storage for: device identity (IMEI, serial, recovery message)
- Functions: `encrypt()`, `decrypt()`, `storageGet()`, `storageSet()`

**Storage** (`src/lib/core.ts`)
- localStorage with `tether:` prefix
- Keys: events, commands, identity
- Max 1000 events, 100 commands
- Functions: `storageGet()`, `storageSet()`, `storageRemove()`, `storageClear()`

**Security Events** (`src/lib/core.ts`)
- Event structure: id, ts, type, severity, source, confidence, details, metadata
- Severity levels: info, warning, critical
- Sources: system, user, remote, app
- Confidence: confirmed, likely, possible, unknown
- Functions: `getEvents()`, `addEvent()`, `clearEvents()`, `exportEvents()`

**Command Queue** (`src/lib/core.ts`)
- Command structure: id, type, params, targetDeviceId, ownerId, nonce, createdAt, expiresAt, status, audit
- Status: pending, delivered, executed, rejected, expired, failed
- 5-minute TTL
- Functions: `getCommands()`, `createCommand()`, `updateCommandStatus()`, `expireOldCommands()`

**Capabilities** (`src/lib/core.ts`)
- 22 capabilities with browser/native indicators
- Levels: full, partial, requires-native, unavailable
- Functions: `getCapabilities()`, `getCapability()`

### Sensor Hooks

**Geolocation** (`src/hooks/useSensors.ts`)
- `useGeolocation()` - position, accuracy, permission, watching
- Functions: `requestOnce()`, `startWatching()`, `stopWatching()`

**Battery** (`src/hooks/useSensors.ts`)
- `useBattery()` - level, charging, chargingTime, dischargingTime
- Chromium browsers only

**Network** (`src/hooks/useSensors.ts`)
- `useNetwork()` - online, type, downlink, rtt

**Visibility** (`src/hooks/useSensors.ts`)
- `useVisibility()` - visible, hidden, lastHidden, lastVisible

**Audio Alerts** (`src/hooks/useSensors.ts`)
- `playAlertSound(type)` - ping, alarm, siren
- Web Audio API
- Only works while page is open

### WebRTC Bridge

**useBridge Hook** (`src/hooks/useBridge.ts`)
- PeerJS for WebRTC signaling
- 7-character pairing codes (TT-XXXX format)
- Symmetric handshake (either device can dial)
- Connection states: boot, ready, connecting, linked, error
- Device info exchange: name, platform, browser, screen, battery
- Message types: hello, batt, chat, typing, clip, buzz, draw, file-meta, file-chunk, file-done
- File transfer: 64KB chunks, progress tracking
- Functions: connect, disconnect, sendChat, sendClip, sendBuzz, sendDraw, sendFile

### Component Library

**UI Components** (`src/components/ui.tsx`)
- StatusPill - colored status indicators
- ConfirmDialog - modal confirmations
- Card - section containers with corner ticks
- Metric - large value displays
- Timeline - chronological event lists
- CheckboxRow - checklist items
- EmptyState - placeholder for empty content
- SectionHeader - workspace headers
- TabBar - tab navigation
- ExternalLink - links with icons
- CopyButton - clipboard copy

**Workspaces** (`src/components/workspaces/*.tsx`)
- Overview.tsx - dashboard
- Guard.tsx - security checklist
- Recovery.tsx - stolen device workflow
- Lockdown.tsx - anti-theft controls
- Device.tsx - device info
- Investigate.tsx - event ledger
- Evidence.tsx - encrypted vault
- Settings.tsx - configuration

**UX Components**
- CommandPalette.tsx - ⌘K command interface
- QuickActions.tsx - floating action button
- NotificationProvider.tsx - toast notifications
- ErrorBoundary.tsx - error handling
- Tooltip.tsx - hover tooltips
- LoadingSkeleton.tsx - loading placeholders
- Onboarding.tsx - first-time guide
- HelpCenter.tsx - documentation
- ReviewBrief.tsx - review prompt modal

**Visual Components**
- Background.tsx - animated packet-lane canvas
- Toasts.tsx - legacy toast system
- icons.tsx - custom SVG icon set

## Data Flow

### Pairing Flow
```
1. Browser generates 7-char code (TT-XXXX)
2. User opens page on Android phone
3. Phone generates different 7-char code
4. User copies one code, pastes into other screen
5. WebRTC handshake via PeerJS signaling server
6. Connection established, device info exchanged
7. Status changes to "linked"
```

### Lockdown Flow
```
1. User navigates to Lockdown workspace
2. User clicks "Activate" on a feature
3. Command created with unique ID, timestamp, 5-min TTL
4. Command sent via WebRTC to native app
5. Native app receives command
6. Native app uses Device Admin APIs to enforce
7. Status updates: pending → delivered → executed
8. Audit log updated
9. Security event logged
```

### Recovery Flow
```
1. User clicks "Start Recovery Incident"
2. Incident timestamp recorded
3. 12-step checklist displayed
4. User completes steps in order
5. Each step logged as security event
6. Timeline updates in real-time
7. Optional: activate lockdown features
8. Optional: send audible alert
9. Optional: send recovery message
10. Export incident report when done
```

## Security Model

### What's Encrypted
- Device identity (IMEI, serial, recovery message) - AES-256-GCM
- All data stored locally in browser localStorage
- No data sent to servers (except PeerJS signaling metadata)

### What's Not Encrypted
- Security events (stored in plain text in localStorage)
- Commands (stored in plain text in localStorage)
- Chat messages (encrypted in transit via WebRTC DTLS)

### Threat Model
**Defended against:**
- Passive eavesdropping (WebRTC encryption)
- Server-side data breaches (no server)
- Unauthorized remote access (requires pairing)

**Not defended against:**
- Compromised browser (XSS, malware)
- Stolen browser session (no authentication)
- PeerJS broker compromise (metadata exposure)
- Physical device access (no lock screen integration)

### Limitations
- localStorage vulnerable to XSS
- No multi-user authentication
- No command replay protection
- No rate limiting
- No device revocation

## Native Android App Requirements

### Required for Enforcement
- Device Admin privileges (lock settings, block accounts, prevent uninstall)
- Device Owner enrollment (prevent factory reset, enforce across reboots)
- Accessibility Services (intercept app launches, block apps)
- Background service (persistent monitoring)

### Capabilities
- Lock account changes
- Block settings access
- Disable apps
- Full device lockdown
- Prevent factory reset
- Detect SIM changes
- Monitor USB debugging
- Track location in background
- Play persistent audio alerts
- Display lock screen messages

### Optional
- Samsung Knox (enhanced security on Samsung devices)
- Enterprise enrollment (maximum protection)

## File Structure

```
src/
├── App.tsx                          # Main app composition
├── main.tsx                         # Entry point
├── index.css                        # Tailwind v4 theme + animations
├── hooks/
│   ├── useBridge.ts                 # WebRTC bridge (350 LOC)
│   ├── useSensors.ts                # Geolocation, battery, network, visibility, audio
│   └── useReveal.tsx                # Scroll reveal animation
├── lib/
│   ├── core.ts                      # Encryption, storage, events, commands, capabilities
│   └── toast.ts                     # Legacy toast system
├── components/
│   ├── ui.tsx                       # Shared UI components
│   ├── icons.tsx                    # SVG icon set
│   ├── Background.tsx               # Animated canvas
│   ├── Toasts.tsx                   # Toast notifications
│   ├── Onboarding.tsx               # First-time guide
│   ├── HelpCenter.tsx               # Documentation
│   ├── ReviewBrief.tsx              # Review prompt modal
│   ├── CommandPalette.tsx           # ⌘K command interface
│   ├── QuickActions.tsx             # Floating action button
│   ├── NotificationProvider.tsx     # Toast notifications
│   ├── ErrorBoundary.tsx            # Error handling
│   ├── Tooltip.tsx                  # Hover tooltips
│   ├── LoadingSkeleton.tsx          # Loading placeholders
│   └── workspaces/
│       ├── Overview.tsx             # Dashboard
│       ├── Guard.tsx                # Security checklist
│       ├── Recovery.tsx             # Stolen device workflow
│       ├── Lockdown.tsx             # Anti-theft controls
│       ├── Device.tsx               # Device info
│       ├── Investigate.tsx          # Event ledger
│       ├── Evidence.tsx             # Encrypted vault
│       └── Settings.tsx             # Configuration
```

## Build Output

```
dist/index.html                   1.40 kB │ gzip:  0.77 kB
dist/assets/index-*.css          42.44 kB │ gzip:  8.30 kB
dist/assets/index-*.js          360.35 kB │ gzip: 105.50 kB
```

## Dependencies

- React 18
- Vite 6
- Tailwind CSS v4
- TypeScript
- PeerJS (WebRTC signaling)
- Google Fonts: Bricolage Grotesque, Instrument Sans, Space Mono

## Deployment

Static site - deploy `dist/` folder to any hosting:
- Vercel
- Netlify
- GitHub Pages
- Cloudflare Pages
- Any static file server

## Usage

1. Open the deployed URL on computer
2. Open same URL on Android phone (Chrome recommended)
3. Swap 7-character codes between screens
4. Configure device identity in Settings
5. Complete security checklist in Guard
6. Test the bridge with chat, files, clipboard, sketch
7. If phone stolen: go to Recovery, then Lockdown

## Honest Limitations

**Browser can do:**
- Location tracking (while page open)
- Battery monitoring (Chromium only)
- Network status
- Audio alerts (while page open)
- Chat, file transfer, clipboard, sketch
- Security event logging
- Command queue management

**Browser cannot do (requires native app):**
- Lock account changes
- Block settings access
- Disable apps
- Prevent factory reset
- Background location tracking
- Persistent audio alerts
- Lock screen messages
- SIM change detection
- USB debugging detection
- App inventory

## Summary

TETHER is a professional security operations console that provides device defense and recovery tools. It uses a police blue theme with honest capability indicators, clear documentation of limitations, and a comprehensive feature set for anti-theft protection. The app is production-ready for browser-based features, with full device defense requiring a native Android companion app.
