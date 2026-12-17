# LifeLine OS — Intelligent Emergency Resource Coordination

> **Every Second Matters. Every Connection Saves Lives.**

> **PROTOTYPE WARNING:** LifeLine OS is an educational/mini-project prototype using simulated demo data. It is **NOT** a live emergency dispatch service. In a real emergency, call your local emergency number (e.g., `112`, `911`, or `108`) immediately.

---

## Features & Modules

1. **Landing Page** (`/`) — Overview, live network snapshot, emergency CTA, donor & volunteer registration shortcuts.
2. **Command Center Dashboard** (`/dashboard`) — KPI cards, Recharts analytics, and recent incident table.
3. **Emergency Request Module** (`/request`) — Validated intake form, optional photo upload, Gemini AI triage classification + summary (for human review only), and tracking ID generation.
4. **Blood Donor Matching** (`/donors`) — Search by blood group & location, availability toggles, donor registration, and mandatory blood-bank verification safeguard.
5. **Hospital Dashboard** (`/hospitals`) — Bed & ICU availability progress bars, facilities, last-updated timestamps, and live capacity adjustments.
6. **Ambulance & Resource Map** (`/map`) — Interactive Leaflet map with simulated markers for hospitals, ambulances, blood donors, and volunteers.
7. **Volunteer Coordination** (`/volunteers`) — Volunteer registration, skills list, assignment to requests, and task status tracking.
8. **Request Tracking** (`/tracking`) — Search by tracking ID, inspect assigned resources, and update lifecycle timeline (`Submitted → Reviewed → Assigned → In Progress → Resolved`).

---

## Security & Architecture

- **Gemini API Key Safety:** The Gemini API key is read **only** on the Express backend (`server/geminiClassifier.ts`) via `GEMINI_API_KEY`. It is never prefixed with `VITE_` and never bundled into frontend code.
- **Graceful Fallback:** If `GEMINI_API_KEY` is blank or unreachable, the app falls back to a deterministic rule-based classifier so emergency request submission is never blocked.
- **Supabase-Ready:** See `supabase/schema.sql` and `supabase/seed.sql` to provision PostgreSQL tables in Supabase.

---

## Setup & Running in VS Code

### 1. Prerequisites
- **Node.js (v18+ LTS)**
- **VS Code**
- *(Optional)* **Gemini API Key** from [aistudio.google.com](https://aistudio.google.com/)

### 2. Install Dependencies
Open the project folder in VS Code, open a terminal (`Ctrl + `` `), and run:

```powershell
npm install
```
*(If Windows PowerShell blocks `npm` scripts, use **Command Prompt** in VS Code terminal or run `npm.cmd install`.)*

### 3. Configure Environment Variables
Edit `.env` in the root folder and paste your Gemini API key:

```env
GEMINI_API_KEY=your_actual_gemini_api_key_here
PORT=3001
```

### 4. Run the Application
```powershell
npm run dev
```
*(Or `npm.cmd run dev` in restricted PowerShell.)*

- **Frontend:** `http://localhost:5173`
- **Backend API Proxy:** `http://localhost:3001`
