---
name: iso27001-security-review
description: Enforces ISO/IEC 27001:2022 Annex A secure development (A.8.25), secure coding (A.8.28), cryptography (A.8.24), vulnerability management (A.8.8), and change management (A.8.32) aligned with OWASP Top 10 for Next.js, TypeScript, and Prisma codebases. Use when reviewing diffs, writing Server Actions or Route Handlers, modifying Prisma schemas/queries, adding packages, or hardening web apps.
---

# ISO/IEC 27001:2022 Secure Coding & Change Review (Next.js, TypeScript, Prisma, OWASP)

## Purpose & Scope
Apply this skill whenever creating or editing Next.js App Router/Pages code, Server Actions, API Route Handlers, middleware, Prisma schemas/queries, TypeScript types, authentication/authorization flows, or `package.json` / lockfiles prior to merge or deployment.

## Mandatory Control Checks

### 1. Access Control, Auth & Server Boundaries (OWASP A01, A07 | Annex A.5.15, A.5.17, A.8.28)
- **Server-Side Authorization on Every Entry Point:** Verify authentication and role/ownership checks inside every Server Action (`"use server"`), Route Handler (`app/api/**`), and data mutation—never rely solely on UI hiding or `middleware.ts` alone.
- **Object-Level Authorization (IDOR Prevention):** When reading or mutating records by ID (`params`, `searchParams`, or form/JSON payloads), verify the authenticated actor owns or is authorized for that tenant/resource.
- **Session & Cookie Hygiene:** Enforce `HttpOnly`, `Secure` (in production), and appropriate `SameSite` flags on session/auth cookies; reject weak password hashing (`MD5`, `SHA-1`, unsalted hashes) and enforce Argon2id, bcrypt, or scrypt.

### 2. Injection, Prisma & Input Validation (OWASP A03, A04 | Annex A.8.28)
- **Safe Prisma Queries:** Prefer standard Prisma Client methods (`findUnique`, `findFirst`, `findMany`, `create`, `update`, `delete`) with validated inputs. Flag `$queryRawUnsafe` and `$executeRawUnsafe` unless strictly justified, parameterized, and reviewed; prefer tagged template `$queryRaw` / `$executeRaw` only when necessary.
- **Strict Input & Schema Validation:** Validate external inputs (`body`, `formData`, `searchParams`, `headers`) with schema validation (such as `zod`) before passing data to Prisma or external services.
- **Mass Assignment & Payload Filtering:** Explicitly map or pick allowed fields before `prisma.*.create` or `prisma.*.update`; never pass raw unvalidated request objects or spread untrusted client payloads into database writes.
- **XSS & Unsafe HTML/URLs:** Flag `dangerouslySetInnerHTML`, `innerHTML`, `outerHTML`, `eval()`, `new Function()`, and unvalidated `href` / `src` values (such as `javascript:` or `data:` schemes). Require explicit sanitization and justification if raw HTML rendering is unavoidable.

### 3. TypeScript Safety, Secrets & Data Exposure (OWASP A02, A04, A05 | Annex A.5.12, A.8.12, A.8.24, A.8.31)
- **TypeScript Strictness:** Flag `any` casts, `@ts-ignore`, and `@ts-nocheck` that bypass type safety on security-relevant inputs, auth claims, or DB payloads. Prefer explicit types or narrowing.
- **Environment & Secret Separation:** Never commit API keys, secrets, private keys, or database credentials. Keep server secrets out of `NEXT_PUBLIC_*` variables and client components, and ensure Prisma schema/connection strings use environment variables.
- **Error & PII Hygiene:** Prevent stack traces, SQL errors, internal file paths, tokens, or sensitive PII from appearing in client responses, `console.log`, or unredacted error logs.
- **Cryptography & Transport:** Reject `MD5`, `SHA-1`, `DES`, `3DES`, and `RC4` for security purposes; require TLS 1.2+ in transit and strong modern primitives for tokens/encryption.

### 4. Dependencies, Environment Separation & Change Control (OWASP A05, A.8.8, A.8.25, A.8.29, A.8.31, A.8.32)
- **Dependency & Lockfile Audit (A.8.8):** Check newly added or upgraded npm packages for typosquatting, unmaintained status, and known CVEs; verify `package-lock.json` / `pnpm-lock.yaml` / `yarn.lock` consistency.
- **No Dev/Test Bypasses in Production (A.8.31):** Ensure mock users, auth bypass flags, seed/debug routes, and permissive CORS (`*` with credentials) cannot run in production.
- **Security Verification & Change Traceability (A.8.29, A.8.32):** Require automated tests (unit/integration) for authz/input validation changes when feasible, and summarize security impact, affected assets, and rollback steps for every non-trivial diff.

## Guardrails & Agent Execution Rules
1. **Never run intrusive scans or destructive commands against production URLs, live databases, or real user data.** Limit execution to local workspace files, static review, and safe local test/lint commands.
2. **Never output, copy, or store real secrets, `.env` values, or production tokens** in `SKILL.md`, diffs, test fixtures, or review summaries.
3. **Human-in-the-Loop Gate:** Present fixes as reviewable diffs with control and OWASP mappings. Do not auto-commit, push, or merge to protected branches without explicit user approval.

## Required Review Output Format
When auditing code or reviewing a diff, structure your response using this exact format:

### ISO 27001 & OWASP Security Review Summary
- **Overall Status:** `[PASS | PASS WITH NOTES | BLOCKED]`
- **ISO 27001 Controls Evaluated:** `A.5.15`, `A.5.17`, `A.8.8`, `A.8.24`, `A.8.25`, `A.8.28`, `A.8.29`, `A.8.31`, `A.8.32`
- **OWASP Focus Areas:** `[e.g., A01 Broken Access Control, A03 Injection, A04 Insecure Design]`

### Findings
For each issue found, provide:
- **Severity:** `[CRITICAL | HIGH | MEDIUM | LOW]`
- **Mapping:** `[ISO 27001 Annex A.x.x | OWASP Axx:2021]`
- **Location:** `[file:line]`
- **Risk:** Concise explanation of the vulnerability or compliance gap.
- **Remediation:** Exact code fix or configuration change required.

### Change Management & Audit Evidence (Annex A.8.32)
- **Security Impact Summary:** What changed, affected components/data, and residual risk.
- **Verification Steps:** Exact checks/tests run or recommended (e.g., `npx tsc --noEmit`, `npm audit`, lint, unit/integration tests) and rollback note.
