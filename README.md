# Agent Access Lab

Predict whether an assistant's document request will succeed, send it to a real Supabase database, and inspect what comes back.

**[Try the live lab](https://agent-access-lab-ux.vercel.app/)** · **[Decision moments and thoughts](docs/decision-moments-and-thoughts.md)** · [UX audit](docs/ux-audit.md)

Built and submitted at **Supabase Builder Day Toronto, December 10, 2026**. Created by **Srivatsan Rangarajan**, with Codex assisting implementation, testing, and deployment.

## Why I built it

Knowing a document's address and having permission to read it are different things. I wanted to make that distinction something a learner could test, with a real database enforcing the result.

The project brings together my learning design and AI systems work. I directed the experience and scope, challenged the reading burden in the first working version, requested a UX audit, and approved a redesign built around one experiment at a time. I then specified direct **Correct! / Not quite** feedback and promoted the revised interface for submission.

The [decision record](docs/decision-moments-and-thoughts.md) documents those moments, the technical tradeoffs we discussed, and the limits of the evidence. It also distinguishes my direction from Codex's assistance.

## Try the three experiments

| Asking as | Document owner | Intended live response |
| --- | --- | --- |
| You | You | One document |
| You | A colleague | Zero documents |
| No signed-in identity | You | Zero documents |

Choose **Allow** or **Deny**, test the request, then inspect the outcome on the board. A returned document becomes visible; empty responses show a returned-document count and the identity/ownership relationship. Technical details stay under **Show the evidence**. The final screen compares the three outcomes.

The assistant is represented by its document request. There is **no live language model** in this app. Supabase Auth provides identity; PostgreSQL row-level security (RLS) enforces the ownership rule. No MCP, RAG, or Tailscale integration is claimed.

## Architecture

```mermaid
flowchart TD
    UI["Learner interface"] --> Auth["Supabase guest sign-in"]
    Auth --> Signed["Client with user session"]
    UI --> Public["Separate client without session"]
    Signed --> RLS["Data API and Postgres RLS"]
    Public --> RLS
    RLS --> Docs["Synthetic documents"]
```

An authenticated caller can read rows whose `owner_id` matches `auth.uid()`. A client without a user session has no matching read policy. Browser roles have SELECT permission but cannot directly insert, update, or delete documents.

A narrow bootstrap RPC creates the caller's fixed synthetic document and returns its ID plus a seeded colleague-document ID. It accepts no caller-selected identity or content. Its private helper uses restricted privileges; the public wrapper runs as the caller. The UI never changes permissions or impersonates another user.

Before each live result, the app reads the caller's own document as a positive control. A configuration failure, network error, or failed control is reported as an error. An unexpected access result cannot complete the experiment. An empty response alone does not prove denial: the colleague's seeded fixture must also exist.

## Run locally

The app is static HTML, CSS, and JavaScript. It needs no frontend build, framework, or Node.js runtime.

1. Follow [the Supabase setup guide](docs/supabase-setup.md) using a new, dedicated project. The SQL is a one-time setup, not a migration for an existing database.
2. Enable anonymous sign-ins and set your project URL and public publishable key in [config.js](config.js). The key is intentionally browser-visible; never use a secret or service-role key.
3. Serve the repository root over HTTP, for example with `python3 -m http.server 8000`.
4. Open `http://localhost:8000` and select **Let's find out**.

Starting the lab reuses an existing guest session or creates one when needed. The no-identity experiment uses its own non-persistent client and does not sign you out of the main session.

Blank configuration produces an explicitly labelled simulated preview. A failed live connection never silently becomes a simulated success. Live tests require internet access; the browser loads Supabase JS from jsDelivr and fonts from Google Fonts.

## Verification and limits

During the build, all three experiments passed against live Supabase. The final deployed app also displayed both **Correct!** and **Not quite** in response to tested predictions. Replay, the outcome comparison, optional evidence, and a keyboard path through the next action were checked. The original published lab reused its guest identity after reload.

The dependency-free controller suite runs with `node iterations/progressive/test.cjs` (Node.js is needed for this check only). It covers the three flows, failed positive controls, setup/request failures, wrong predictions, unexpected access, safe text rendering, session reuse, and simulation labels. It exercises the iteration's controller, which currently matches the root controller.

These checks are not a full security or accessibility audit. Mobile verification remains unfinished because browser tooling stalled. We have not measured learner comprehension or learning gains; completing three experiments is not a mastery assessment.

The event confirmed **“Agent Access Lab is in”**, including its app-link, repository, screenshot/video, fair-play, and city-page checks. See [submission notes](docs/submission.md). This records acceptance of the entry, not competition placement.

### Post-event verification (December 12, 2026)

[Fresh verification evidence](docs/verification-2026-12-12.md): all three database-level ownership tests passed against the live Supabase project using read-only role/claim emulation. Vercel reports the production deployment READY. Fresh browser interaction, mobile screenshots and full served-asset inspection remain pending. Two current Supabase advisor warnings are documented there. This audit does not change the original event submission.

## Repository guide

| Path | Purpose |
| --- | --- |
| [index.html](index.html), [app.js](app.js), [styles.css](styles.css) | Current submitted interface and request controller |
| [supabase/setup.sql](supabase/setup.sql) | Synthetic fixtures, grants, ownership policy, and bootstrap functions |
| [docs/decision-moments-and-thoughts.md](docs/decision-moments-and-thoughts.md) | Build decisions, personal direction, tradeoffs, and reflection |
| [docs/ux-audit.md](docs/ux-audit.md) | Audit of the first version and its recommendations |
| [docs/submission.md](docs/submission.md) | Submission record, verification evidence, and short demo script |
| [iterations/progressive/](iterations/progressive/) | Redesign iteration, controller regression suite, and historical preview configuration |

The [first working interface](https://github.com/Sriva29/agent-access-lab/tree/8a538d072fe629a4c8d20ba3cc763409f1809f59) remains in Git history. The redesign was reviewed separately, then promoted to `main` at my request. The live app is on Vercel; GitHub Pages also serves the repository's main-branch root without a build step.

## Next work

Watch learners use the lab without explanation, then test their understanding with an unfamiliar scenario. Complete mobile and accessibility checks. Consolidate the duplicated iteration files and pin the browser dependency. Review guest-sign-in abuse controls before wider promotion; anonymous users consume project quotas.

Shared-access policies, editable scenarios, and real AI-tool integration are possible extensions, not implemented features.
