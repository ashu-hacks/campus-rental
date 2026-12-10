# AGENTS.md — KLX (KL University Campus Marketplace)

Project context, architecture rules, and current roadmap for AI coding agents working on `campus-rental` (KLX).

## Project Overview
KLX is a peer-to-peer rental and buy/sell marketplace exclusively for KL University students.
- **Live Stack:** Next.js 16.4.6 (App Router, Turbopack), TypeScript, Tailwind CSS v4, Drizzle ORM, Neon Serverless PostgreSQL (`@neondatabase/serverless`), `bcryptjs`, and `jose`.
- **Companion Plan:** Web app is built first for project review; Android companion app will be generated later via Google AI Studio using the Stitch UI screens.

## Setup & Verification Commands
- **Start Dev Server:** `npm run dev` (runs on `http://localhost:3000`)
- **Production Build Check:** `npm run build` (run before pushing major changes to catch Next.js 16 prerender/type errors)
- **Push Schema Changes to Neon:** `npx drizzle-kit push`
- **Required Environment Variables (`.env` & Vercel):** `DATABASE_URL`, `JWT_SECRET` (never commit `.env`)

## Repository Layout
- `src/db/index.ts` — Neon PostgreSQL + Drizzle client connection
- `src/db/schema.ts` — Database enums (`contact_method`, `listing_type`, `transaction_type`, `listing_status`, `handoff_status`) and tables (`users`, `listings`, `handoffs`)
- `src/features/auth/session.ts` — JWT encryption/decryption (`klx_session` `httpOnly` cookie) and `getCurrentUser()`
- `src/features/auth/actions.ts` — Server Actions (`signupAction`, `loginAction`, `logoutAction`)
- `src/app/layout.tsx` & `src/app/globals.css` — Global fonts (`Plus Jakarta Sans`, `JetBrains Mono`) and Tailwind v4 `@theme inline` tokens
- `src/app/page.tsx` — Home route with `<Suspense>` session status check
- `src/app/signup/page.tsx` — Campus registration UI with flexible contact platform selector

## Domain & Security Rules (Do Not Violate)
1. **Campus Email Restriction:** Only `@kluniversity.in` email addresses are permitted during signup.
2. **Approval Lock (Privacy):** Owner contact handles (`contactHandle`) must NEVER be exposed publicly on the feed or item detail pages. Contact details unlock only after the owner approves a `REQUESTED` handoff (`status === 'APPROVED'`) upon inspecting the borrower's verified Name and `studentId`.
3. **Flexible Contact Choice:** Users choose one preferred platform (`WHATSAPP`, `TELEGRAM`, or `TEAMS`) and provide `contactHandle`; phone numbers are not mandatory.
4. **Password Security:** Never store plaintext passwords; always hash with `bcryptjs` into `users.passwordHash`.

## Framework & Code Conventions
- **Next.js 16 Dynamic Rendering:** Any Server Component calling `getCurrentUser()` or `cookies()` MUST be wrapped inside a `<Suspense fallback={...}>` boundary to avoid blocking prerender errors.
- **Server Actions Redirects:** Always invoke `redirect()` outside `try / catch` blocks (Next.js throws a special internal error to trigger redirects).
- **Styling Tokens (`globals.css`):** Use semantic theme classes instead of hardcoded hex codes:
  - Surfaces & Borders: `bg-surface` (`#FAF9F6`), `bg-surface-card` (`#FFFFFF`), `bg-surface-muted` (`#F4F0EB`), `border-outline` (`#E6E4DD`)
  - Brand & Status: `bg-primary` / `text-primary` (`#B91C1C`), `bg-primary-tint` (`#FF
