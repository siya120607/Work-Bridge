# WorkBridge — Voice-First Labour Marketplace for India

**Tagline:** *Speak. Connect. Work.*

WorkBridge connects daily-wage workers with employers—farmers, construction contractors, shop owners, and local businesses—using voice-first interactions in **English**, **Hindi (हिन्दी)**, and **Kannada (ಕನ್ನಡ)**. Workers find a day's work and employers hire an entire crew just by speaking, without filling long forms.

Built for the **Scaler × Wispr Flow Hackathon**.

---

## Core Capabilities

- **Multilingual Voice-First UX**: Browser Web Speech API (`en-IN`, `hi-IN`, `kn-IN`) with live editable transcripts, seamless compatibility with **Wispr Flow** voice keyboard dictation into any input box, and full manual typing fallbacks.
- **Text-to-Speech (TTS)**: Browser `SpeechSynthesis` reads aloud job listings, application statuses, notifications, instructions, and voice confirmations in English, Hindi, and Kannada.
- **Intelligent Extraction + Zero-Key Fallback**:
  - Uses server-side `@google/genai` (`gemini-4-hydrogen`) when `GEMINI_API_KEY` is configured.
  - Automatically falls back to a multilingual rule-based parser for English, Hindi, and Kannada so the entire marketplace runs out-of-the-box with zero paid API keys.
- **Role-Based Dashboards**:
  - **Worker Dashboard**: Speak to find work by city/category/date, browse live vacancies, apply with one tap, track application statuses (`Pending`, `Accepted`, `Rejected`), and view persistent notifications.
  - **Employer Dashboard**: Speak naturally to create a job posting, review and edit extracted fields in a mandatory confirmation card before publishing, manage active postings, and accept/reject applicants with atomic overbooking protection.
- **Security & Persistence**:
  - Persistent SQLite database (`better-sqlite3`) with foreign keys and transactional slot locking.
  - `scrypt` salted password hashing, `HttpOnly` session cookies, role-based access control, ownership checks, and duplicate-application prevention.
  - Clearly labelled **Demo OTP Verification** flow with 5-minute expiry, 3-attempt limit, and a clean `SmsProvider` abstraction for plugging in Twilio or MSG91 in production.

---

## Technology Stack

- **Frontend**: React 19, TypeScript, Tailwind CSS v4, Lucide Icons, Motion
- **Voice & Accessibility**: Web Speech API (`SpeechRecognition`), `SpeechSynthesis` API, Wispr Flow keyboard dictation compatibility
- **Backend**: Node.js 22, Express, TypeScript (`tsx` in dev, native Node ESM in production)
- **Database**: SQLite (`better-sqlite3` with WAL mode & transactional integrity)
- **AI Extraction (Optional)**: `@google/genai` (`gemini-4-hydrogen`) + built-in multilingual rule-based parser
- **Containerization**: Docker & Docker Compose

---

## Project Structure

```
.
├── server.ts                       # Express server + Vite dev middleware / static prod serving
├── server/
│   ├── db.ts                       # SQLite schema, connection & migrations
│   ├── middleware/
│   │   └── auth.ts                 # Session verification, CSRF origin/header guard & RBAC
│   ├── routes/
│   │   ├── authRoutes.ts           # Register, Demo OTP verify/resend, Login, Logout, Profile
│   │   ├── jobRoutes.ts            # Voice-assisted job search, create, list & employer stats
│   │   ├── applicationRoutes.ts    # Apply, list worker/employer apps, atomic accept/reject
│   │   ├── notificationRoutes.ts   # Persistent notifications & mark-read
│   │   └── voiceRoutes.ts          # Server-side AI + rule-based multilingual extraction
│   └── services/
│       ├── extractionService.ts    # Gemini + English/Hindi/Kannada rule-based NLP
│       └── smsProvider.ts          # DemoSmsProvider & SmsProvider interface
├── src/
│   ├── App.tsx                     # Root state, auth restoration & role routing
│   ├── types.ts                    # Shared TypeScript interfaces
│   ├── i18n/
│   │   └── translations.ts         # Complete EN / HI / KN dictionary & localization helpers
│   ├── services/
│   │   ├── api.ts                  # Typed API client with credentials & CSRF header
│   │   └── speech.ts               # Multilingual Web Speech STT & SpeechSynthesis TTS utilities
│   └── components/
│       ├── TopNav.tsx              # Clean 3-zone header with language switcher
│       ├── AuthLanding.tsx         # Landing hero, Sign Up, Login & Demo OTP verification
│       ├── VoiceMicHub.tsx         # Microphone-first capture + Wispr Flow / typed fallback
│       ├── WorkerDashboard.tsx     # Voice job search, job cards, applications & notifications
│       ├── EmployerDashboard.tsx   # Voice job creation, editable confirm form & applicant review
│       └── NotificationsPanel.tsx  # Persistent notification drawer/feed with TTS
├── Dockerfile
├── docker-compose.yml
├── .env.example
└── package.json
```

