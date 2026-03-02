# Angel Rakshak

A women's safety app that turns a shake or a tap into a recorded, location-tagged, blockchain-anchored SOS alert.

## Overview

Angel Rakshak is a React + Capacitor safety application built for WCE Hackathon 2026. It lets a user trigger an emergency alert either by tapping an in-app SOS button or by shaking the phone (handled natively on Android even when the app is backgrounded). Once triggered, the app records short video clips, shares live location, and pushes alerts to a Telegram chat, while a Node.js backend pins each video to IPFS and anchors a tamper-evident proof of it on the Polygon Amoy blockchain.

The project ships as a Vite web app, an Android app (via Capacitor, with a companion Wear OS module), and an Express backend that handles IPFS storage and gasless on-chain evidence anchoring.

## Features

- **SOS trigger, two ways** — a dedicated SOS button in the UI, and a native Android foreground service (`ShakeService.java`) that listens to the accelerometer and wakes the app through a custom deep link (`angelrakshak://sos/trigger`) even if it isn't in the foreground.
- **Rolling evidence recording** — while SOS is active, the app records the camera/mic feed in successive 15-second clips (`HomeMain.jsx`), each one uploaded and forwarded independently so evidence keeps flowing even on a flaky connection.
- **Blockchain-anchored evidence** — every recorded clip is pinned to IPFS via Pinata, then anchored on the Polygon Amoy testnet by calling a deployed `EvidenceRegistry` smart contract through a gasless ERC-4337 transaction (Pimlico bundler + paymaster), so the user never needs a wallet or gas.
- **Telegram alerting** — recorded clips, a text alert, and a live location pin are sent to a configured Telegram chat via the Telegram Bot API (`sendVideo`, `sendMessage`, `sendLocation`).
- **Live location sharing & journey tracking** — Google Maps-based route display with directions, elapsed-time tracking, and a dark custom map theme (`LocationSharing.jsx`).
- **Emergency contacts** — contacts are stored per user in Firestore and surfaced across the SOS, journey, and gesture flows.
- **AI safety chatbot** — an in-app assistant ("SafetyBot") answers safety questions using Groq's `llama-3.3-70b-versatile` model, with a rule-based fallback when no API key is configured; a second chat widget (`SahayyaChat.jsx`) supports optional OpenAI-powered responses.
- **Phone-based authentication** — Firebase Authentication with `RecaptchaVerifier` and `signInWithPhoneNumber` for OTP login.
- **Route-deviation alert screen** — a dedicated screen (`DeviationAlert.jsx`) for warning a user who has strayed from their expected path, with quick actions to confirm safety or escalate.
- **Recording history, helplines, and safety tips** — dedicated screens for reviewing past SOS recordings, national/local helpline numbers, and safety guidance.
- **Installable PWA** — configured via `vite-plugin-pwa` with a service worker that caches static assets and uses a network-first strategy for API calls.
- **Native Android build** — packaged through Capacitor with camera, geolocation, motion, push/local notification, and toast plugins, plus a scaffolded Wear OS companion module (`android/wearos`).

## Tech Stack

**Frontend**
| Technology | Role |
|---|---|
| React 18 + Vite | SPA UI and dev/build tooling |
| React Router DOM | Client-side routing (`src/router/AppRouter.jsx`) |
| Tailwind CSS | Styling, themed with a full Material Design 3 color-role token set |
| Framer Motion / animate.css | UI animation |
| @react-google-maps/api, Leaflet, Mapbox GL, OpenLayers | Mapping (Google Maps is used for the live journey screen; the others are installed dependencies) |
| Capacitor plugins | Camera, Geolocation, Motion, Local/Push Notifications, Device, Toast, App |
| vite-plugin-pwa | Service worker / installable PWA support |

**Backend**
| Technology | Role |
|---|---|
| Node.js + Express | REST API (`backend/server.js`) |
| Multer | Multipart video/photo upload handling |
| viem + permissionless | ERC-4337 smart-account client and Pimlico bundler/paymaster integration |

**Blockchain & Storage**
| Technology | Role |
|---|---|
| Polygon Amoy (testnet) | Chain hosting the deployed `EvidenceRegistry` contract |
| Pimlico | ERC-4337 bundler and paymaster (gas sponsorship) |
| Pinata (IPFS) | File pinning for recorded evidence |

**Database / Cloud**
| Technology | Role |
|---|---|
| Firebase Authentication | Phone OTP login |
| Firestore | User profiles and emergency contacts |
| Firebase Realtime Database | Alert records |
| Firebase Cloud Functions | A location-relay function (`location-function/`) |
| Render | Hosting target for the Express backend (`backend-angel-rakshak.onrender.com` referenced as a default URL) |

**AI/ML**
| Technology | Role |
|---|---|
| Groq (`llama-3.3-70b-versatile`) | Chat completions for the SafetyBot assistant |
| OpenAI (optional) | Alternate chat backend for `SahayyaChat.jsx`, disabled by default |

**Mobile**
| Technology | Role |
|---|---|
| Capacitor | Wraps the built web app as an Android application |
| Java (Android) | `MainActivity`, `ShakeService` (native shake-to-SOS foreground service) |
| Gradle | Android build system, including a separate Wear OS module |

