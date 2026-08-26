# Germany Landscapes 🇩🇪 — Cloud-Synchronized Content Library

A personal image and landscape management web application for curating, tracking, and publishing German travel content across multiple devices (PC, laptop, and mobile) with real-time **Supabase** cloud synchronization and authentication.

---

## 🌟 Features

* **Cloud Synchronized:** Changes made on PC, laptop, or phone synchronize instantly via Supabase.
* **Row Level Security (RLS):** Authenticated user accounts with individual private data ownership.
* **Automatic Initial Seeding:** Safely loads default German landmarks (Heidelberg, Neuschwanstein, Brandenburg Gate, Burg Eltz, etc.) on first login without duplicates.
* **Instant Copy Tools:** One-click copy for place names, formatted hashtags, and AI image-generation prompts.
* **Track Frequency & Metrics:** Track usage counts, last-used timestamps, likes, comments, shares, and engagement scores.
* **Dynamic Search & Filters:** Search by place name, region, category, or hashtags; filter by categories (Castles, Cities, Nature, Landmarks, Historic Towns, etc.).
* **Backup & Restore:** Full JSON export and validation-checked JSON import with duplicate detection and reporting.
* **Realtime Updates:** Live sync across open browser tabs and devices via Supabase Realtime channels.
* **Offline Resilience:** Graceful offline status indicators and non-blocking failure recovery.

---

## 🛠️ Technology Stack

* **Frontend:** React 18, Vite 5, Tailwind CSS, Lucide React
* **Backend / Cloud:** Supabase (PostgreSQL Database, Auth, Realtime, Row Level Security)
* **Hosting:** Netlify Free / Vercel / Static Web Host (`dist/`)

---

## 🚀 Quick Start (Local Setup)

### 1. Clone & Install Dependencies

```bash
npm install
```

### 2. Set Up Supabase

1. Go to [supabase.com](https://supabase.com) and create a free project.
2. In your Supabase project dashboard, navigate to the **SQL Editor**.
3. Open the file [`supabase/schema.sql`](supabase/schema.sql) in this repository, copy its entire contents, paste them into the SQL Editor, and click **Run**.
4. In your Supabase project dashboard, go to **Project Settings** (gear icon) → **API**.
5. Copy your **Project URL** and **anon public key**.

### 3. Configure Environment Variables

Create a `.env` file in the root directory (or copy `.env.example`):

```bash
cp .env.example .env
```

Add your Supabase credentials:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

> **Note:** Never commit the `.env` file to Git. It is already added to `.gitignore`.

### 4. Run Development Server

```bash
npm run dev
```

Open your browser to `http://localhost:5173`. Create your account or log in to begin!

---

## 🌐 Production Build & Netlify Deployment

The project builds standard static assets in `dist/` with no Node/Express server required.

### 1. Build Command

```bash
npm run build
```

Production output directory: `dist/`

### 2. Deploy to Netlify Free

1. Log in to [Netlify](https://www.netlify.com) and click **Add new site** → **Import an existing project** (or deploy via Netlify CLI / drag & drop).
2. Connect your Git repository.
3. Configure build settings:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. Add Netlify Environment Variables:
   - In Netlify, go to **Site configuration** → **Environment variables**.
   - Click **Add a variable** / **Add multiple variables** and add:
     - `VITE_SUPABASE_URL` = *Your Supabase Project URL*
     - `VITE_SUPABASE_ANON_KEY` = *Your Supabase Anon Public Key*
5. Click **Deploy site**.

---

## 🔐 Database & Security Architecture

The database uses PostgreSQL Row Level Security (RLS) policies:

* **Locations Table:** `public.locations`
* **RLS Policies:**
  - `SELECT`: `user_id = auth.uid()`
  - `INSERT`: `user_id = auth.uid()`
  - `UPDATE`: `user_id = auth.uid()`
  - `DELETE`: `user_id = auth.uid()`

All user operations are verified against the authenticated user ID (`auth.uid()`). Public write access is strictly forbidden.

---

## 📁 Project Structure

```text
├── supabase/
│   └── schema.sql             # SQL schema, RLS policies, triggers & indexes
├── src/
│   ├── components/            # UI components (Header, Cards, Modals, Auth, Search)
│   ├── data/
│   │   └── locations.json     # Default initial Germany locations dataset
│   ├── hooks/
│   │   └── useLocations.js    # Cloud synchronization and Realtime hook
│   ├── lib/
│   │   └── supabase.js        # Supabase client configuration
│   ├── pages/                 # AllPlaces, MostUsed, Favorites, CategoryPage
│   ├── services/
│   │   └── locationService.js # Database CRUD service layer & data mapping
│   ├── utils/                 # Clipboard, hashtags, and formatting helpers
│   ├── App.jsx                # Root application container & auth router
│   ├── index.css              # Global styles & Tailwind utilities
│   └── main.jsx               # React DOM entry point
├── .env.example               # Template environment variables
├── .gitignore                 # Git ignore rules for .env and build files
├── package.json
└── vite.config.js
```
