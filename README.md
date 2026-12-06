# CryptoSense AI

A full-stack, multi-cryptocurrency market intelligence dashboard and technical analysis platform built with **Next.js 15**, **React 19**, **TypeScript**, **Tailwind CSS**, and **Recharts**. It tracks **35 cryptocurrencies** across 7 market sectors out of the box with server-computed technical indicators, 4-pillar AI scoring, real-time anomaly alerts, and a browser-local watchlist.

## Features

- **Market Dashboard (`/dashboard`)**
  - Global market overview cards: Total Market Cap, 24h Tracked Volume, BTC Dominance gauge, and Market Breadth gauge.
  - **Tracked-Market Signal Banner** summarizing 24h breadth and average return across tracked assets.
  - **AI Anomaly Real-Time Alerts Feed**: Filterable (`all`, `price`, `volume`, `volatility`, `sentiment`) anomaly detection stream with a detail modal explaining triggers, severity, RSI, volume baseline multipliers, and intraday spreads.
  - **Top Gainers & Losers** (24h), **Compact Watchlist Panel**, and a searchable **All Tracked Assets** table with sector category filters (`Majors`, `Layer 1`, `DeFi`, `AI & Data`, `Layer 2`, `Memes`, `Payments`).
- **Technical Analysis (`/analysis`)**
  - Switch between any of the 35 tracked assets and timeframes (`7D`, `30D`, `90D`, `1Y`).
  - **AI Intelligence Tab**: Overall AI Score (`0–100`), rating (`Exceptional` to `High Risk`), executive rationale, ML trend projection, and 4-pillar breakdown (Technical Analysis, Sentiment, ML Prediction, Risk-Safety) plus asset-specific anomaly alerts.
  - **Overview & Technical Analysis Tabs**: Interactive price chart with SMA (`20`, `50`, `200`) and Bollinger Bands (`20, 2`), Wilder's **RSI (14)** chart, **MACD (12, 26, 9)** histogram/signal chart, Momentum Outlook, Technical Consensus (`Strong Buy` to `Strong Sell`), and annualized volatility Risk Score.
  - **Support & Resistance Tab**: Pivot point calculations (`Pivot`, `R1–R3`, `S1–S3`).
- **Watchlist (`/watchlist`)**
  - Star/unstar coins from any table or analysis view; persisted locally in `localStorage` and synced across components.
- **Global Search & Notification Drawer**
  - Instant header search across coin names, symbols, and sectors with keyboard (`Enter`) navigation.
  - Real-time notification bell aggregating watchlist price/anomaly updates, whole-market cap & BTC dominance shifts, and global high-severity AI anomalies.
- **Settings (`/settings`)**
  - Displays engine status, all 35 tracked assets grouped by category, and local-storage privacy details.

## Tech Stack

- **Framework**: Next.js 15 (App Router) + React 19
- **Language**: TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`)
- **Styling**: Tailwind CSS
- **Charts & Icons**: Recharts, `lucide-react`

## Architecture & Data Engine

- **Standalone Local Market Engine (`lib/marketEngine.ts`)**: Generates deterministic, zero-latency market snapshots, inline SVG coin avatars, global stats, and historical price series for `/api/markets`, `/api/chart`, and `/api/global`.
- **Technical Indicators (`lib/indicators.ts`)**: Pure TypeScript implementations of EMA, SMA, Wilder's RSI, MACD, Bollinger Bands, Pivot Point Support/Resistance, Volatility Risk Score, Technical Consensus, and Momentum Outlook.
- **AI Intelligence (`lib/aiIntelligence.ts`)**: Computes the 4-pillar AI score, natural-language rationale, and multi-channel anomaly detection (`price`, `volume`, `volatility`, `sentiment`).
- **Optional CoinGecko Client (`lib/coingecko.ts`)**: Included alongside `.env.example` (`COINGECKO_API_KEY`) as a cached server-side client if you choose to wire the API routes to CoinGecko instead of the standalone local engine.

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) — it automatically redirects to `/dashboard`.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Run the production server |
| `npm run lint` | Run Next.js ESLint checks |

### Optional Environment Variables

If wiring `lib/coingecko.ts` into the API routes, copy `.env.example` to `.env.local` and optionally set a CoinGecko Demo API key:

```bash
cp .env.example .env.local
```

## Project Structure

```text
app/
  page.tsx                        Redirects to /dashboard
  layout.tsx, globals.css         Root layout, metadata, and Tailwind styles
  dashboard/page.tsx              Market dashboard route
  analysis/page.tsx               Per-asset technical & AI analysis route (?coin=bitcoin)
  watchlist/page.tsx              Browser-local watchlist route
  settings/page.tsx               Engine & tracked-assets overview route
  api/
    markets/route.ts              GET tracked coins, sparklines, AI scores, and anomalies
    chart/route.ts                GET price history, indicators, consensus, levels, and AI score
    global/route.ts               GET aggregate market cap, volume, and BTC dominance
components/
  Shell.tsx, Sidebar.tsx, AppTopBar.tsx     App shell, navigation, search, and notifications
  DashboardClient.tsx                       Dashboard view and polling
  AnalysisClient.tsx                        Multi-tab analysis view
  WatchlistClient.tsx, WatchlistPanel.tsx   Watchlist page and dashboard widget
  SettingsClient.tsx                        Settings page
  AIIntelligencePanel.tsx                   4-pillar AI score breakdown and anomalies
  AIAnomalyAlertsFeed.tsx, AIAnomalyModal.tsx
  AIScoreBadge.tsx, AISignalBanner.tsx
  PriceChart.tsx, RSIChart.tsx, MACDChart.tsx
  MarketTable.tsx, CoinChips.tsx, NotificationDrawer.tsx
  StatCard.tsx, Gauge.tsx, MiniSpark.tsx, ChangeBadge.tsx, Pulse.tsx, EmptyState.tsx
lib/
  coins.ts                        35 tracked cryptocurrencies across 7 categories
  marketEngine.ts                 Deterministic standalone market & chart generator
  indicators.ts                   RSI, EMA, SMA, MACD, Bollinger, Pivot, Risk, Consensus
  aiIntelligence.ts               4-pillar AI scoring and anomaly detection
  notifications.ts                Notification generator for watchlist, market cap, and anomalies
  coingecko.ts                    Optional cached CoinGecko API client
  watchlist.ts, useWatchlist.ts   localStorage-backed watchlist and reactive hook
  format.ts                       Currency, percentage, and compact number formatters
types/
  market.ts                       Shared TypeScript interfaces for API responses & UI
```

## Customizing Tracked Assets

Edit the `COINS` array in [lib/coins.ts](lib/coins.ts) to add, remove, or recategorize assets. The dashboard table, category filters, search bar, gainers/losers lists, and analysis coin picker all read from `COINS`.

## Disclaimer

This application is for educational and informational purposes only. Technical indicators, AI scores, and anomaly signals reflect historical/simulated price dynamics and do not constitute financial advice.
