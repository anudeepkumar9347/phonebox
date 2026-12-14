# Phonebox Prototype-to-Native Mapping

## Implementation status

The supplied source is a React/Vite interaction prototype. It has not been
deployed as a native Ubuntu Touch application in this workspace. Native Qt/QML
validation, route discovery, and physical-device testing require the target
device environment and are not performed here.

## Screen mapping

| Prototype | QML target | State owner | Data dependencies | Constraints |
|---|---|---|---|---|
| App workspace and theme switcher | `AppShell.qml` | Single app state owner | Theme, workspace, polling mode | Preserve phone/desk navigation; no forced orientation |
| POCO M3 frame | Reusable responsive layout plus notch/safe-area handling | Shell geometry | `QtQuick.Window`, Lomiri safe areas | Do not assume CSS pixels; add notch and gesture insets |
| Phone Home | `pages/HomePage.qml` | App state | Health summary and last update | Loading, offline, stale and empty states |
| Lock / Phone / Messages | Later platform screens or native Lomiri integrations | OS integration | Only supported platform APIs | Do not fake real telephony or SMS |
| NAS Overview | `pages/NasOverviewPage.qml` | NAS snapshot model | `/api/health`, `/api/system/status`, `/api/network`, `/api/alerts` | Demo values must remain visibly labeled |
| Storage | `pages/StoragePage.qml` | Storage model | `/api/storage` | Render mount/SMART fields only when returned |
| Services | `pages/ServicesPage.qml` | Service model | `/api/services` | Read-only in phase one |
| Settings | `pages/SettingsPage.qml` | Persisted preferences | LAN/Tailscale endpoints | Do not embed credentials |
| Desk Dashboard | `pages/DeskDashboardPage.qml` | App state/NAS snapshot | System, storage, network, alerts | Manual landscape activation; bounded redraw |
| Ambient Desk | `pages/AmbientPage.qml` | Minimal app state | Health summary and clock | Optional later milestone |
| Control Centre | `components/ControlCentre.qml` | Theme, refresh, connection state | Supported platform APIs | Brightness/volume only when APIs are verified |

## Proposed native modules

- `services/ApiClient.qml`: base URL, timeout, JSON validation, normalized errors
- `services/ConnectionManager.qml`: LAN preference and controlled Tailscale fallback
- `services/PollingController.qml`: overlap prevention, visibility pause and backoff
- `models/NasStatus.qml`, `StorageModel.qml`, `ServiceModel.qml`: typed/validated contracts
- `styles/Theme.qml`: the brief's dark/light token values

## Prototype safety limitations

All data currently shown in the prototype is mock or simulated. Candidate API
routes are only proposals and must be verified against the existing OrbitNAS
backend before binding them to the UI. Service restart, media playback, route
switching, phone and message functions are prototype interactions unless backed
by a real platform or server API.
