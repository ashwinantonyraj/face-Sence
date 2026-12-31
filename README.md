# FaceSense — AI-Powered Real-Time Facial Analysis Platform

FaceSense is a privacy-first, light-theme web application built with **React**, **Vite**, **Tailwind CSS**, **Recharts**, **HTML5 Canvas**, **MediaPipe Face Landmarker**, **jsPDF**, and **Supabase**.

## Completed Features (Phase 1 + Phase 2)
- Pure light-theme SaaS design system (`#FFFFFF` / `#F8FAFC` / `#2563EB` / `#7C3AED` / `#172033`).
- All 12 pages wired with React Router + responsive desktop/mobile dashboard sidebar.
- Explicit webcam permission flow (`navigator.mediaDevices.getUserMedia`) with full error handling.
- Real-time **MediaPipe Face Landmarker** `requestAnimationFrame` loop drawing live 478-landmark mesh overlays, contours, and bounding box on HTML5 Canvas aligned over the mirrored video feed.
- Live telemetry computed from actual landmarks: width/height ratio, left-right symmetry %, inter-ocular ratio, jawline taper, pitch/yaw/roll angles, and tracked movement blendshape coefficients.
- Real browser-side HTML5 Canvas pixel-intensity heatmap, RGB stats, texture gradient, and histogram (from uploaded photos, live temporary webcam snapshot, or synthetic test pattern).
- Real client-side PDF report generation via `jsPDF` (stamps `USER SESSION` vs `SAMPLE PREVIEW DATA`).
- **Session persistence layer** (`src/services/sessionService.js` + `src/context/AnalysisContext.jsx`):
  - Saves numerical metrics **only** (never raw camera images) to **Supabase** when `.env.local` is configured and the user is signed in.
  - Falls back cleanly to clearly badged **Local Browser Sessions** (`localStorage`) before Supabase credentials are added.
- Prepared `supabase/schema.sql` with Row Level Security for `profiles`, `analysis_sessions`, `analysis_results`, and `activity_logs`.

## Quick Start
```bash
npm install
npm run dev
```
Open `http://localhost:5173`.

## Connect Supabase (Cloud Sync & Auth)
1. Create a free Supabase project and run `supabase/schema.sql` inside the SQL Editor.
2. Add your credentials to `.env.local` (already git-ignored — copy from `.env.example`):
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_PUBLISHABLE_KEY` (use **only** your publishable key — **never** a secret or `service_role` key)
3. Restart `npm run dev`.
4. Verify the real connection using either:
   - Terminal: `npm run test:supabase`
   - UI: **Dashboard → Settings → Test Supabase Connection**

## Privacy & Ethics
- Camera images are **not** stored by default.
- Heatmap colours represent image pixel intensity, **not** body temperature or medical findings.
- Blendshape coefficients measure physical facial movement, **not** emotions, personality, or mental states.
