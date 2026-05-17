<div align="center">

<img width="90" src="https://img.icons8.com/fluency/90/animating.png" alt="Anime Icon"/>
# Anime Streaming Web
**Search, browse, and stream anime — built with Next.js and powered by live API data.**

[![Next.js](https://img.shields.io/badge/Framework-Next.js-000000?style=flat-square&logo=next.js&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/UI-React.js-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev)
[![Tailwind](https://img.shields.io/badge/Styling-Tailwind_CSS-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![MySQL](https://img.shields.io/badge/Database-MySQL-4479A1?style=flat-square&logo=mysql&logoColor=white)](https://dev.mysql.com)
[![Playwright](https://img.shields.io/badge/Scraping-Playwright-2EAD33?style=flat-square&logo=playwright&logoColor=white)](https://playwright.dev)
[![Vercel](https://img.shields.io/badge/Deployed-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)](https://vercel.com)
<br/>
🔴 **[Live Demo →](https://project6969696969.vercel.app/)**
<br/>
[✨ Features](#-features) • [📸 Screenshots](#-screenshots) • [🚀 Quick Start](#-quick-start) • [🏗️ Architecture](#️-architecture) • [🔌 API Reference](#-api-reference)
</div
---
## What is this?

A **full-stack anime streaming platform** where users can search any anime, filter by genre, browse episodes, and watch — all with server-side rendering for instant page loads.

Data is pulled from external REST APIs and enriched via a **Playwright-based aggregation pipeline** that scrapes and stores metadata into MySQL. The whole thing is deployed on Vercel.
```
User searches "Demon Slayer"
        │
        ▼
Next.js SSR fetches from REST API + MySQL  ←── Playwright keeps data fresh
        │
        ▼
Page renders server-side (fast, SEO-friendly)
        │
        ▼
User filters by genre → browses episodes → watches
```
---

## ✨ Features
**Browse & Discover**
- Full-text **search** across anime titles, synopses, and characters
- **Genre filtering** — Action, Romance, Isekai, Horror, Sports and more
- **Trending / Top-rated** sections on the homepage
- Anime detail pages — synopsis, rating, episode count, studio, year

**Streaming**
- Episode list with SSR — loads fast, indexed by search engines
- Episode player page with embedded video support
- Next / Previous episode navigation

**Data Pipeline**
- REST API integration for live anime metadata (titles, covers, ratings)
- **Playwright scraper** aggregates episode links and enriches the MySQL database
- Scheduled sync keeps local data current without manual intervention

**Tech**
- **SSR via Next.js** — every anime and episode page is server-rendered for SEO and performance
- **Tailwind CSS** — fully responsive, mobile-first design
- **MySQL** — stores anime metadata, episode data, and user favourites
- **Vercel deployment** — zero-config CI/CD on every push to `main`

---
## 📸 Screenshots
<table>
  <tr>
    <td align="center">
      <img src="screenshots/homepage.png" width="280"/><br/>
      <sub><b>Homepage — Trending & Top Rated</b></sub>
    </td>
    <td align="center">
      <img src="screenshots/search.png" width="280"/><br/>
      <sub><b>Search Results</b></sub>
    </td>
    <td align="center">
      <img src="screenshots/genre_filter.png" width="280"/><br/>
      <sub><b>Genre Filter</b></sub>
    </td>
  </tr>
  <tr>
    <td align="center">
      <img src="screenshots/anime_detail.png" width="280"/><br/>
      <sub><b>Anime Detail Page</b></sub>
    </td>
    <td align="center">
      <img src="screenshots/episode_list.png" width="280"/><br/>
      <sub><b>Episode Browser</b></sub>
    </td>
  </tr>
</table>
---
## 🚀 Quick Start
### Prerequisites
- Node.js 18+
- MySQL 8+
- npm or yarn

### 1. Clone
```bash
git clone https://github.com/omkarjagtap120/Anime-Streaming-Web.git
cd Anime-Streaming-Web
```
### 2. Install Dependencies
```bash
npm install
```
### 3. Environment Setup
Create a `.env.local` file in the project root:
```env
# Database
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=anime_db

# External Anime API
ANIME_API_BASE_URL=https://api.jikan.moe/v4
ANIME_API_KEY=your_api_key_if_required

# Next.js
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```
### 4. Database Setup
```bash
# Create the database and tables
mysql -u root -p < database/schema.sql

# Optional: seed with sample data
mysql -u root -p anime_db < database/seed.sql
```
### 5. Run the Playwright Data Aggregator
```bash
# Installs Playwright browsers (first time only)
npx playwright install

# Run the scraper to populate episode data
node scripts/scraper.js
```
### 6. Start the Dev Server
```bash
npm run dev
# Open http://localhost:3000
```
### Deploy to Vercel
```bash
# Install Vercel CLI
npm i -g vercel
# Deploy
vercel
# Add environment variables in Vercel Dashboard → Settings → Environment Variables
```
---

## 🏗️ Architecture
```
anime-streaming-web/
│
├── app/                        # Next.js App Router
│   ├── page.jsx                # Homepage — trending, top rated
│   ├── search/
│   │   └── page.jsx            # Search results (SSR)
│   ├── anime/
│   │   └── [id]/
│   │       ├── page.jsx        # Anime detail page (SSR)
│   │       └── episode/
│   │           └── [ep]/
│   │               └── page.jsx  # Episode player (SSR)
│   └── genre/
│       └── [genre]/
│           └── page.jsx        # Genre filtered listing (SSR)
│
├── components/
│   ├── AnimeCard.jsx           # Reusable card with poster, title, rating
│   ├── EpisodeList.jsx         # Scrollable episode browser
│   ├── SearchBar.jsx           # Debounced search input
│   ├── GenreFilter.jsx         # Genre chip buttons
│   └── VideoPlayer.jsx         # Embedded video player
│
├── lib/
│   ├── db.js                   # MySQL connection pool (mysql2)
│   ├── api.js                  # Jikan/external API wrapper + caching
│   └── utils.js                # Formatters, helpers
│
├── scripts/
│   └── scraper.js              # Playwright-based episode aggregator
│
├── database/
│   ├── schema.sql              # All CREATE TABLE statements
│   └── seed.sql                # Sample anime + episodes
│
└── public/
    └── ...                     # Static assets
```
---
## 🗄️ Database Schema

```sql
anime (
  id          INT PRIMARY KEY AUTO_INCREMENT,
  mal_id      INT UNIQUE,          -- MyAnimeList / API ID
  title       VARCHAR(255),
  synopsis    TEXT,
  cover_image VARCHAR(500),
  rating      DECIMAL(3,1),
  genre       VARCHAR(255),
  studio      VARCHAR(255),
  year        INT,
  episodes    INT,
  status      ENUM('ongoing','completed','upcoming'),
  created_at  TIMESTAMP
)

episodes (
  id          INT PRIMARY KEY AUTO_INCREMENT,
  anime_id    INT REFERENCES anime(id),
  episode_no  INT,
  title       VARCHAR(255),
  video_url   VARCHAR(1000),       -- aggregated by Playwright
  thumbnail   VARCHAR(500),
  duration    INT,                 -- seconds
  aired_on    DATE
)
```
---
## 🔌 API Reference
All routes return JSON. SSR pages call these internally; you can also call them directly.

### Anime
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/anime` | List all anime (paginated) |
| `GET` | `/api/anime?search=naruto` | Search by title |
| `GET` | `/api/anime?genre=action` | Filter by genre |
| `GET` | `/api/anime/[id]` | Single anime detail |
| `GET` | `/api/anime/trending` | Trending this season |

### Episodes
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/anime/[id]/episodes` | All episodes for an anime |
| `GET` | `/api/anime/[id]/episodes/[ep]` | Single episode + video URL |

### Example Response — `/api/anime/21`
```json
{
  "id": 21,
  "title": "One Piece",
  "synopsis": "Follows the adventures of Monkey D. Luffy...",
  "cover_image": "https://cdn.myanimelist.net/...",
  "rating": 8.7,
  "genre": "Action, Adventure, Comedy",
  "studio": "Toei Animation",
  "year": 1999,
  "episodes": 1100,
  "status": "ongoing"
}
```

---

## 🤖 Playwright Scraper

The scraper in `scripts/scraper.js` automates a headless browser to collect episode video URLs that aren't available via public APIs.

```js
// How it works (simplified)
const browser = await chromium.launch();
const page = await browser.newPage();

await page.goto(`https://target-source.com/anime/${animeSlug}`);
await page.waitForSelector('.episode-list');

const episodes = await page.$$eval('.episode-item', items =>
  items.map(el => ({
    episode_no: el.dataset.ep,
    video_url: el.querySelector('a').href,
    thumbnail: el.querySelector('img').src,
  }))
);

// Save to MySQL
await db.query(`INSERT INTO episodes ...`, episodes);
await browser.close();
```

Run it manually or set it as a cron job:
```bash
# Run once
node scripts/scraper.js

# Schedule daily at midnight (Linux/macOS)
0 0 * * * /usr/bin/node /path/to/scripts/scraper.js
```

---

## 🛠️ Tech Stack

| Layer | Tool | Purpose |
|---|---|---|
| Framework | Next.js 14 (App Router) | SSR, routing, API routes |
| UI | React.js + Tailwind CSS | Component UI, responsive design |
| Database | MySQL 8 | Stores anime + episode metadata |
| Data Aggregation | Playwright | Headless browser scraping for episode URLs |
| External Data | REST API (Jikan v4) | Live anime metadata — titles, ratings, covers |
| Deployment | Vercel | CI/CD, serverless functions, global CDN |

---

## ⚡ Performance

- **SSR on every page** — no layout shift, fast first paint, SEO-indexed
- **API response caching** — external API calls cached to reduce latency
- **Lazy-loaded images** — Next.js `<Image>` with `priority` on above-the-fold covers
- **MySQL indexed** on `mal_id`, `genre`, and `title` for fast filtering

### Open Ideas
- [ ] User accounts — save favourites, track watch history
- [ ] Watchlist / bookmark feature
- [ ] Comments and ratings per episode
- [ ] Notification for new episode releases
- [ ] Mobile app wrapper (React Native / Expo)
- [ ] Redis caching layer for API responses

<div align="center">
Built with Next.js · React · Tailwind · MySQL · Playwright | Deployed on Vercel
</div>
