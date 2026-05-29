# ResumeIQ — AI-Powered Resume Screener

Screen candidates against job descriptions in under 10 seconds using Claude AI.

---

## Project Structure

```
ai-resume-screener/
├── package.json               ← root workspace scripts
├── pnpm-workspace.yaml        ← declares packages/*
├── tsconfig.base.json         ← shared TS config
├── .gitignore
│
└── packages/
    ├── client/                ← React 18 + Vite + Tailwind
    │   ├── index.html
    │   ├── vite.config.ts     ← dev proxy: /api → localhost:3001
    │   ├── tailwind.config.ts
    │   ├── .env.example
    │   └── src/
    │       ├── main.tsx
    │       ├── App.tsx
    │       ├── index.css
    │       ├── types/
    │       │   └── screening.ts
    │       ├── lib/
    │       │   ├── api.ts       ← all fetch() calls to the backend
    │       │   └── utils.ts
    │       ├── store/
    │       │   └── screeningStore.ts   ← Zustand state
    │       ├── hooks/
    │       │   ├── useScreening.ts     ← TanStack Query mutations
    │       │   └── useUpload.ts        ← drag-and-drop logic
    │       ├── components/
    │       │   ├── Navbar.tsx
    │       │   ├── UploadZone.tsx
    │       │   ├── JobDescriptionPanel.tsx
    │       │   ├── LoadingState.tsx
    │       │   ├── ScoreCard.tsx
    │       │   ├── SkillsChart.tsx
    │       │   ├── InterviewQuestions.tsx
    │       │   ├── ResultsView.tsx
    │       │   ├── ResultsTable.tsx
    │       │   └── Toast.tsx
    │       └── pages/
    │           ├── Home.tsx
    │           ├── Screen.tsx
    │           └── BulkScreen.tsx
    │
    ├── server/                ← Express 5 + TypeScript + Claude SDK
    │   ├── .env.example       ← copy → .env, set ANTHROPIC_API_KEY
    │   └── src/
    │       ├── index.ts       ← HTTP server + graceful shutdown
    │       ├── app.ts         ← Express setup, middleware, routes
    │       ├── types/
    │       │   └── screening.ts
    │       ├── utils/
    │       │   └── schemas.ts
    │       ├── services/
    │       │   ├── claudeService.ts   ← Anthropic SDK, prompt, JSON parse
    │       │   └── parseService.ts    ← PDF / DOCX / TXT extraction
    │       ├── middleware/
    │       │   ├── upload.ts          ← Multer config
    │       │   └── errorHandler.ts    ← typed global error handler
    │       └── routes/
    │           ├── health.ts          ← GET  /api/health
    │           ├── screening.ts       ← POST /api/screen
    │           └── bulk.ts            ← POST /api/bulk-screen
    │
    └── shared/                ← canonical types + Zod schemas
        └── src/
            ├── types.ts
            ├── schemas.ts
            └── index.ts
```

---

## Quick Start

### Prerequisites
- Node.js ≥ 20
- pnpm ≥ 9 (`npm install -g pnpm`)
- An [Anthropic API key](https://console.anthropic.com)

### 1 — Clone & install

```bash
git clone https://github.com/yourname/ai-resume-screener.git
cd ai-resume-screener
pnpm install
```

### 2 — Configure the server

```bash
cp packages/server/.env.example packages/server/.env
```

Open `packages/server/.env` and set:

```
ANTHROPIC_API_KEY=sk-ant-xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
```

### 3 — Start development servers

```bash
pnpm dev
```

This starts both concurrently:
- **Frontend** → http://localhost:5173
- **Backend**  → http://localhost:3001

Vite automatically proxies `/api/*` requests from the frontend to the backend, so no CORS issues during development.

### 4 — Open the app

Navigate to **http://localhost:5173** in your browser.

---

## API Reference

### `GET /api/health`
Returns server status and uptime.

### `POST /api/screen`
Screen a single resume against a job description.

| Field | Type | Description |
|---|---|---|
| `resume` | `File` | PDF, DOCX, or TXT — max 10 MB |
| `jobDescription` | `string` | Min 50 chars, max 12 000 chars |

**Response:** `ScreeningResult`

### `POST /api/bulk-screen`
Screen up to 10 resumes in one request, ranked by score.

| Field | Type | Description |
|---|---|---|
| `resumes` | `File[]` | 1–10 files, same formats as above |
| `jobDescription` | `string` | Applied to all resumes |

**Response:** `BulkScreeningResponse`

---

## Environment Variables

### `packages/server/.env`

| Variable | Required | Default | Description |
|---|---|---|---|
| `ANTHROPIC_API_KEY` | ✅ | — | Your Anthropic API key |
| `PORT` | — | `3001` | Server port |
| `NODE_ENV` | — | `development` | `development` or `production` |
| `ALLOWED_ORIGINS` | — | `http://localhost:5173` | Comma-separated CORS origins |
| `MAX_FILE_SIZE` | — | `10485760` | Max upload bytes (10 MB) |

### `packages/client/.env`

| Variable | Required | Default | Description |
|---|---|---|---|
| `VITE_API_BASE_URL` | — | `""` | Backend URL in production. Leave empty in dev (Vite proxy handles it). |

---

## Building for Production

```bash
# Build both packages
pnpm build

# The client outputs to packages/client/dist/
# The server outputs to packages/server/dist/

# Start the production server
cd packages/server && node dist/index.js
```

For production, serve `packages/client/dist/` via a CDN or static host (Vercel, Netlify, S3+CloudFront) and point `VITE_API_BASE_URL` to your deployed API.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, TypeScript, Tailwind CSS |
| State | Zustand, TanStack Query |
| Backend | Node.js 20, Express 5, TypeScript |
| AI | Anthropic Claude (`claude-sonnet-4-20250514`) |
| File parsing | pdf-parse (PDF), mammoth (DOCX) |
| Validation | Zod |
| Security | Helmet, CORS, Multer file filtering |