---

## Running with Docker (Judge Evaluation Guide)

WorkBridge starts out of the box with **zero external API keys** and **no `.env` configuration required**. SQLite initializes automatically on startup and persists inside a Docker volume (`workbridge_data`).

1. **Install Docker Desktop** (Windows, macOS, or Linux) and make sure Docker is running.
2. **Clone the repository:**
   ```bash
   git clone https://github.com/siya120607/Work-Bridge.git
   ```
3. **Open the project folder:**
   ```bash
   cd Work-Bridge
   ```
4. **Build and start the application:**
   ```bash
   docker compose up --build -d
   ```
5. **Open WorkBridge in your browser:**
   **[http://localhost:3000](http://localhost:3000)**
6. **Stop the application:**
   ```bash
   docker compose down
   ```
   *(Your database records stay preserved in the `workbridge_data` volume. Run `docker compose down -v` only if you want to wipe stored data and start fresh.)*

### Prerequisites & Notes
- **Port 3000**: Ensure no other local service is already using port `3000`.
- **Voice Recognition (`Web Speech API`)**: Browser microphone speech recognition (`en-IN`, `hi-IN`, `kn-IN`) works best in Chrome or Edge on `http://localhost:3000` after granting microphone permission. If unavailable in another browser, type directly or use **Wispr Flow** dictation into the editable transcript box.
- **Zero-Key Extraction**: When `GEMINI_API_KEY` is left unset, WorkBridge automatically uses its built-in English/Hindi/Kannada rule-based extractor.
- **Demo OTP Verification**: Account sign-up uses a prototype Demo OTP provider that displays the 6-digit code directly on screen so judges can verify accounts without a paid SMS service.

---

## Local Development Setup (Without Docker)

### Prerequisites
- Node.js `>= 22`
- npm `>= 10`

### Installation & Running Locally

1. **Clone the repository and open the folder:**
   ```bash
   git clone https://github.com/siya120607/Work-Bridge.git
   cd Work-Bridge
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment (optional):**
   No `.env` file is required to run locally. Optionally copy `.env.example` to `.env` if you want to set `GEMINI_API_KEY` or change `PORT`.

4. **Start the development server:**
   ```bash
   npm run dev
   ```
   Open **[http://localhost:3000](http://localhost:3000)**.

5. **Production build & run:**
   ```bash
   npm run build
   NODE_ENV=production node --experimental-strip-types server.ts
   ```

---

## Database Setup

No external database server is required. On first boot, `server/db.ts` automatically creates `./data/workbridge.db` (or `DATABASE_PATH`) and initializes all tables (`users`, `otp_codes`, `sessions`, `jobs`, `applications`, `notifications`) with foreign key constraints, WAL mode, and unique constraints.

---

## Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | HTTP server port |
| `DATABASE_PATH` | `./data/workbridge.db` | SQLite database file path |
| `GEMINI_API_KEY` | *(empty)* | Optional server-side Gemini API key for extraction |
| `APP_URL` | `http://localhost:3000` | Public application URL |
| `SESSION_SECRET` | *(empty)* | Optional session secret (app stores cryptographic random session tokens in SQLite) |

---

Note: `.gitignore` excludes `node_modules/`, `dist/`, `.env*` (except `.env.example`), and `data/*.db` so no secrets or local database files are committed.