**DevOps / Other**
| Technology | Role |
|---|---|
| ESLint 9 | Linting (flat config) |
| npm scripts | `cap:build`, `cap:android`, `cap:run:android`, `mobile:setup` orchestrate the Capacitor build/sync/open pipeline |

## Architecture

```
┌─────────────────────────┐        ┌──────────────────────────────┐
│  React + Vite SPA        │        │  Android (Capacitor wrapper) │
│  (src/, routed via       │───────▶│  + native ShakeService        │
│   AppRouter.jsx)          │        │  + Wear OS module              │
└─────────────┬─────────────┘        └──────────────────────────────┘
              │
              │ Firebase Auth / Firestore / Realtime DB
              ▼
┌─────────────────────────┐
│  Firebase project        │
└─────────────┬─────────────┘
              │ evidence upload (multipart)
              ▼
┌─────────────────────────────────────────────────────────┐
│  Express backend (backend/server.js)                     │
│  POST /api/evidence/upload-and-anchor                    │
│    1. Pin file to IPFS via Pinata                         │
│    2. Build ERC-4337 UserOperation (viem + permissionless) │
│    3. Submit through Pimlico bundler/paymaster (gasless)   │
│    4. Call storeEvidence() on EvidenceRegistry (Polygon    │
│       Amoy)                                                │
└─────────────┬─────────────────────────────────────────────┘
              │ txHash + IPFS gateway URL
              ▼
┌─────────────────────────┐
│  Telegram Bot API        │  → alerts (video, text, location) sent to a configured chat
└─────────────────────────┘
```

The frontend is written once and shipped three ways: as a browser PWA, as an Android APK via Capacitor, and (scaffolded) as a Wear OS companion app. The Express backend is a separate service whose only job is to take an uploaded file, put it on IPFS, and anchor a proof of it on-chain — it does not hold user data itself.

To keep the SOS flow from ever stalling, several layers fall back gracefully if a live service is unreachable: the frontend tries a cloud backend URL, then a local-network IP, then `localhost`, before generating a client-side placeholder proof; the backend itself falls back to a locally generated placeholder transaction hash if the real on-chain anchor doesn't confirm within 15 seconds; and GPS lookups fall back to a fixed coordinate pair if the device location API doesn't respond in time.

## Project Structure

```
.
├── src/                      # React SPA source
│   ├── components/           # Screens: HomeMain (SOS), LocationSharing, GestureSOS,
│   │                          #   AddContacts, Helpline, SafetyTip, HelpSection (chatbot),
│   │                          #   SahayyaChat, RecordingHistory, DeviationAlert, etc.
│   ├── router/AppRouter.jsx   # Route table
│   ├── firebase.js            # Firebase app/auth/Firestore/RTDB initialization
│   └── assets/                 # Images, alert/buzzer sounds, sample recordings
├── backend/                   # Express API for IPFS + blockchain evidence anchoring
│   ├── server.js               # App entry point, mounts /api/evidence and /health
│   └── src/
│       ├── config/             # blockchain.js (viem/Pimlico clients), pinata.js (IPFS)
│       ├── services/           # blockchainService.js (ERC-4337 smart-account calls)
│       └── routes/evidence.js  # upload-and-anchor and count endpoints
├── location-function/          # Firebase Cloud Function forwarding location to a webhook
├── android/                    # Capacitor-generated Android project
│   ├── app/                    # Main Android app module (MainActivity, ShakeService)
│   └── wearos/                 # Wear OS companion module (scaffolded)
├── public/                     # Static assets served by Vite (alert sounds, app icon)
├── capacitor.config.json        # Capacitor app id, plugin permissions
├── firebase.json / .firebaserc   # Firebase Hosting + Functions configuration
├── vite.config.js                # Vite + PWA plugin configuration
├── tailwind.config.js             # Material Design 3-style color tokens
└── *.apk                          # Pre-built Android debug/release binaries
```

## Getting Started

### Prerequisites

- Node.js 22 (declared in `package.json` engines) and npm
- For the backend: a Pinata account (IPFS), an Alchemy RPC endpoint for Polygon Amoy, and a Pimlico API key
- For the Android build: Android Studio, an Android SDK (compileSdk 34, targetSdk up to 35), and a JDK 17 install (see `BUILD_APK_GUIDE.md`)

### Environment variables

The frontend (Vite) reads the following at build time — typically placed in a `.env` file at the project root:

