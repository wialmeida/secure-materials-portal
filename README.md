# Secure Materials Portal

Secure full-stack portal for centralized material distribution, authentication, Google Drive integration and signed SSO workflows.

*Production Application · Full-Stack · Secure Integrations · Portfolio Edition · End-to-End Development*

[![CI](https://github.com/wialmeida/secure-materials-portal/actions/workflows/ci.yml/badge.svg)](https://github.com/wialmeida/secure-materials-portal/actions/workflows/ci.yml)

## Overview

Secure Materials Portal is a web application that centralizes access to a company's brand and product materials — presentations, institutional documents and "current template" files — behind authentication and role-based access control. Instead of materials scattered across shared drives, email threads and outdated links, the portal gives every authorized user a single, predictable place to browse and download the correct, current version of each file.

The application is built on Next.js (App Router) with TypeScript end-to-end, PostgreSQL as the system of record, and a read-only integration with Google Drive as the actual file store — the portal itself never hosts binary files. It implements two authentication paths (password login and a signed single sign-on handoff from an external application), a role-based authorization layer, and a download boundary that streams files through the server rather than exposing Drive links or credentials to the browser.

This repository is the sanitized portfolio edition of that application — see [Portfolio Edition](#portfolio-edition) below.

## The Problem

Before a system like this exists, material distribution tends to accumulate a familiar set of problems:

- **Fragmentation.** Presentations and templates live in different Drive folders, personal accounts or email attachments, with no single entry point.
- **Version ambiguity.** Without an explicit "current version" pointer, users end up downloading outdated templates or duplicating files (`final_v2_REAL.pptx`).
- **Uncontrolled access.** Sharing a Drive folder link is all-or-nothing — there's no lightweight way to gate access by role or require a login.
- **Disconnected authentication.** When materials are consumed from another internal application, a second manual login is friction that a signed handoff can remove — but only if implemented safely (signed, time-boxed, single-use).

## The Solution

The portal centralizes:

- **Material discovery** — materials organized by brand and category/product, backed by a small relational data model rather than a folder tree.
- **Access control** — every route except login, registration and the SSO entry point requires an authenticated session, enforced centrally.
- **Version control (current-pointer style)** — each brand/category has an explicit "current template" file set by an administrator, so there's never ambiguity about which file is current.
- **Downloads** — files are streamed through the server, which resolves authorization and Drive access before any bytes reach the browser.
- **Authentication** — a traditional email/password flow, or a signed handoff from a trusted external application.
- **Integrations** — a single, narrowly-scoped Google Drive integration (read-only) is the only place the app talks to an external file store.
- **Administration** — a small `/admin` area lets administrators point each brand/category at the right Drive folder and file.

## My Contribution

I designed and built this application end-to-end as a solo developer: architecture, frontend (React 19, Tailwind), backend (Server Actions and Route Handlers), the database schema and migrations (Prisma + PostgreSQL), authentication and authorization, the Google Drive integration (service-account auth, read-only scoping, PEM key handling, listing/export/streaming), the signed SSO handoff (token design, HMAC verification, replay protection), the admin tooling, and the containerized deployment configuration.

## Key Features

### Material Management
Materials are organized by brand and category/product. Each category maps to a Drive folder (browsable materials) and, optionally, a single "current template" file.

### Authentication & Authorization
Email/password login (bcrypt-hashed passwords) and a signed SSO handoff both terminate in the same session mechanism. A `USER`/`ADMIN` role gates the administration area and its server actions.

### Google Drive Integration
A Google service account with **read-only** access lists and streams files on the app's behalf. Native Google Docs/Sheets/Slides are transparently exported to Office-compatible formats on download.

### Secure Downloads
Every download goes through a server-side route that resolves the target file, streams it from Drive, and returns it with correct headers — the browser never receives a direct Drive URL or credential.

### Signed SSO
A second application can hand off an already-authenticated user into this portal via a short-lived, HMAC-signed token, without re-entering credentials.

### Replay Protection
Every SSO token carries a unique identifier that can be consumed exactly once, enforced atomically at the database level.

### Administration
An `/admin` area (restricted to `ADMIN`) lets administrators configure, per brand/category, which Drive folder and file are currently active — by pasting a Drive share link.

### Version Management
"Current version" is modeled explicitly as a pointer (`driveModeloFileId`) an administrator sets, rather than inferred from file naming or folder contents.

## Architecture

```mermaid
flowchart TD
    U[Browser] --> P["Proxy / Middleware<br/>(centralized access control)"]

    P -- public path --> A["Auth.js<br/>Credentials + SSO providers"]
    P -- protected path, session required --> App["App Router<br/>Pages & Server Actions"]

    Ext["External application<br/>(already-authenticated user)"] -- "signed JWT handoff (HMAC-SHA256, 60s TTL)" --> SSO["/sso route handler"]
    SSO --> A

    A --> DB[(PostgreSQL)]
    App --> DB
    App -- read-only, service account --> Drive["Google Drive API"]
    App -- streamed download --> U
```

The proxy intercepts every request; only login, registration, the SSO entry point and the Auth.js internal routes are public. Everything else — including every download route and the admin area — requires an active session, checked in one place instead of being re-implemented per route.

## Tech Stack

| Area | Technologies |
| --- | --- |
| Language | TypeScript |
| Frontend | Next.js 16 (App Router), React 19, Tailwind CSS 4 |
| Backend | Next.js Route Handlers & Server Actions (Node.js) |
| Database | PostgreSQL |
| ORM | Prisma 7 (`@prisma/adapter-pg` driver adapter) |
| Authentication | Auth.js (NextAuth v5), bcrypt |
| Authorization | Role-based access control (`USER` / `ADMIN`), centralized route-level authorization |
| Integrations | Google Drive API (`googleapis`, read-only service account) |
| Security | HMAC-SHA256 signed tokens, constant-time signature comparison, single-use token IDs, Zod input validation |
| Infrastructure | Docker, containerized self-hosted deployment |

## Database & Data Model

The schema (Prisma + PostgreSQL) is intentionally small and has no foreign keys between its three tables — each plays a distinct, self-contained role:

```mermaid
erDiagram
    USER {
        string id PK
        string name
        string email UK
        string passwordHash
        string role
        datetime createdAt
    }
    CATEGORY {
        string id PK
        string brand
        string slug
        string name
        string driveApresentacoesFolderId
        string driveModeloFileId
        string driveModeloFileName
    }
    SSOJTI {
        string jti PK
        datetime expiresAt
    }
```

- **`User`** — application accounts. `role` (`USER`/`ADMIN`) drives authorization. Users created via SSO get an auto-provisioned row with a random, unusable password hash, so the password login path is unaffected.
- **`Category`** — a brand/category (or Quattrus product) and its Drive configuration: the folder used to list materials, and the file/name of the current template. `(brand, slug)` is unique and is what routes look up against.
- **`SsoJti`** — the replay-protection ledger for SSO tokens (see [Replay Protection](#replay-protection)); `jti` is the primary key, making the anti-replay check atomic.

## Authentication & Authorization

These are deliberately separate concerns in the codebase:

- **Authentication** — *who is this?* Handled by Auth.js, with two providers: `credentials` (email + password, verified with `bcrypt.compare`) and `sso` (verifies a signed handoff token instead of a password). Both resolve to the same session shape.
- **Authorization** — *what can they do?* Two layers: **route-level**, enforced by the proxy on every request (anything outside `/login`, `/register`, `/sso`, `/api/auth` requires an active session, including every material page and download route); and **role-level**, where the `/admin` page and its server actions independently check `session.user.role === "ADMIN"`.

## Signed SSO Architecture

An external application that already has an authenticated user can hand that user off into this portal without a second login, via `GET /sso?token=...`. The token is a compact, purpose-built alternative to a full JWT library — three base64url segments (`header.payload.signature`) verified with Node's built-in `crypto` module, keeping the trust boundary small and dependency-free.

- **Signing** — the payload is signed with **HMAC-SHA256** using a secret shared out-of-band between the two applications (never committed; see [Environment Variables](#environment-variables)).
- **Verification** — the signature is recomputed server-side and compared with `crypto.timingSafeEqual` (constant-time), not string equality, to avoid leaking timing information.
- **Claims** — a fixed issuer/audience (rejecting tokens meant for a different system), the target user's email (`sub`) and name, a unique token ID (`jti`), and `iat`/`exp` timestamps.
- **Expiration** — `exp` is enforced on every verification; token-generation tooling in this repo defaults to a **60-second** lifetime, keeping the exposure window for a leaked link small.
- **Clock skew guard** — a token whose `iat` is more than 30 seconds in the future is rejected, guarding against clock desync or a suspiciously timestamped forgery.

On success, the SSO provider issues a session through the exact same Auth.js code path as password login — an SSO-authenticated session is indistinguishable from a password-authenticated one from the rest of the app's perspective. No secrets or real system identifiers are included in this repository; the shared secret is supplied at runtime via environment variables.

## Replay Protection

A signed token being valid isn't enough on its own — it also has to be usable only once, since a handoff URL can end up in browser history, logs or a shared screen.

- **Identifier** — the token's `jti` claim uniquely identifies a single handoff attempt.
- **Detection** — on each verification, the app attempts to `INSERT` the `jti` into a dedicated table where it is the primary key. A second attempt with the same `jti` fails with a unique-constraint violation, treated as "already used" and rejected.
- **Why this reduces replay risk** — the check-and-mark step is a single atomic database write, not a "check, then mark" pair of operations — closing the race window where two near-simultaneous requests with the same leaked token could otherwise both slip through.
- **Expiration** — the stored row also carries the token's `expiresAt`, keeping the ledger consistent with the token's own lifetime (no cleanup job for old rows yet).

A rejected replay redirects to a distinct error state, so the failure is distinguishable in logs and in the UI.

## Google Drive Integration

The portal never stores material files itself — Google Drive remains the source of truth, and the app talks to it read-only:

- **Scope** — the service account client is constructed with the `drive.readonly` scope only; no code path in this app can write to, modify or delete anything in Drive.
- **Configuration, not hardcoding** — administrators associate a brand/category with a Drive folder and a "current template" file by pasting a share link in `/admin`; the app extracts the underlying ID rather than requiring a manual copy-paste of raw IDs.
- **Listing** — for a configured folder, the app lists non-trashed files with only the metadata the UI needs (name, MIME type, modified time, size), with Shared Drive support enabled.
- **Failure handling** — if a folder/file hasn't been shared with the service account, or the Drive API is unreachable, the app surfaces a plain user-facing message instead of a raw error.
- **Native format export** — native Google Docs/Sheets/Slides can't be downloaded as-is; the app detects their MIME type and requests a Drive **export** to the equivalent Office format so the download always opens correctly.

No service-account email, Shared Drive ID or private key is present anywhere in this repository — all of it is environment-provided at runtime.

## Download / Streaming Flow

```
Click "Download" (material or current template)
  → route resolves target Drive file ID
      (from the clicked file, or the category's configured template pointer)
  → server fetches file metadata + opens a Drive stream
      (export stream for native Google formats, raw media stream otherwise)
  → Node.js stream is adapted to a Web ReadableStream
  → response returned with Content-Type and an RFC 5987-encoded
    Content-Disposition header (safe for non-ASCII filenames)
  → on any failure in this chain: 502 with a plain-text explanation,
    never a stack trace
```

Every download route sits behind the same proxy-level session check as the rest of the app — none of them are in the public-path allowlist, so an unauthenticated request never reaches the Google Drive layer at all.

## Workflow Example

1. A logged-in user opens the portal and picks a brand (say, Quattrus), then a product/category.
2. The category page loads its material list by querying that category's configured Drive folder through the read-only Drive integration.
3. The user clicks **Download** on a file; the browser requests `GET /api/drive/[fileId]`.
4. The server re-checks the session at the proxy level, resolves the file through the Drive layer, and streams it back with the correct filename and content type — the browser never talks to Google Drive directly, and no Drive URL or credential is ever exposed client-side.

## Screenshots

<!-- TODO: Add sanitized materials dashboard screenshot -->
<!-- TODO: Add sanitized login screen screenshot -->
<!-- TODO: Add sanitized admin configuration screenshot -->

## Project Structure

```
src/
├── app/
│   ├── admin/                 # Admin-only configuration UI + server actions
│   ├── api/
│   │   ├── auth/[...nextauth]/   # Auth.js route handlers
│   │   └── drive/[fileId]/       # Authenticated file download endpoint
│   ├── login/, register/      # Auth pages
│   ├── marca/[marca]/         # Brand material browsing (Qualitin, Q+)
│   ├── quattrus/               # Quattrus product browsing
│   ├── sso/                    # Signed SSO handoff endpoint
│   ├── auth.ts                  # Auth.js configuration (providers, callbacks)
│   └── proxy.ts                  # Route-level access control (middleware)
├── components/                 # UI components
├── lib/
│   ├── authorization.ts         # Route-level access control rules
│   ├── sso.ts                    # Signed SSO verification + replay protection
│   ├── googleDrive.ts             # Google Drive client (read-only)
│   ├── download.ts                 # Secure download/streaming boundary
│   ├── driveLink.ts                 # Drive link/ID parsing
│   ├── categories.ts, brands.ts      # Domain data access
│   └── prisma.ts                      # Prisma client
prisma/
├── schema.prisma
├── migrations/
└── seed.ts
```

## Running Locally

```bash
npm install
cp .env.example .env      # fill in the variables below
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

The app runs at `http://localhost:3000`.

## Environment Variables

All configuration is environment-based; see `.env.example`. No values are provided here.

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | PostgreSQL connection string |
| `SHADOW_DATABASE_URL` | Shadow database used by Prisma Migrate |
| `AUTH_SECRET` | Auth.js session/token signing secret |
| `AUTH_URL` | Public base URL of the application (required in production) |
| `GOOGLE_SERVICE_ACCOUNT_EMAIL` | Service account email used for read-only Drive access |
| `GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY` | Service account private key (PEM) |
| `REPO_SSO_SECRET` | Shared HMAC secret used to verify signed SSO handoff tokens |

## Testing

The test suite uses **Vitest** and focuses on the parts of the system where correctness matters most: access control, the signed SSO flow, and the boundaries around external services.

- 28 tests across 5 files
- Authorization & RBAC — route-level access control and admin-only server actions, exercised with both unauthenticated and role-differentiated sessions
- Signed SSO verification — valid/invalid signature, expired token, malformed token, issuer/audience mismatch, clock-skew rejection
- Replay protection — first use accepted, replayed token ID rejected
- Google Drive boundary — response mapping and provider-failure handling, with the `googleapis` client fully mocked (no real Drive access)
- Download/streaming boundary — success headers, non-ASCII filename encoding, provider-failure response
- Input validation — registration schema and Drive link/ID parsing

Database-dependent integration tests (real PostgreSQL, real migrations) are not part of this suite and are listed as future candidates rather than mocked into unit tests:

- End-to-end SSO handoff against a real database (token → session → user row)
- Prisma migration correctness against a live PostgreSQL instance

Run the suite with:

```bash
npm run test        # single run
npm run test:watch  # watch mode
```

## CI

A GitHub Actions workflow (`.github/workflows/ci.yml`) runs on every push and pull request to `main`. It installs dependencies, generates the Prisma client, then runs type-checking, linting, the test suite and a production build — the same checks a contributor is expected to pass locally before merging. The pipeline is validation-only: it does not deploy, migrate a database, or touch Google Drive.

## Security & Privacy

- All secrets and credentials are supplied via environment variables; none are present in this repository.
- Authorization is enforced centrally at the routing layer, plus explicit role checks on admin-only actions.
- The SSO handoff is signed (HMAC-SHA256) and verified with a constant-time comparison, not compared as plain strings.
- SSO tokens are single-use, enforced atomically at the database level (see [Replay Protection](#replay-protection)).
- The Google Drive integration is scoped read-only; there is no write path back into Drive.
- This is a sanitized public version of a production system; see [Portfolio Edition](#portfolio-edition) below for what was removed.

## Portfolio Edition

This repository is a sanitized portfolio edition of a production application developed for a real business environment.

Credentials, personal data, confidential operational information and production-specific assets have been removed or replaced with synthetic examples.

The operational production repository and environment remain separate from this public version.

## About the Developer

**William de Almeida**
Full-Stack Software Developer

Portfolio: https://meu-porfolio.vercel.app/
GitHub: https://github.com/wialmeida
Repository: https://github.com/wialmeida/secure-materials-portal
