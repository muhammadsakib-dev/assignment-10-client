# PixelMart — Digital Product Marketplace (Frontend Client)

A full-stack, multi-vendor digital product marketplace where independent creators sell templates, UI kits, source code, graphics, illustrations, and e-books while buyers discover, purchase, review, and securely download verified assets.

| Resource | Link |
|---|---|
| **Live Frontend URL** | [https://assignment-10-client-sigma.vercel.app](https://assignment-10-client-sigma.vercel.app) |
| **Live Backend API** | [https://assignment-10-server-chi-sage.vercel.app](https://assignment-10-server-chi-sage.vercel.app) |
| **Client Repository** | [muhammadsakib-dev/assignment-10-client](https://github.com/muhammadsakib-dev/assignment-10-client) |
| **Server Repository** | [muhammadsakib-dev/assignment-10-server](https://github.com/muhammadsakib-dev/assignment-10-server) |

---

## Overview & Purpose

This repository contains the independent **Next.js 16 (App Router) + TypeScript** frontend client for **PixelMart** (Assignment-10). It deploys separately from the Express 5 REST API backend and keeps **all secrets, database credentials, and API base URLs strictly server-side** (zero `NEXT_PUBLIC_` configuration keys).

### Architecture & Request Flow

```text
Browser (Next.js UI + React Query + Zustand)
  │
  ├── /api/auth/[...all]      → Better Auth (MongoDB Adapter, EdDSA/Ed25519 JWT + JWKS)
  ├── /api/upload/avatar      → Magic-byte validated image upload → Cloudinary
  ├── /api/upload/product-image → Seller/Admin RBAC thumbnail upload → Cloudinary
  └── /api/v1/[...path]       → Server-only BFF Proxy (mints & attaches Bearer JWT)
                                  │
                                  ▼
                    Express 5 REST API (server/)
                      ├── MongoDB Atlas (6 collections + aggregations + indexes)
                      ├── Google Drive API v3 (Private Vault — auto-deletes rejected assets)
                      ├── Stripe Hosted Checkout (USD, server-verified)
                      ├── SSLCommerz Bangladesh (bKash, Nagad, Rocket, BD Cards · BDT)
                      └── Google Gemini AI (structured & SSE streaming recommendations)
```

---

## Key Features

### Public Marketplace Experience
- **Editorial Storefront (`/`):** 8 cohesive sections — Hero with live asset preview & reusable search, Category Browse, Featured Products (6 approved assets), Trending Products, Why Choose PixelMart, Featured Creators, dynamic Customer Reviews, and How It Works — animated smoothly with `framer-motion`.
- **Unified Live Search (`MarketplaceSearch`):** Shared across the Hero banner, Desktop Navbar, Mobile Drawer, and Explore page with debounced database-backed autocomplete suggestions.
- **Explore Products (`/explore`):** Combined server-side search (`name`, `description`, `tags`), filters (`category`, `minPrice`, `maxPrice`, `minRating`, `fileType`), sorting (*Price Low–High*, *Price High–Low*, *Recently Added*, *Best Selling*), and backend pagination synced to URL query parameters.
- **Product Details (`/products/[id]`):** Multi-image gallery, regular/discount pricing, technical file specs, creator storefront link, related assets, Wishlist toggle, Cart/Buy Now flow, and verified buyer reviews (1 review per purchased product; edit/delete own; sellers blocked from self-review).
- **Creator Storefronts & Info Pages:** `/creators/[id]`, guest-friendly `/become-a-seller` (benefits + 3-step onboarding + sign-in/register CTAs for guests, application form & status tracker for Buyers), `/about`, `/contact`, `/privacy`, `/terms`, `/unauthorized`, `not-found.tsx`, `loading.tsx`, and `error.tsx`.

### Authentication & Role-Based Access Control (RBAC)
- **Better Auth + MongoDB Adapter + JWT (`EdDSA / Ed25519`):** Persistent sessions across browser reloads, password rules (min 6 chars, uppercase & lowercase required), profile photo URL or Cloudinary magic-byte-validated upload, and optional Google OAuth. Email verification and forgot-password flows are intentionally omitted per assignment specification.
- **Split-Panel Auth (`/login`, `/register`):** Animated transition between Login and Registration, including a **"Sign up to become a Seller"** switch requiring store details and a Portfolio URL.
- **Strict 3-Role Access (`buyer`, `seller`, `admin`):** All new signups default to `buyer`. `src/proxy.ts` performs optimistic cookie checks on private routes (`/dashboard/*`, `/checkout/*`, `/payment/*`, `/profile/*`) so reloads never falsely redirect authenticated users to Login, while Server Components and the Express API enforce live role and `accountStatus` verification.

### Dedicated Role Dashboards (100% Real Database Data)
- **Buyer (`/dashboard/buyer`):** Overview KPIs, `/purchases` (paginated order history table with payment & order statuses, Order Details & Transaction Info sheet, and authorized private downloads), `/reviews` (create/edit/delete verified reviews), `/wishlist` (saved items), and `/profile`.
- **Seller (`/dashboard/seller`):** Overview with Recharts analytics, `/products/add` (private file upload routed through `/api/v1/[...path]`), `/products` (status tracking, Admin rejection reasons, edit sheet, archive/delete), `/sales`, `/earnings` (90% seller net / 10% platform commission), `/reviews` (read-only + filters), and `/profile` (profile editor, Seller Verification badge requests, and live approved product listings preview).
- **Admin (`/dashboard/admin`):** Overview with Recharts charts (monthly revenue, user registrations, category distribution), `/users` (role change, block/unblock with self-demotion & last-active-Admin safeguards), `/sellers` (applications & verification reviews), `/products` (approve, reject with required reason, archive, delete), `/orders`, `/payments`, `/reviews` (moderation with required reason), and `/profile`.

### Payments, Streaming AI & Security
- **Dedicated Payment Selection Phase (`/payment`) & Dual-Gateway Payments (Stripe + SSLCommerz):** Order review (`/checkout`), `CartDrawer`, and `ProductOrderSheet` (Buy Now) route buyers to the dedicated protected `/payment` page (supporting both cart orders and `?productId=...` direct purchases) where buyers select **Stripe (International Cards · USD)** or **SSLCommerz (bKash, Nagad, Rocket & BD Cards · BDT)** using live authenticated gateway status (`GET /api/payments/gateways`). `/payment/success` verifies both gateways server-side and unlocks downloads; `/payment/failed` and `/payment/cancelled` provide clear recovery flows.
- **Live Streaming AI Discovery Assistant:** Global floating `AiDiscoveryWidget` powered by Server-Sent Events (`useAiChatStream` + `lib/03-api/ai-stream.ts`) calling the backend Gemini AI streaming endpoint with clickable product cards and graceful abort/error states.
- **Hardened Security Headers & Proxy (`next.config.ts`, `/api/v1/[...path]`):** `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, production `Strict-Transport-Security`, allowlisted `images.remotePatterns` (extensible via `ALLOWED_IMAGE_HOSTS`), database-backed Better Auth brute-force rate limiting, and HMAC-signed client-IP forwarding to Express.

---

## Role-Based Route Access Matrix

| Route Group | Guest | Buyer | Seller | Admin | Blocked |
|---|:---:|:---:|:---:|:---:|:---:|
| Public (`/`, `/explore`, `/products/[id]`, `/creators/[id]`, `/become-a-seller`, `/about`, `/contact`, `/privacy`, `/terms`) | ✅ | ✅ | ✅ | ✅ | ✅ *(public view only)* |
| `/checkout`, `/payment`, `/payment/success` | Login redirect | ✅ | Role notice / restricted | Role notice / restricted | `/unauthorized?reason=blocked` |
| `/dashboard/buyer/*` | Login redirect | ✅ | `/unauthorized` | `/unauthorized` | `/unauthorized?reason=blocked` |
| `/dashboard/seller/*` | Login redirect | `/unauthorized` | ✅ | `/unauthorized` | `/unauthorized?reason=blocked` |
| `/dashboard/admin/*` | Login redirect | `/unauthorized` | `/unauthorized` | ✅ | `/unauthorized?reason=blocked` |
| `/dashboard`, `/profile` | Login redirect | Redirects to buyer | Redirects to seller | Redirects to admin | `/unauthorized?reason=blocked` |

---

## Mandatory Challenges Coverage (Client Side)

| Challenge | Implementation in `client/` |
|---|---|
| **1. Server-Side Search, Filtering & Sorting** | `ExploreClient.tsx` + `explore.filters.ts` sync keyword, category, price range, rating, file type, and sort directly with URL query params and `/api/products`. |
| **2. Backend Pagination** | `ExplorePagination.tsx` (`/explore`) plus paginated tables/lists across Buyer Purchases and Seller/Admin dashboards consume `{ totalCount, currentPage, totalPages, pageSize }`. |
| **3. MongoDB Aggregation & Indexes** | Buyer, Seller, and Admin overview KPIs & Recharts charts render live aggregated metrics returned by Express (zero hardcoded/dummy stats). |
| **4. JWT Verification & RBAC Middleware** | `/api/v1/[...path]/route.ts` and `src/lib/03-api/server-api.ts` mint short-lived Better Auth `EdDSA` JWTs server-side and send `Authorization: Bearer <jwt>` to Express on every API call. |

---

## Tech Stack & npm Packages

### Dependencies

| Package | Version | Purpose |
|---|---|---|
| `next` | `16.5.1` | React full-stack framework with App Router and Server Components |
| `react` / `react-dom` | `19.3.1` | Core UI rendering library |
| `better-auth` | `^1.7.30` | Authentication, sessions, Google OAuth, and JWT/JWKS issuance |
| `mongodb` | `^7.10.0` | MongoDB driver adapter used by Better Auth |
| `@tanstack/react-query` | `^5.108.7` | Server-state fetching, caching, mutations, and invalidation |
| `zustand` | `^5.1.0` | Client-side global UI state (cart, drawer, theme) |
| `react-hook-form` | `^7.93.0` | Structured form state and submission handling |
| `@hookform/resolvers` | `^7.0.21` | Zod resolver integration for React Hook Form |
| `zod` | `^4.6.7` | Schema validation and inferred TypeScript types |
| `framer-motion` | `^15.0.3` | Viewport-enter transitions and subtle hover interactions |
| `recharts` | `^3.8.0` | Responsive Seller and Admin analytics charts |
| `lucide-react` | `^1.92.0` | SVG icon system |
| `sonner` | `^2.0.8` | Toast notifications |
| `shadcn` / `@shadcn/react` | `^4.24.1` / `^0.3.1` | Accessible UI component system |
| `@base-ui/react` | `^1.9.0` | Unstyled accessible UI primitives |
| `class-variance-authority` | `^0.7.1` | Variant-driven component styling |
| `cn` | `^0.5.2` | Conditional class name utility |
| `cmdk` | `^1.1.1` | Command/search UI primitives |
| `date-fns` | `^4.4.0` | Date formatting utilities |
| `embla-carousel-react` | `^8.6.0` | Carousel primitives |
| `input-otp` | `^1.5.0` | OTP input primitives |
| `react-day-picker` | `^10.0.3` | Date picker primitives |
| `react-resizable-panels` | `^4.27.4` | Resizable panel primitives |
| `shiki` | `^4.6.1` | Syntax highlighting support |
| `tw-animate-css` | `^1.5.0` | Tailwind CSS animation utilities |

### DevDependencies

| Package | Version | Purpose |
|---|---|---|
| `tailwindcss` / `@tailwindcss/turbopack` | `4.3.3` | Utility-first CSS framework (v4) |
| `typescript` | `^5` | Strict static type checking |
| `@biomejs/biome` | `2.4.2` | Fast linter and code formatter |
| `babel-plugin-react-compiler` | `1.0.0` | React Compiler optimization plugin |
| `@types/node` | `^20` | Node.js TypeScript definitions |
| `@types/react` / `@types/react-dom` | `^19` | React 19 TypeScript definitions |

---

## Project Structure

```text
client/
├── next.config.ts                  # Image config, React Compiler & security headers
├── package.json
└── src/
    ├── proxy.ts                    # Reload-safe cookie guard for protected routes
    ├── app/
    │   ├── (auth)/                 # Split-panel /login and /register
    │   ├── (info)/                 # Static public pages: /about, /contact, /privacy, /terms, /unauthorized
    │   ├── api/
    │   │   ├── auth/[...all]/      # Better Auth handler
    │   │   ├── upload/avatar/      # Magic-byte validated Cloudinary avatar upload
    │   │   ├── upload/product-image/ # Seller/Admin RBAC Cloudinary thumbnail upload
    │   │   └── v1/[...path]/       # Streaming BFF proxy attaching EdDSA JWT server-side
    │   ├── dashboard/
    │   │   ├── buyer/              # Overview, components/, purchases, reviews, wishlist, profile
    │   │   ├── seller/             # Overview, components/, add product, products, sales, earnings, reviews, profile
    │   │   └── admin/              # Overview, components/, users, sellers, products, orders, payments, reviews, profile
    │   ├── creators/[id]/          # Public creator storefront
    │   ├── explore/                # URL-synced search, filter, sort & pagination
    │   ├── products/[id]/          # Product details & numbered components/ (01-gallery..04-reviews)
    │   ├── checkout/               # Protected checkout order review
    │   ├── payment/                # Dedicated payment selection (/payment) + success, failed, cancelled
    │   ├── become-a-seller/        # Public benefits/onboarding & Buyer application form
    │   └── profile/                # Role-aware profile redirect
    ├── components/
    │   ├── ui/                     # shadcn/ui primitives
    │   ├── providers/              # AppProviders (React Query, Motion, Toaster)
    │   ├── motion/                 # MotionReveal, MotionStagger
    │   ├── shared/                 # 01-navigation/, 02-search/, 03-commerce/, 04-ai-discovery/, 05-common/
    │   ├── auth/                   # 01-layout/, 02-fields/, 03-actions/
    │   ├── home/                   # 01-hero/, 02-catalog/, 03-trust/
    │   └── dashboard/              # 01-layout/, 02-profile/
    ├── hooks/                      # use-debounced-value.ts, use-ai-chat-stream.ts
    ├── lib/                        # 01-config/, 02-auth/, 03-api/, 04-media/, 05-motion/, 06-validations/
    ├── stores/                     # cart.store.ts, theme.store.ts
    └── types/                      # Self-contained frontend TypeScript domain types
```

---

## Environment Variables Setup

Create `client/.env` using the minimal production-ready set below. During local development (`npm run dev`), `src/lib/01-config/env.ts` automatically resolves `APP_URL` to `http://localhost:3000`, `API_URL` to `http://localhost:5000/api`, and derives `BETTER_AUTH_URL` from `APP_URL` — so you never need duplicate Dev/Prod blocks. All variables remain strictly server-only (zero `NEXT_PUBLIC_` keys).

```env
# Core (Required)
APP_URL=https://assignment-10-client-sigma.vercel.app
API_URL=https://assignment-10-server-chi-sage.vercel.app/api
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/pixelmart?retryWrites=true&w=majority
BETTER_AUTH_SECRET=your_better_auth_secret_min_32_chars_matching_server

# Optional Integrations
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name>
```

---

## Getting Started & Scripts

### Prerequisites
- **Node.js** `20+` and **npm**
- **MongoDB** cluster (Atlas or local) shared with `server/`
- Running **PixelMart Backend API** (`API_URL`)

### Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure client/.env (see Environment Variables Setup above)

# 3. Start the development server
npm run dev
```

### Available Scripts

| Script | Command | Description |
|---|---|---|
| `dev` | `next dev` | Start Next.js development server on port 3000 |
| `build` | `next build` | Build production bundle |
| `start` | `next start` | Start production server |
| `typecheck` | `tsc --noEmit` | Run strict TypeScript type checks without emitting files |
| `lint` | `biome check` | Run Biome lint & formatting checks |
| `format` | `biome format --write` | Auto-format source files with Biome |

---

## Production Deployment Checklist (Vercel)

1. Set all Production environment variables in **Vercel Project Settings** (no trailing slash needed; URLs are normalized automatically).
2. Ensure `BETTER_AUTH_SECRET` and `MONGODB_URI` match the Express backend **exactly** so `EdDSA` JWT issuance and fallback `jwks` verification stay seamless.
3. Point `API_URL` to your deployed backend `/api` URL (e.g., `https://assignment-10-server-chi-sage.vercel.app/api`).
4. Add your deployed frontend HTTPS origin to `CLIENT_URL` on the backend server to prevent CORS errors.
5. Add `https://<your-frontend-domain>/api/auth/callback/google` to **Authorized redirect URIs** in Google Cloud Console (if Google OAuth is enabled).
6. Verify zero console/network errors, private route reloads (no unwanted `/login` redirects), and end-to-end Buyer/Seller/Admin flows after deploy.
