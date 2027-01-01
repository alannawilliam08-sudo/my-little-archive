# MY LITTLE ARCHIVE — Phase 1: Personal Journal

A private, soulful personal web application blending a **digital diary**, **minimalist scrapbook**, **keepsake box**, and **annual yearbook**. No streaks, no word counts, no stressful deadlines—just a quiet paper shelf for everyday life.

## Features (Phase 1 & Phase 2)

- **00. Home ("The Desk")** — Time-based warm greeting, shuffleable gentle reflection prompt card that pre-fills the Journal Editor, quick shortcut to **My Year 2026**, pinned **Featured Memory** Polaroid, and recent pages.
- **01. My Journal** — Keyword search, horizontal scrollable tag filter pills (`All`, `Happiness`, `School`, `Family`, `Travel`, `Thoughts`, plus custom tags), chronological Month & Year grouping, draft badges, and a distraction-free cream paper editor with formatting controls, inline photo/video attachments, and quiet debounced auto-save.
- **02. Memories (Keepsake Box)** — Polaroid Grid (subtle deterministic tilt, CSS washi tape strips, handwriting captions) & Gallery views, plus a Phase 3 coming-soon badge for Memory Map. Clicking any Polaroid opens an interactive **3D Flip Modal** with multi-photo carousel, date, location, people present, and the story behind the frame.
- **03. My Years (Annual Yearbook)** — Year chapter selector (`2024`, `2025`, `2026`, `+ Add Year`), editorial bento layout with giant serif year header, editable **Year in Three Words**, inline-editable reflection blocks (including warm name tags for *People Who Mattered* and a lined notepad card for *Lessons Learned*), full-width stationery **Letter to My Past Self**, and a curated **Photos of the Year** strip.
- **04. Dream Board (Annual Vision Board)** — Year selector (`2024–2027`, `+ Add Year`), scrapbook pinboard with Inspiration Image, Quote, and Soft Goal cards, Sage Green **`REALIZED`** ink seal with realization reflections, and side-by-side **Compare Years** mode.
- **05. Letters to Myself (Time-Capsule Letters)** — Paper envelopes with decorative postage stamps, wax seals, and database/client-enforced time-locking until the unlock date (with smooth envelope-opening animation onto lined stationery once unlocked).
- **06. About Me (Self-Discovery & Annual Snapshots)** — 6 core self-reflection cards in an editable bento grid with **Save Annual Snapshot** time-travel history (`Current` | `2026` | `2025`...).
- **Privacy, i18n & Backup** — Protected routes (via `src/proxy.ts`), English & Vietnamese (`EN | VI`) switcher via `src/context/LanguageContext.tsx`, and one-click **Export Archive** (JSON backup or Markdown book covering Phase 1 & Phase 2, keeping sealed letters redacted).

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run the development server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000). You will land on `/login`, where you can click **Enter Preview Mode** immediately to explore the full interactive app with soulful sample data (saved locally in your browser).

3. **Connect Live Supabase (Optional for Preview, Recommended for Personal Use):**
   - Create a project at [supabase.com](https://supabase.com).
   - Run the Phase 1 SQL script in [`supabase/schema.sql`](./supabase/schema.sql) and then the additive Phase 2 migration in [`supabase/phase2_schema.sql`](./supabase/phase2_schema.sql) inside the Supabase SQL Editor. This creates all tables (`journals`, `memories`, `years`, `vision_items`, `letters` + `letters_safe`, `about_snapshots`) with strict Row Level Security (`auth.uid() = user_id`), plus the private `archive-media` storage bucket.
   - Copy `.env.local.example` to `.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   - Enable Email/Password and/or Google OAuth in Supabase Authentication settings, adding `http://localhost:3000/auth/callback` to Redirect URLs.
