# CryptoSense AI

A full-stack, multi-cryptocurrency market dashboard and technical analysis
tool: a sidebar app shell with a market dashboard, a per-asset technical
analysis page (RSI, MACD, SMA, a risk score, and a momentum outlook), and a
browser-local watchlist. Tracks BTC, ETH, SOL, XRP, BNB, ADA, DOGE and 8
more assets out of the box.

## Stack

- **Next.js 15** (App Router) + **React 19** + **TypeScript**, strict mode
- **Tailwind CSS** for styling
- **Recharts** for charts, **lucide-react** for icons
- Server-side API routes (`/api/markets`, `/api/chart`, `/api/global`) proxy
  and cache [CoinGecko](https://www.coingecko.com/en/api)'s free public API,
  so the browser never talks to CoinGecko directly and you stay comfortably
  under its rate limit even with several people using the app at once
- RSI(14), MACD(12, 26, 9), SMA(20), a volatility-based risk score, and a
  rules-based "momentum outlook" are all computed server-side in plain
  TypeScript (`lib/indicators.ts`) — no external TA library, no fabricated
  price predictions, easy to audit or extend

No database and no auth are wired up. The watchlist persists via
`localStorage`, per-browser (see `lib/watchlist.ts`) — it won't follow you
across devices. See "Where to go from here" below for what to add if you
want accounts, cross-device sync, or a real portfolio tracker.

### A note on "AI Prediction" / sentiment

If you're comparing this against a mockup or reference design with an "AI
Prediction" panel showing a specific future price, or a "Sentiment" score:
this build deliberately doesn't do that. A specific future dollar figure or
a fabricated sentiment score would be presenting a guess as fact. Instead,
the Analysis page shows a **Momentum Outlook** (Bullish/Bearish/Mixed, with
a confidence % based on how many real indicators — RSI, MACD, price-vs-SMA
— agree) and a **Risk Score** (actual historical volatility, 0–100). Both
are real, computed, and labeled for what they are.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — it redirects to
`/dashboard`.

### Optional: CoinGecko API key

The app works out of the box on CoinGecko's free public tier. If you hit
rate limits (heavy traffic, many tabs polling at once), copy `.env.example`
to `.env.local` and add a CoinGecko Demo/Pro API key:

```bash
cp .env.example .env.local
```

## Project structure

```
app/
  dashboard/page.tsx        Market dashboard route
  analysis/page.tsx         Per-asset analysis route (?coin=bitcoin)
  watchlist/page.tsx        Full watchlist route
  settings/page.tsx         Tracked-coins / API key info
  api/markets/route.ts      GET current prices/caps/volume for tracked coins
  api/chart/route.ts        GET price history + RSI/MACD/SMA/risk/outlook for one coin
  api/global/route.ts       GET real total market cap, volume, BTC dominance
  layout.tsx, globals.css   Root layout, fonts, Tailwind entrypoint
components/
  Shell.tsx, Sidebar.tsx, AppTopBar.tsx   App chrome (nav, search, page header)
  DashboardClient.tsx        Dashboard data fetching + polling (client)
  AnalysisClient.tsx         Analysis page: tabs, score cards, indicator charts
  WatchlistClient.tsx        Full watchlist page
  SettingsClient.tsx         Settings page
  MarketTable.tsx             Market table with search + per-row watchlist star
  WatchlistPanel.tsx          Compact watchlist widget for the dashboard
  AISignalBanner.tsx          Aggregate breadth/momentum banner (real, tracked-coin-only)
  StatCard.tsx, Gauge.tsx, MiniSpark.tsx   Small reusable dashboard primitives
  PriceChart.tsx / RSIChart.tsx / MACDChart.tsx   Recharts panels
  CoinChips.tsx, ChangeBadge.tsx, Pulse.tsx, EmptyState.tsx
lib/
  coins.ts                  The tracked coin universe — edit this to add/remove assets
  coingecko.ts               Server-side CoinGecko client with in-memory caching
  indicators.ts              RSI / EMA / SMA / MACD / risk score / momentum outlook
  watchlist.ts, useWatchlist.ts   localStorage-backed watchlist + reactive hook
  format.ts                  Currency/percent/compact-number formatting
types/market.ts              Shared API response types
```

## Adding or removing tracked coins

Edit the `COINS` array in `lib/coins.ts` with any valid
[CoinGecko coin id](https://api.coingecko.com/api/v3/coins/list) — the
dashboard table, gainers/losers rail, and analysis coin picker all read
from this one list.

## Where to go from here

This is deliberately scoped as a market-data + analysis tool. Natural next
steps if you want to grow it:

- **Auth + watchlists**: add Supabase (or your preferred auth provider) and
  a `watchlist` table keyed by user id + coin id
- **Alerts**: a cron/edge function that polls `/api/markets` server-side and
  emails/pushes when a coin crosses a price or RSI threshold
- **More indicators**: `lib/indicators.ts` is plain, dependency-free
  TypeScript — Bollinger Bands, SMA/EMA crossovers, or volume-weighted
  indicators can slot in the same way RSI/MACD did
- **Deploy**: this is a standard Next.js app — deploys as-is to Vercel,
  or anywhere that runs `next build && next start`

## Disclaimer

RSI/MACD readings describe historical price momentum, not predictions.
Nothing in this app is financial advice.
