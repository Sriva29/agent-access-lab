# Post-event verification — December 12, 2026

Scope: read-only audit of the dedicated Agent Access Lab Supabase project and the existing Vercel production deployment. This is a post-event portfolio verification record, not a new competition submission.

## Database evidence

The live project is ACTIVE_HEALTHY. public.documents has RLS enabled, three rows, three distinct owners, two owners linked to existing Auth users, and one known seeded colleague fixture. The only public document policy is SELECT for authenticated callers where auth.uid() equals owner_id. Both anon and authenticated have SELECT only on documents.

Read-only transactions used existing Auth-linked fixture identity as an emulated JWT subject, with SET LOCAL ROLE authenticated or anon; transactions were rolled back. No document content or user IDs are included here.

| Test | Observed | Result |
| --- | --- | --- |
| Authenticated role, own existing document ID | 1 row | Pass |
| Same authenticated role, seeded colleague's existing ID | 0 rows | Pass |
| Authenticated role, unrestricted read | 1 visible row | Pass |
| Anon role, existing owned target ID | 0 rows | Pass |
| Anon role, unrestricted read | 0 rows | Pass |

Authenticated identity was non-null; anon identity was null. The seeded colleague fixture exists, so the empty result is not due to a missing ID. The public bootstrap RPC is SECURITY INVOKER; the private helper is SECURITY DEFINER with empty search path in the committed setup. Both functions allow authenticated execution and deny anon execution. No database changes were made.

These tests exercise real PostgreSQL RLS, but emulate JWT claims in SQL rather than obtaining a fresh browser-issued JWT. The controller source uses a Supabase Auth session and a separate nonpersistent unauthenticated client, derives document IDs from the bootstrap RPC, and treats connection/request errors as errors. Prior browser tests are recorded in submission.md; they were not repeated in this session.

## Credentials and deployment

- Current repository: all 16 distinct tracked text blobs scanned for common Supabase secret-key, JWT, GitHub/AWS token and private-key patterns; no matches. Current config uses a publishable key.
- History: 21 main-branch commit patches (43 file patches) scanned for the same patterns; no matches. This is a targeted pattern scan, not a comprehensive secret audit of every ref or external dependency.
- Vercel production deployment dpl_2BFLCnYxhghxSf1WNvL6fDnRiSPx is READY, commit 47c561e3defdbf629aea1c524b6ecd5dcdb0941d, alias https://agent-access-lab-ux.vercel.app/. Subsequent commits were documentation changes.
- Deployment file listing included seven files, five distinct file IDs. Config retrieval returned a publishable key and no privileged-key pattern. Other file retrievals returned unexpectedly short contents, so a complete independently verified served-bundle scan is pending.
- Public HTTP/browser interaction could not be repeated: web fetch was inaccessible, the execution environment could not resolve the host, and connected browser access requires the originating browser context. READY is provider status, not an end-to-end HTTP/UX test.
- Existing controller regression suite was not re-executed in this audit.

## Security follow-up

Current Supabase security advisors reported two WARN findings: [anonymous access policies](https://supabase.com/docs/guides/database/database-advisors?queryGroups=lint&lint=0012_auth_allow_anonymous_sign_ins) (guest sign-in is intentional; ownership predicate remains required) and [leaked password protection disabled](https://supabase.com/docs/guides/auth/password-security#password-strength-and-leaked-password-protection). No password sign-in is needed by the lab; review provider settings and abuse/rate/CAPTCHA controls before wider promotion. These are current findings, separate from the earlier event-day record. Do not disable guest sign-in without replacing the demo's identity flow.

## Remaining portfolio checks

- Open the public alias in a fresh browser, start the lab, verify three live outcomes (1, 0, 0), evidence panel, wrong prediction and reload/session reuse.
- Repeat on mobile and capture current screenshots or a short screen recording.
- Independently inspect all served frontend assets for privileged credentials and pin the browser dependency before wider sharing.
- Review anonymous sign-in abuse controls. Keep data synthetic.

## Submission

The repository's December 10 submission record documents event acceptance. The official Toronto page confirms submissions closed December 10 at 19:00 local time: https://supabase.com/builderday/city/toronto. No resubmission or competition entry changes were attempted. The original demo script and URLs remain in submission.md. No live LLM, MCP, RAG, or Tailscale integration is implemented.
