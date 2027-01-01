# MY LITTLE ARCHIVE — Personal Journal, Self-Discovery & Memory Experience

A private, soulful personal web application blending a **digital diary**, **minimalist scrapbook**, **keepsake box**, **annual yearbook**, **self-discovery sanctuary**, and **nostalgic memory experience**. No streaks, no word counts, no stressful deadlines—just a quiet paper shelf for everyday life.

## Features (Phase 1, Phase 2 & Phase 3)

- **00. Home ("The Desk")** — Time-based warm greeting, shuffleable gentle reflection prompt card, **On This Day** (`Ngày này năm xưa`) nostalgic past-year echoes, **Random Memory** (`Kỷ niệm ngẫu nhiên`) Polaroid shuffler, quick shortcut to **My Year 2026**, pinned **Featured Memory**, and recent pages.
- **01. My Journal** — Keyword search, horizontal scrollable tag filter pills (`All`, `Happiness`, `School`, `Family`, `Travel`, `Thoughts`, plus custom tags), chronological Month & Year grouping, draft badges, and a distraction-free cream paper editor with formatting controls, inline photo/video attachments, and quiet debounced auto-save.
- **02. Memories (Keepsake Box)** — **Polaroid Grid**, **Gallery**, and **Memory Map** (`Bản đồ kỷ niệm` powered by Leaflet with `ssr: false`, custom Sage Green pins, miniature Polaroid popups, and OpenStreetMap Nominatim location search in the Add/Edit modal), plus interactive **3D Flip Modals**.
- **03. My Years (Annual Yearbook)** — Year chapter selector (`2024`, `2025`, `2026`, `+ Add Year`), editorial bento layout with **Year in Three Words**, inline reflection blocks, **Letter to My Past Self**, curated **Photos of the Year**, **Music of My Year** (`Giai điệu của năm` with Spotify/YouTube links & optional compact player preview), and interactive **Generate Year in Review** (`Xem tổng kết năm`) booklet.
- **04. Dream Board & Soft Bucket List** — Annual Vision Board (`2024–2027`, Inspiration Image / Quote / Soft Goal cards, Sage Green `REALIZED` ink seal, side-by-side **Compare Years**) plus a timeless **Soft Bucket List** (`Những điều muốn trải nghiệm`) with `EXPERIENCED` ink stamps.
- **05. Letters to Myself (Time-Capsule Letters)** — Paper envelopes with decorative postage stamps, wax seals, and database/client-enforced time-locking until the unlock date, with smooth envelope-opening animation onto lined stationery once unlocked.
- **06. About Me & Favorites Shelf** — 6 core self-reflection cards in an editable bento grid with **Save Annual Snapshot** time-travel history (`Current` | `2026` | `2025`...) and a rating-free **Favorites Shelf** (`Books`, `Movies & Shows`, `Favorite Quotes`).
- **Privacy, i18n & Backup** — Protected routes (`src/proxy.ts`), English & Vietnamese (`EN | VI`) switcher via `src/context/LanguageContext.tsx`, and one-click **Export Archive** (JSON backup or Markdown book covering all 3 phases while keeping sealed letters redacted).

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
   - Run [`supabase/schema.sql`](./supabase/schema.sql), then [`supabase/phase2_schema.sql`](./supabase/phase2_schema.sql), then [`supabase/phase3_schema.sql`](./supabase/phase3_schema.sql) inside the Supabase SQL Editor. This creates all tables (`journals`, `memories`, `years`, `vision_items`, `letters` + `letters_safe`, `about_snapshots`, `year_songs`, `favorites`, `bucket_list`) with strict Row Level Security (`auth.uid() = user_id`), plus the private `archive-media` storage bucket.
   - Copy `.env.local.example` to `.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
   - Enable Email/Password and/or Google OAuth in Supabase Authentication settings, adding `http://localhost:3000/auth/callback` to Redirect URLs.
