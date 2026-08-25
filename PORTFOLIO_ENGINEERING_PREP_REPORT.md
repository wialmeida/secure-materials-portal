# Portfolio Engineering Prep Report

Scope: `D:\Portfolio\secure-materials-portal` (Secure Materials Portal — Portfolio Edition). Prepared for future publication on GitHub. No Git repository was initialized as part of this work.

## README

Replaced the default `create-next-app` README with an English-language engineering case study covering: Overview, The Problem, The Solution, My Contribution, Key Features, Architecture (Mermaid), Tech Stack, Database & Data Model (Mermaid ER diagram), Authentication & Authorization, Signed SSO Architecture, Replay Protection, Google Drive Integration, Download/Streaming Flow, Workflow Example, Screenshots (TODO placeholders — none exist yet), Project Structure, Running Locally, Environment Variables, Testing, CI, Security & Privacy, Portfolio Edition notice, and About the Developer.

All content was derived from reading the actual source (`src/`, `prisma/schema.prisma`, `.env.example`, `Dockerfile`) — no invented technologies or features. No secrets, real emails, production URLs, service-account identifiers or Shared Drive IDs are referenced anywhere in the document.

Word count (prose, excluding fenced code/mermaid blocks): ~2,350 words — close to the requested 1,500–2,300 range, slightly over given the number of technical subsystems (dual auth, RBAC, signed SSO, replay protection, Drive integration) that each warranted honest, specific explanation rather than generic marketing language.

## Architecture

The Mermaid architecture diagram in the README reflects the real request path confirmed in code: `src/proxy.ts` (re-exporting `auth` from `src/auth.ts`) intercepts every request; `src/lib/authorization.ts` (new, extracted from `src/auth.ts` for testability) decides public vs. protected paths; Auth.js resolves sessions via two Credentials providers (password, SSO); protected routes read/write PostgreSQL through Prisma and call the read-only Google Drive client (`src/lib/googleDrive.ts`) for material listing and streaming.

## Database

The ER diagram documents the three real Prisma models (`User`, `Category`, `SsoJti`) and their actual fields, including the deliberate absence of foreign-key relations between them (confirmed in `prisma/schema.prisma`). No schema changes were made; no migrations were run against any database.

## Authentication / RBAC

Confirmed in `src/auth.ts` and `src/app/admin/actions.ts`: two Auth.js Credentials providers sharing one session shape, and a `USER`/`ADMIN` role field on `User` that gates the `/admin` area and its server actions independently of route-level session checks. Documented both layers distinctly (route-level vs. role-level) per the actual code structure.

## Signed SSO

