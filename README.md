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

## Local Development Setup

### Prerequisites
- Node.js `>= 20` (tested on Node `22.x`)
- npm `>= 10`

### Installation & Running Locally

1. **Clone the repository**
   ```bash
   git clone <your-github-repo-url>
   cd WorkBridge_
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment (optional)**
   ```bash
   cp .env.example .env
   ```
   The app starts and runs completely without setting `GEMINI_API_KEY`. If you want AI-enhanced extraction in addition to the built-in English/Hindi/Kannada parser, add your key in `.env`.

4. **Start the development server**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000).

5. **Production build & run**
   ```bash
   npm run build
   npm start
   ```

---

## Docker Setup (Hackathon Judge Quick Start)

WorkBridge requires **no external API keys** and **no `.env` file**. SQLite initializes automatically and persists inside the `workbridge_data` Docker volume.

### Option 1: Fastest Start — Pull Pre-Built Image (Recommended for Judges)

Start directly from the published Docker Hub image without waiting for a local build:

```bash
docker compose up -d
```

Or run the published Docker Hub image standalone without cloning the repository:

```bash
docker run -d \
  --name workbridge-app \
  -p 3000:3000 \
  -v workbridge_data:/app/data \
  yourdockerhubusername/workbridge:latest
```

Open **[http://localhost:3000](http://localhost:3000)**.

### Option 2: Build from Source (GitHub Clone)

If you want to build the optimized multi-stage Alpine image locally from source:

```bash
docker compose up --build -d
```

Open **[http://localhost:3000](http://localhost:3000)**.

To stop and keep database data intact:
```bash
docker compose down
```

### Publishing the Image to Docker Hub (Maintainers)

1. Log in to Docker Hub:
   ```bash
   docker login
   ```
2. Build and push a multi-architecture image (`amd64` + `arm64` for both Linux/Windows and Apple Silicon):
   ```bash
   docker buildx build \
     --platform linux/amd64,linux/arm64 \
     -t <your-dockerhub-username>/workbridge:latest \
     --push .
   ```
   *(For single-platform publish via Compose: `WORKBRIDGE_IMAGE=<your-dockerhub-username>/workbridge:latest docker compose build && WORKBRIDGE_IMAGE=<your-dockerhub-username>/workbridge:latest docker compose push`)*
3. Replace `yourdockerhubusername` in `docker-compose.yml` with `<your-dockerhub-username>` before pushing to GitHub so `docker compose up` pulls your pre-built image automatically.

---

## Database Setup

No external database server is required. On first boot, `server/db.ts` automatically creates `./data/workbridge.db` (or `DATABASE_PATH`) with all tables (`users`, `otp_codes`, `sessions`, `jobs`, `applications`, `notifications`), foreign key constraints, and unique constraints.

---

## Environment Variables

| Variable | Default | Description |
| --- | --- | --- |
| `PORT` | `3000` | HTTP server port |
| `DATABASE_PATH` | `./data/workbridge.db` | SQLite database file path |
| `GEMINI_API_KEY` | *(empty)* | Optional server-side Gemini API key for extraction |
| `APP_URL` | `http://localhost:3000` | Public application URL |
| `SESSION_SECRET` | *(random)* | Optional HMAC secret for session integrity |

---

## GitHub Setup

```bash
git init
git add .
git commit -m "Initial commit: WorkBridge voice-first labour marketplace"
git branch -M main
git remote add origin https://github.com/<your-username>/WorkBridge_.git
git push -u origin main
```

Note: `.gitignore` excludes `node_modules/`, `dist/`, `.env*` (except `.env.example`), and `data/*.db` so no secrets or local database files are committed.
