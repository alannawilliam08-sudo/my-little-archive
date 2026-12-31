# MY LITTLE ARCHIVE — Phase 1: Personal Journal

A private, soulful personal web application blending a **digital diary**, **minimalist scrapbook**, **keepsake box**, and **annual yearbook**. No streaks, no word counts, no stressful deadlines—just a quiet paper shelf for everyday life.

## Features (Phase 1)

- **00. Home ("The Desk")** — Time-based warm greeting, shuffleable gentle reflection prompt card that pre-fills the Journal Editor, quick shortcut to **My Year 2026**, pinned **Featured Memory** Polaroid, and recent pages.
- **01. My Journal** — Keyword search, horizontal scrollable tag filter pills (`All`, `Happiness`, `School`, `Family`, `Travel`, `Thoughts`, plus custom tags), chronological Month & Year grouping, draft badges, and a distraction-free cream paper editor with formatting controls, inline photo/video attachments, and quiet debounced auto-save.
- **02. Memories (Keepsake Box)** — Polaroid Grid (subtle deterministic tilt, CSS washi tape strips, handwriting captions) & Gallery views, plus a Phase 3 coming-soon badge for Memory Map. Clicking any Polaroid opens an interactive **3D Flip Modal** with multi-photo carousel, date, location, people present, and the story behind the frame.
- **03. My Years (Annual Yearbook)** — Year chapter selector (`2024`, `2025`, `2026`, `+ Add Year`), editorial bento layout with giant serif year header, editable **Year in Three Words**, inline-editable reflection blocks (including warm name tags for *People Who Mattered* and a lined notepad card for *Lessons Learned*), full-width stationery **Letter to My Past Self**, and a curated **Photos of the Year** strip.
- **Privacy, i18n & Backup** — Protected routes (via `src/proxy.ts`), English & Vietnamese (`EN` / `VI`) UI switcher with full Vietnamese typography (`Playfair Display`, `Be Vietnam Pro`, `Patrick Hand`), and one-click **Export Archive** (JSON backup or Markdown book).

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
   - Run the complete SQL script in [`supabase/schema.sql`](./supabase/schema.sql) inside the Supabase SQL Editor. This creates the `journals`, `memories`, and `years` tables with strict Row Level Security (`auth.uid() = user_id`), plus the private `archive-media` storage bucket.
   - Copy `.env.local.example` to `.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   - Enable Email/Password and/or Google OAuth in Supabase Authentication settings, adding `http://localhost:3000/auth/callback` to Redirect URLs.
