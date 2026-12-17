# PixelMart — Digital Product Marketplace (Frontend Client)

**Live URL:** `https://your-pixelmart-client.vercel.app` *(replace after production deployment)*  
**Backend Repository:** [assignment-10-server](https://github.com/muhammadsakib-dev/assignment-10-server)  
**Client Repository:** [assignment-10-client](https://github.com/muhammadsakib-dev/assignment-10-client)

---

## Overview & Purpose

**PixelMart** is a full-stack, multi-vendor digital product marketplace where independent creators publish and sell digital assets—including website templates, UI kits, source-code packages, graphics, illustrations, and e-books—while customers discover, purchase, review, and securely download verified assets.

This repository contains the **Next.js 16 (App Router) + TypeScript** frontend client deployed independently from the Express API backend. All environment secrets, database credentials, and API endpoints stay strictly server-side without exposing `NEXT_PUBLIC_` configuration keys.

---

## Key Features

### Public Marketplace Experience
- **Editorial Storefront (`/`):** Features a marketplace Hero with asset showcase, unified live-suggest search bar, active category browsing, Featured Products (6 approved items), Trending Products, Why Choose PixelMart, Featured Creators, dynamic Customer Reviews, and How It Works—animated smoothly with `framer-motion` viewport transitions and subtle hover effects.
- **Unified Live Search (`MarketplaceSearch`):** Reusable search component shared across the Hero banner, Desktop Navbar, Mobile Drawer, and Explore Products page with instant database-backed product suggestions.
- **Explore Products (`/explore`):** Server-side search, category, min/max price, rating, and file-type filtering paired with backend sorting (*Price Low–High*, *Price High–Low*, *Recently Added*, *Best Selling*) and 6-per-page pagination synced to URL query parameters.
- **Product Details (`/products/[id]`):** Gallery preview, pricing and discount breakdown, technical specifications, creator storefront link, related assets, wishlist toggle, Cart/Buy Now flow, and verified buyer reviews.
- **Creator Storefronts & Informational Pages:** Public creator profiles (`/creators/[id]`), `/become-a-seller`, `/about`, `/contact`, `/privacy`, `/terms`, plus `/unauthorized`, `loading.tsx`, `error.tsx`, and `not-found.tsx`.

### Authentication & Role-Based Access Control (RBAC)
- **Better Auth + MongoDB Adapter + JWT (`EdDSA / Ed25519`):** Persistent session handling across page reloads, password validation (minimum 6 characters with uppercase and lowercase), profile photo URL or magic-byte-validated image upload, and optional Google OAuth.
- **Buyer & Seller Password Recovery (`/forgot-password`, `/reset-password`):** Self-service Better Auth password reset strictly scoped to active `buyer` and `seller` accounts (Admin and blocked accounts are blocked server-side at both token creation and submission), complete with 15-minute single-use tokens, session revocation on reset, and local development terminal/UI preview.
- **Split-Panel Auth Flow (`/login`, `/register`):** Animated transition between Login and Registration, including a **"Sign up to become a Seller"** switch requiring a Portfolio URL for Admin review.
- **Strict 3-Role Model (`buyer`, `seller`, `admin`):** All new users default to `buyer`; role-aware navigation, `/dashboard` redirect routing, route-level protection in `src/proxy.ts`, and server-side verification protect every private route.

### Dedicated Role Dashboards
- **Buyer Dashboard (`/dashboard/buyer`):** Real-time purchase KPIs, recent orders & downloads, My Purchases with authorized file downloads, My Reviews (create, update, delete verified reviews), Saved Wishlist *(Optional Feature 1)*, and Profile settings.
- **Seller Dashboard (`/dashboard/seller`):** Overview metrics with monthly Recharts charts, Add Product (private digital asset upload routed through `/api/v1/[...path]`), My Products (with Admin rejection reasons, edit sheet, archive/delete), Sales ledger, Earnings breakdown (90% creator / 10% platform commission), Customer Reviews with filters, and Seller Profile with Seller Verification badge requests *(Optional Feature 4)*.
- **Admin Dashboard (`/dashboard/admin`):** Platform Overview with Recharts analytics (monthly revenue, user registrations, category distribution), User Management (role changes, block/unblock with self-demotion & last-active-Admin safeguards), Seller Applications & Verification review, Product Moderation (approve, reject with reason, archive, delete), Order Management, Payment Management, Review Moderation, and Admin Profile.

### Security, Payments & AI Discovery
- **Server-Only BFF Proxy (`/api/v1/[...path]`):** Streams JSON and multipart uploads between the Next.js server and Express backend while attaching short-lived Better Auth JWTs server-side.
- **AI Discovery Assistant:** Global floating assistant (`AiDiscoveryWidget`) connecting to the backend AI recommendations endpoint.
- **Checkout & Payment Result Routes:** Cart drawer (`CartDrawer`), order summary modal, and `/payment/success`, `/payment/failed`, and `/payment/cancelled` status routes integrated with Stripe verification hooks.
- **Security Headers & Upload Validation:** Strict response headers in `next.config.ts` (`X-Frame-Options`, `X-Content-Type-Options`, CSP/Referrer policies) and magic-byte image checking in `/api/upload/avatar`.

---

## Tech Stack & npm Packages

### Dependencies

| Package | Version | Purpose |
|---|---|---|
| `next` | `16.5.1` | React full-stack framework with App Router and Server Components |
| `react` / `react-dom` | `19.3.1` | Core UI rendering library |
| `better-auth` | `^1.7.30` | Session management, authentication, OAuth, and JWT/JWKS issuance |
| `mongodb` | `^7.10.0` | MongoDB driver adapter used by Better Auth |
| `@tanstack/react-query` | `^5.108.7` | Asynchronous server-state caching, mutations, and invalidation |
| `zustand` | `^5.1.0` | Lightweight client-side global state (cart, UI drawers) |
| `react-hook-form` | `^7.93.0` | Form state management and submission lifecycle |
| `@hookform/resolvers` | `^7.0.21` | Zod schema resolver integration for React Hook Form |
| `zod` | `^4.6.7` | Schema validation and TypeScript type inference (forms & env) |
| `framer-motion` | `^15.0.3` | Viewport reveal transitions and micro-interactions |
| `recharts` | `^3.8.0` | Responsive Seller and Admin dashboard analytics charts |
| `lucide-react` | `^1.92.0` | Crisp SVG icon system |
| `sonner` | `^2.0.8` | Toast notifications across auth, forms, and mutations |
| `shadcn` / `@shadcn/react` | `^4.24.1` / `^0.3.1` | Accessible UI component system |
| `@base-ui/react` | `^1.9.0` | Unstyled accessible UI primitives |
| `class-variance-authority` | `^0.7.1` | Variant-driven component styling utilities |
| `cn` | `^0.5.2` | Conditional class name helper |
| `cmdk` | `^1.1.1` | Command/search UI primitives |
| `date-fns` | `^4.4.0` | Date formatting utilities |
| `embla-carousel-react` | `^8.6.0` | Touch-friendly carousel support |
| `input-otp` | `^1.5.0` | OTP/code input primitives |
| `react-day-picker` | `^10.0.3` | Date picker component primitives |
| `react-resizable-panels` | `^4.27.4` | Resizable layout panels |
| `shiki` | `^4.6.1` | Syntax highlighting support |
| `tw-animate-css` | `^1.5.0` | Tailwind CSS animation utilities |

### DevDependencies

| Package | Version | Purpose |
|---|---|---|
| `tailwindcss` / `@tailwindcss/turbopack` | `4.3.3` | Utility-first CSS framework (v4) |
| `typescript` | `^5` | Static type checking across application code |
| `@biomejs/biome` | `2.4.2` | Fast linter and code formatter |
| `babel-plugin-react-compiler` | `1.0.0` | React Compiler optimization plugin |
| `@types/node` | `^20` | Node.js TypeScript definitions |
| `@types/react` / `@types/react-dom` | `^19` | React 19 TypeScript definitions |

---

## Project Structure

```text
client/
├── next.config.ts              # Image config, React Compiler & security headers
├── package.json
└── src/
    ├── proxy.ts                # Cookie-based route guard for protected routes
    ├── app/
    │   ├── (auth)/             # Split-panel /login, /register, /forgot-password, /reset-password
    │   ├── api/
    │   │   ├── auth/[...all]/  # Better Auth handler
    │   │   ├── password-reset/ # Rate-limited forgot-password endpoint
    │   │   ├── upload/avatar/  # Authenticated image upload endpoint
    │   │   └── v1/[...path]/   # Streaming BFF proxy attaching JWT server-side
    │   ├── dashboard/
    │   │   ├── buyer/          # Overview, purchases, reviews, wishlist, profile
    │   │   ├── seller/         # Overview, add product, products, sales, earnings, reviews, profile
    │   │   └── admin/          # Overview, users, sellers, products, orders, payments, reviews, profile
    │   ├── creators/[id]/      # Public creator storefront
    │   ├── explore/            # Filterable, sortable, paginated product catalog
    │   ├── products/[id]/      # Product details, cart, and verified reviews
    │   ├── payment/            # success, failed, cancelled pages
    │   ├── become-a-seller/    # Seller application workflow
    │   └── about | contact | privacy | terms | unauthorized | profile
    ├── components/             # Shared UI, Navbar, Footer, Home sections, Dashboard & AI widget
    ├── hooks/                  # Custom React hooks
    ├── lib/                    # env.ts, auth.ts, mongodb.ts, api.ts, server-api.ts, validations.ts
    ├── stores/                 # Zustand client stores
    └── types/                  # Self-contained frontend TypeScript domain types
```

---

## Environment Variables Setup

Create `client/.env` using safe placeholders below. All variables in `client/src/lib/env.ts` are strictly server-only (no `NEXT_PUBLIC_` keys are used). Keep the **Production** section commented out during local development.

```env
# ==========================================
# Development
# ==========================================
APP_URL=http://localhost:3000
API_URL=http://localhost:5000/api
BETTER_AUTH_URL=http://localhost:3000
BETTER_AUTH_SECRET=your_dev_better_auth_secret_min_32_chars
MONGODB_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/<database>?retryWrites=true&w=majority

# Optional Integrations (Leave placeholder or blank to skip locally)
GOOGLE_CLIENT_ID=your_dev_google_client_id
GOOGLE_CLIENT_SECRET=your_dev_google_client_secret
CLOUDINARY_URL=your_dev_cloudinary_url

# ==========================================
# Production (Uncomment and set on deployment)
# ==========================================
# APP_URL=https://your-pixelmart-client.vercel.app
# API_URL=https://your-pixelmart-api.onrender.com/api
# BETTER_AUTH_URL=https://your-pixelmart-client.vercel.app
# BETTER_AUTH_SECRET=your_prod_better_auth_secret_min_32_chars_matching_server
# MONGODB_URI=mongodb+srv://<prod_user>:<prod_password>@<prod_cluster>.mongodb.net/<prod_db>?retryWrites=true&w=majority
# GOOGLE_CLIENT_ID=your_prod_google_client_id
# GOOGLE_CLIENT_SECRET=your_prod_google_client_secret
# CLOUDINARY_URL=cloudinary://<api_key>:<api_secret>@<cloud_name>
```

---

## Getting Started & Scripts

### Prerequisites
- **Node.js** `20+` and **npm**
- Running **MongoDB** instance (Atlas or local)
- Running **PixelMart Backend Server** (`API_URL`)

### Local Setup

```bash
# 1. Install dependencies
npm install

# 2. Configure environment variables in client/.env (see section above)

# 3. Run the development server
npm run dev
```

### Available Scripts

| Script | Command | Description |
|---|---|---|
| `dev` | `next dev` | Start Next.js development server on port 3000 |
| `build` | `next build` | Build production bundle |
| `start` | `next start` | Start production server |
| `lint` | `biome check` | Run Biome lint & formatting checks |
| `format` | `biome format --write` | Auto-format files with Biome |

---

## Production Deployment Notes

1. Ensure `BETTER_AUTH_SECRET` matches the exact secret configured in `server/.env` so EdDSA/JWT sessions and JWKS verification succeed seamlessly.
2. Set `APP_URL` and `BETTER_AUTH_URL` to your deployed **HTTPS** frontend domain, and ensure `API_URL` points to your deployed Express backend `/api` base path.
3. Add your deployed frontend domain to `CLIENT_URL` on the backend server so CORS allows credentialed requests without errors.