| Variable | Used for |
|---|---|
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID` | Firebase app configuration (`src/firebase.js`) |
| `VITE_BACKEND_URL` | Base URL of the Express backend (falls back to a Render URL / localhost) |
| `VITE_GOOGLE_MAPS_API_KEY` | Google Maps JS API key for `LocationSharing.jsx` |
| `VITE_TELEGRAM_BOT_TOKEN` | Telegram Bot API token used to send SOS video/text/location alerts |
| `VITE_PINATA_GATEWAY` | IPFS gateway host used to build fallback evidence URLs |
| `VITE_TWILIO_ACCOUNT_SID`, `VITE_TWILIO_AUTH_TOKEN`, `VITE_TWILIO_FROM_NUMBER` | Twilio credentials referenced in `HomeMain.jsx` |
| `VITE_GROQ_API_KEY` | Groq API key for the SafetyBot chatbot (`HelpSection.jsx`) |

The backend (`backend/`) reads these from a `.env` file (loaded via `dotenv` from the project root):

| Variable | Used for |
|---|---|
| `PORT` | Port the Express server listens on (defaults to `3002`) |
| `PRIVATE_KEY` | Server-held signer key wrapped into an ERC-4337 smart account |
| `CONTRACT_ADDRESS` | Deployed `EvidenceRegistry` contract address on Polygon Amoy |
| `ALCHEMY_RPC_URL` | RPC endpoint for Polygon Amoy |
| `PIMLICO_API_KEY` | Pimlico bundler/paymaster API key |
| `PINATA_JWT`, `PINATA_GATEWAY` | Pinata IPFS credentials and gateway host |

### Run locally

Frontend:

```bash
npm install
npm run dev
```

Backend (in a separate terminal):

```bash
cd backend
npm install
node server.js
# or, from the repo root: ./start-backend.sh
```

### Build

```bash
npm run build          # production web build into dist/
npm run cap:build       # web build + capacitor copy/sync
npm run cap:android     # web build, sync, and open the Android project in Android Studio
npm run cap:run:android # web build, sync, and run on a connected Android device
```

## Usage

1. Sign up / log in with a phone number (Firebase phone-auth OTP).
2. Add emergency contacts from the Contacts screen.
3. Trigger SOS from the Home screen button, or by shaking the phone on Android — this starts rolling 15-second video recording, uploads each clip for IPFS pinning and blockchain anchoring, and forwards video, text, and location alerts to Telegram.
4. Start a tracked journey from the Journey tab to share live location and route progress with contacts.
5. Use the bottom navigation's Alert action to sound an audible alert (`public/alert.mpeg`), or open SafetyBot / Sahayya for safety guidance.
6. Review past recordings from the History tab, or check national helpline numbers from the Helpline screen.

## API Documentation

The Express backend exposes:

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Basic health check, returns `{ status: "ok" }` |
| `POST` | `/api/evidence/upload-and-anchor` | Multipart upload (`file`, optional `lat`/`lng`/`type`); pins the file to IPFS via Pinata, then attempts a gasless on-chain anchor. Returns `{ success, cid, gatewayUrl, txHash }` — `txHash` is a locally generated placeholder if the real anchor doesn't confirm within 15 seconds. |
| `GET` | `/api/evidence/count` | Returns the total number of evidence records recorded on-chain, read directly from the `EvidenceRegistry` contract. |

See `BLOCKCHAIN_IPFS_INTEGRATION_GUIDE.md` for the full contract ABI and the ERC-4337/Pimlico wiring behind these endpoints.

## Design Decisions

- **Gasless evidence anchoring.** Instead of requiring users to hold a crypto wallet, the backend wraps a single server-held private key in an ERC-4337 `SimpleAccount` (`permissionless` + `viem`) and routes the transaction through Pimlico's bundler and paymaster, which sponsors gas on the Amoy testnet. The end user never signs or pays for a transaction.
- **IPFS before chain.** Evidence is always pinned to IPFS first; the blockchain anchor is treated as a secondary proof layer with its own timeout, so a slow or failed chain call never blocks the file from being preserved.
- **Layered offline-safe fallbacks.** The frontend's backend URL list (cloud → local network IP → localhost), the backend's 15-second anchor timeout with a locally generated hash, and a hardcoded GPS fallback coordinate all exist so the SOS flow completes even without a working network or GPS fix.
- **Shake detection lives outside the WebView.** `ShakeService.java` is a native Android foreground service using `SensorManager`/`SensorEventListener` directly, so shake-to-SOS keeps working even when the Capacitor WebView is backgrounded; it wakes the app via a custom `angelrakshak://sos/trigger` deep link.
- **Design-token-driven theming.** `tailwind.config.js` defines a full Material Design 3 color-role palette (`surface-container-low/high`, `on-primary`, `tertiary-container`, etc.) rather than ad hoc colors, keeping the dark UI consistent across two dozen screens.

## Future Improvements

- The blockchain anchor endpoint currently returns a randomly generated (non-real) transaction hash when the real on-chain call times out, with no flag in the response distinguishing it from a genuine `txHash` — the client should be able to tell these apart.
- `DeviationAlert.jsx` renders a static route-deviation countdown UI but isn't yet wired to real geofencing or live-tracking data from `LocationSharing.jsx`.
- The Telegram chat ID (`TELEGRAM_CHAT_ID`) is hardcoded in `HomeMain.jsx`, so all SOS alerts currently broadcast to a single shared chat rather than a per-user destination.
- Several pre-built APKs are committed directly at the repository root; moving these to GitHub Releases would keep the repository size down and make it clearer which build corresponds to which version.

## License

`package.json` declares an `ISC` license, but the repository does not include a `LICENSE` file.
