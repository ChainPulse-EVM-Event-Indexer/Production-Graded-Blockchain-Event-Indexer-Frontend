<p align="center">
  <img src="./public/chainpulse-logo.png" alt="ChainPulse Logo" width="120" style="border-radius: 20px;" />
</p>

<h1 align="center">ChainPulse — Production-Grade Blockchain Event Indexer Frontend</h1>

A modern, layman-friendly EVM blockchain explorer and live indexer telemetry dashboard built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, **`next-themes`** (Light & Dark mode), and **`lucide-react`**. It connects to the NestJS backend (`/api/v1`) on port `3000` and presents real-time block sync health, transfers, and smart contract event logs in an intuitive, easy-to-understand interface.

---

## Project Progress

**Overall Frontend Progress:** `2 / 2` Milestones Completed (`100%`)  
**Related Backend Repo:** `Production-Graded-Blockchain-Event-Indexer` (Milestones 1–8 + Multi-Chain Complete)

| Milestone | Focus | Status |
| :--- | :--- | :--- |
| **Milestone 9** | Foundation, Design System & Live Mission Control (`/`) | Completed |
| **Milestone 10** | Explorer Pages (Event Radar, Transfers & Blocks) | Completed |

---

## Tech Stack

- **Framework:** Next.js (App Router, TypeScript, `src/` directory) on port `3001`
- **Styling & Theme:** Tailwind CSS + CSS Variables + `next-themes` (Light & Dark theme toggle)
- **Data Fetching & Caching:** Typed `fetch` API client + TanStack React Query (`@tanstack/react-query`)
- **Icons:** `lucide-react`
- **Backend API:** NestJS REST API (`NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api/v1`)

---

## Local Setup & Running

### 1. Configure Environment Variables

Copy `.env.example` to `.env.local`:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api/v1
```

### 2. Install & Run

```bash
npm install
npm run dev
```

Frontend runs at `http://localhost:3001` (ensure the backend API is running on `http://localhost:3000`).

---

## Milestones & Task Tracker

> Updated on every milestone/commit to track completed work vs remaining scope.

### Milestone 9: Foundation, Design System & Live Mission Control (`/`)

#### 9.1 Project Scaffold & Config
- [x] Initialize Next.js (App Router, TypeScript, Tailwind CSS, ESLint, `src/` directory)
- [x] Configure `dev` and `start` scripts in `package.json` to run on port `3001`
- [x] Create `.env.local` and `.env.example` with `NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api/v1`
- [x] Install `next-themes` (Light/Dark theme) and `lucide-react` (icons)

#### 9.2 Types, API Client & Layman Formatters
- [x] Install `@tanstack/react-query` and configure `QueryClientProvider`
- [x] Create TypeScript interfaces in `src/types/` matching backend `/api/v1` responses (`SerializedBlock`, `SerializedTransaction`, `SerializedEventLog`, `CheckpointStatus`, `HealthStatus`, pagination)
- [x] Build centralized typed `fetch` client in `src/lib/api.ts` (query params builder, error normalization, `cache: 'no-store'` for live endpoints)
- [x] Build TanStack React Query hooks in `src/hooks/` (auto-polling for live dashboard, paginated explorer queries)
- [x] Build formatting & layman helpers in `src/lib/format.ts` (hash/address truncation, Wei → ETH, relative timestamps, block capacity %, known event signature hints like ERC-20 `Transfer` / `Approval`)

#### 9.3 Futuristic Theme Shell & Shared UI
- [x] Set up Light + Dark futuristic theme CSS variables (`globals.css` + `ThemeProvider`) and header Light/Dark toggle button
- [x] Build responsive Command Header: brand badge, live telemetry dot, DB & Queue health pills (`GET /api/v1/health`), navigation tabs (`Mission Control`, `Event Radar`, `Transfers & Calls`, `Block Stream`), and collapsible beginner Quick Guide bar
- [x] Build Global Smart Search Bar (Block `#` → `/blocks/[num]`, 66-char tx hash → `/transactions/[hash]`, 42-char address → `/logs?address=...`)
- [x] Build shared UI components (`CopyButton`, `StatusBadge`, `Pagination`, `Skeleton`, `EmptyState`, `ErrorBanner`)

#### 9.4 Live Mission Control Dashboard (`/`)
- [x] Build Sync Hero HUD (`GET /api/v1/blockchain/checkpoint`): animated sync bar, `lastProcessedBlock` vs `latestBlock`, `blocksBehind` badge, and Auto-Stream ON/OFF polling toggle
- [x] Build Visual Block-Chain Node Strip (linked recent blocks showing how blocks chain together)
- [x] Build 4 Telemetry KPI Cards (Latest Saved Block, Live Ethereum Tip, Sync Backlog, Reorg Safety Status)
- [x] Build Recent Verified Batches table (`GET /api/v1/blocks?limit=10`) with capacity bar, copyable hash, and block detail link

---

### Milestone 10: Explorer Pages (Event Radar, Transfers & Blocks)

#### 10.1 Event Radar — Smart Contract Events (`/logs`)
- [x] Build filter bar (`address`, `topic0`, `blockNumber`, `transactionHash`) synced with URL query params + Reset Filters
- [x] Build layman-readable Event Receipt Cards: Contract badge, plain-English event label, 3-step visual flow (`Smart Contract → Sender/Topic1 → Receiver/Topic2`), and expandable Developer Console (raw `topic0..topic3` + hex `data`)
- [x] Wire pagination (`offset` / `limit`) to `GET /api/v1/logs` with loading skeletons and empty states

#### 10.2 Transfers & Actions (`/transactions` & `/transactions/[hash]`)
- [x] Build `/transactions` list with `from`, `to`, `address`, `blockNumber` filters + pagination (`GET /api/v1/transactions`)
- [x] Add plain-English action badges (`ETH Transfer` vs `App Interaction`) and clear ETH value formatting
- [x] Build `/transactions/[hash]` detail view (`GET /api/v1/transactions/:hash`): plain-English summary, block link, expandable gas/fee details, and emitted Event Logs list

#### 10.3 Block Stream (`/blocks` & `/blocks/[blockNumber]`)
- [x] Build `/blocks` paginated canonical blocks list (`GET /api/v1/blocks`)
- [x] Build `/blocks/[blockNumber]` detail page (`GET /api/v1/blocks/:blockNumber`): batch summary (tx count, event count, % capacity), clickable `parentHash` + expandable technical metadata, and block Transactions + Event Logs views

#### 10.4 Polish & End-to-End Verification
- [x] Verify Light & Dark themes + Mobile (`360px`) and Desktop responsiveness
- [x] Verify `npm run lint`, `npx tsc --noEmit`, and `npm run build` pass cleanly
- [x] Test end-to-end against live NestJS backend (`localhost:3000/api/v1`) and mark completed milestones `[x]`
- [x] Add multi-chain network switcher (`ChainSwitcher`), `ChainProvider`, and Active Networks overview cards (`/blockchain/chains`, `/blockchain/checkpoints`)
- [x] Add ChainPulse logo, favicon, full-width HUD layout polish, and 4s live auto-polling across dashboard and explorer page 1 views