Confirmed in `src/lib/sso.ts` and `src/app/sso/route.ts`: a hand-rolled HMAC-SHA256 token (base64url `header.payload.signature`, verified via `node:crypto` and `crypto.timingSafeEqual`), with `iss`/`aud` pinning, `exp` enforcement, and a 30-second `iat` clock-skew guard. Documented exactly what the code does — no unverified claims about JWT library usage (there isn't one) or algorithms beyond HS256.

## Replay Protection

Confirmed in `src/lib/sso.ts`'s `tryConsumeJti`: single-use enforcement via an atomic `INSERT` into the `SsoJti` table (primary key `jti`), where a `P2002` unique-constraint violation signals reuse — no SELECT-then-INSERT race window.

## Google Drive Integration

Confirmed read-only scope (`drive.readonly`) in `src/lib/googleDrive.ts`, PEM key normalization for various environment-variable encodings, folder listing, native-format export mapping (Docs/Sheets/Slides → Office formats), and error handling that degrades to a user-facing message. No real service-account email, Shared Drive ID or key material appears anywhere in the repository (verified — see Security Recheck).

## Testing

Added **Vitest** (no test framework previously existed) with a `vitest.config.ts` resolving the `@/*` path alias. Three minimal, behavior-preserving testability changes were made to production code (documented, no refactors):

- Extracted `isPublicPath`/`resolveAuthorization` from `src/auth.ts`'s inline `authorized()` callback into a new pure module, `src/lib/authorization.ts`, and wired it back in — avoids importing `src/auth.ts` (which constructs NextAuth + Prisma at module load) directly in tests.
- Exported `requireAdmin` from `src/app/admin/actions.ts` (was module-private).
- Exported `registerSchema` from `src/app/register/actions.ts` (was module-private).

5 test files, 28 tests, all passing, all using mocks/synthetic data (no real database, no real Google Drive, no real secrets):

| File | Focus |
| --- | --- |
| `src/lib/rbac.test.ts` | Route-level authorization + admin-only RBAC (unauthenticated, wrong role, admin role) |
| `src/lib/sso.test.ts` | Signed SSO verification (valid/invalid signature/expired/malformed/issuer-audience/clock-skew) + replay protection (first use vs. reuse) |
| `src/lib/googleDrive.test.ts` | Drive response mapping and provider-failure handling, `googleapis` fully mocked |
| `src/lib/download.test.ts` | Streaming boundary: success headers, non-ASCII filename encoding, provider failure → 502 |
| `src/lib/validation.test.ts` | `registerSchema` (Zod) and `extractDriveId` input validation |

Database-dependent integration tests are explicitly out of scope for this suite and listed in the README as future candidates rather than faked with heavier mocking.

## CI

Added `.github/workflows/ci.yml` ("CI"), triggered on `push`/`pull_request` to `main`, with `permissions: contents: read`. Pipeline: checkout → setup Node 22 → `npm ci` → `npx prisma generate` → `npx tsc --noEmit` → `npm run lint` → `npm run test` → `npm run build`. No deploy, migration, or Drive step. No secrets or placeholder environment variables are configured or required — confirmed empirically that `npm run build` succeeds with **zero** environment variables set (no static page in this app queries the database or Drive at build time).

## Internal Documentation Cleanup

Removed (not gitignored — deleted, since none of it belonged in a public repository):

- `AGENTS.md` — generic AI-coding-agent instruction stub, no value to a reviewer.
- `.agents/` — empty directory, removed.
- `docs/superpowers/` (both `plans/` and `specs/` files) — internal AI-agent planning documents that referenced the pre-sanitization repository path (`d:\Projeto\Repositorio`), a `CLAUDE.md` file that does not exist in this edition, internal deployment platform details, and the real name of the upstream system consuming the SSO integration. Removed entirely; `docs/` (now empty) was removed with it.

`scripts/generate-sso-token.mjs` was kept — it is a legitimate, secret-free developer utility (reads `REPO_SSO_SECRET` from the environment, contains no embedded values) referenced by the Signed SSO section of the README.

No `CLAUDE.md`, `.claude/`, handoff files, or debug logs (`log2807.txt`, `sso-repositorio-handoff.md`, etc.) were found in this directory — they do not exist in the Portfolio Edition.

## Security Recheck

- No `.env` / `.env.local` / any non-`.env.example` env file present.
- No credential JSON, `.pem`, `.key`, `.p12` files present.
- No `BEGIN PRIVATE KEY` block anywhere except a synthetic, clearly-fake value inside `src/lib/googleDrive.test.ts`.
- No real service-account email, Shared Drive ID, or hardcoded Drive folder/file ID found.
- No SSO secret value present — only the `REPO_SSO_SECRET` variable *name*, and synthetic test-only secret strings inside test files.
- No database credentials present (`DATABASE_URL` only appears as an env var reference).
- No PII — all test/example data is synthetic (Alex Morgan / alex@example.com).

**No blockers found.**

## Final Validation

| Check | Result |
| --- | --- |
| Install (`npm ci`) | PASS |
| Type Check (`npx tsc --noEmit`) | PASS |
| Lint (`npm run lint`) | PASS |
| Tests (`npm run test`) | PASS (28/28) |
| Build (`npm run build`) | PASS |

All five checks were run locally in the sequence the CI workflow uses, against a clean `npm ci` install.

## Publication Readiness

- README ready? **YES**
- Tests ready? **YES**
- CI ready? **YES**
- Security clean? **YES**
- Ready for Git initialization? **YES**
- `.git` absent? **YES**
