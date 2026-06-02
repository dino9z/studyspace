# StudySpace — Multiplayer Focus Room

A calm, real-time study room where friends focus together: chat, personal Pomodoro timers, themed backgrounds, and optional screenshare with system audio. Built on a **100% free stack** (Firebase Spark, PeerJS).

## Features

- **Rooms** — 6-digit codes, 2–6 members, 4 visual themes, owner transfer on disconnect
- **Chat** — Real-time messages, emoji shortcodes, pagination, 200-message cap
- **Pomodoro** — Per-user local timer with `localStorage` persistence
- **Screenshare** — PeerJS WebRTC P2P with `getDisplayMedia` + tab audio
- **Focus mode** — Hide all panels for a clean center canvas

Music is intentionally **not** built in — everyone can use their own playlist (or silence) in another tab.

## Tech stack

| Layer | Tool |
|--------|------|
| Frontend | React 19 + Vite + Tailwind CSS |
| Real-time | Firebase Realtime Database |
| Auth | Firebase Anonymous Auth (free, no user login UI) |
| Screenshare | PeerJS + WebRTC |
| Hosting | Firebase Hosting or Vercel (free tier) |

## Project structure

```
studyspace/
├── database.rules.json    # RTDB security (members + owner writes)
├── firebase.json          # Hosting + rules wiring
├── .env.example           # Firebase web config template
├── src/
│   ├── App.tsx            # Landing vs room routing
│   ├── firebase.ts        # Firebase init
│   ├── components/        # Chat, Timer, Screenshare, Landing, RoomView
│   ├── context/           # Room, Theme providers
│   ├── services/roomService.ts  # Rooms, chat, onDisconnect
│   ├── hooks/             # Pomodoro, screenshare (PeerJS)
│   ├── themes/            # Theme config + background animations
│   └── utils/             # Emoji, chime, colors, room codes
└── README.md
```

## Setup

### 1. Clone and install

```bash
cd studyspace
npm install
```

### 2. Create a Firebase project (free Spark plan)

1. Go to [Firebase Console](https://console.firebase.google.com/) → **Add project** (disable Google Analytics if you want).
2. **Build → Realtime Database** → Create database (start in **test mode** for first deploy, then deploy rules below).
3. **Build → Authentication** → **Sign-in method** → Enable **Anonymous**.
4. **Project settings → Your apps** → Add **Web** app → copy config into `.env`:

```bash
cp .env.example .env
# Fill VITE_FIREBASE_* values from the console
```

### 3. Deploy security rules

```bash
npx -y firebase-tools@latest login
npx -y firebase-tools@latest use --add YOUR_PROJECT_ID
npx -y firebase-tools@latest deploy --only database
```

Rules require `auth != null` (anonymous sign-in happens automatically when joining a room).

### 4. Run locally

```bash
npm run dev
```

Open the URL shown (usually `http://localhost:5173`).

### 5. Deploy hosting (optional)

```bash
npm run build
npx -y firebase-tools@latest deploy --only hosting
```

Or connect the repo to [Vercel](https://vercel.com) and set the same `VITE_*` env vars.

## PeerJS screenshare

Default: free public server `0.peerjs.com` (fine for dev/small groups).

For production, self-host [peerjs-server](https://github.com/peers/peerjs-server) (e.g. Railway free tier) and set in `.env`:

```
VITE_PEER_HOST=your-peer.example.com
VITE_PEER_PORT=443
VITE_PEER_PATH=/
```

**Pattern:** Sharer calls each member’s peer id (`{roomId}-{uid}`) with the `MediaStream`. Viewers answer incoming calls. Only one active sharer per room (tracked in Firebase `share`).

## Environment variables

See `.env.example` for all `VITE_FIREBASE_*` keys and optional PeerJS overrides.

## Free tier notes

- **Firebase Spark:** ~1 GB storage, 10 GB/month transfer, 100 concurrent connections — sufficient for small study groups.
- **PeerJS public server:** Shared; use self-hosted for reliability.

## License

MIT — use freely for personal and educational projects.
