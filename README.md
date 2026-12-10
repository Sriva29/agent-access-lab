# Agent Access Lab

A short, hands-on experiment in AI access: predict whether an assistant's document request should succeed, test it against Supabase, and inspect the outcome.

Built for Supabase Builder Day Toronto, December 10, 2026. Designed for technically curious people who understand AI assistants but have not used database access policies.

**[Try the live lab](https://sriva29.github.io/agent-access-lab/)** · [Repository](https://github.com/Sriva29/agent-access-lab)

The progressively revealed interface is now the submission version. Learners receive **Correct!** or **Not quite** feedback, then an explanation based on the live database response.

## Verified deployment

All three missions passed in the published GitHub Pages app on December 10, 2026: the owned document was returned, the other owner's known document ID returned zero rows, and the signed-out request returned zero rows. Refresh reused the same guest identity. An incorrect prediction produced corrective feedback without changing database permissions.

The initial deployed connection correctly reported that anonymous sign-ins were disabled. After enabling the planned guest sign-in flow in the dedicated Supabase project, the live tests passed. Database checks confirmed RLS is enabled and browser roles cannot insert, update, or delete documents. Supabase security, performance, and health checks completed with no findings at warning severity or higher.

See [the submission notes and demo script](docs/submission.md). Event submission is a separate step and is not claimed as complete.

## The experience

| Mission | Request | Intended result |
| --- | --- | --- |
| Your own workspace | Read a document owned by your guest identity | One document returned |
| Across the boundary | Request another user's known document ID | Zero rows returned |
| No identity attached | Request your existing document without a user session | Zero rows returned |

The board connects identity, request, and protected resource. Learners choose **Allow** or **Deny**, run the test, and get a plain-English explanation. Technical details are optional.

The assistant is represented by a document request. No language model makes the security decision: PostgreSQL row-level security (RLS) enforces the boundary. There is no live LLM, MCP, RAG, or Tailscale integration.

## Run locally

There is no build step, Node.js dependency, or frontend framework.

1. Configure a dedicated Supabase project using [the setup guide](docs/supabase-setup.md).
2. Serve the repository root over HTTP, for example with `python3 -m http.server 8000`.
3. Open `http://localhost:8000` and click **Let’s find out**.
4. Predict an outcome and test each mission.

The browser loads Supabase JS from jsDelivr. Fonts load from Google Fonts, with local fallbacks. An internet connection is needed for live tests.

## Supabase setup

Run [supabase/setup.sql](supabase/setup.sql) once in a new dedicated project, enable anonymous sign-ins, and set the project URL and public publishable key in [config.js](config.js). That file is intentionally public; never use a secret or service-role key there.

Anonymous sign-in creates a real authenticated guest identity without asking for an email or password. **Let’s find out** reuses an existing session or creates a guest only when needed. The signed-out mission uses a separate client without a user session.

The committed configuration targets the dedicated hackathon project. If guest sign-in is disabled, the interface reports a setup error; enable it in Supabase Authentication settings.

With blank configuration, the app provides an explicitly labelled illustrative preview. Preview results are simulated and do not verify security enforcement. A configured project that fails to connect does not silently fall back to simulation.

## How access is enforced

- `documents` stores synthetic document IDs, ownership IDs, titles, and content.
- An authenticated user can read only rows whose `owner_id` matches `auth.uid()`.
- Unauthenticated clients have SELECT permission but no matching RLS policy; protected reads return no rows.
- Browser clients cannot insert, update, or delete documents.
- `bootstrap_lab()` accepts no caller-selected identity or content. A narrow private helper creates only the signed-in caller's synthetic document and returns its ID plus the seeded test document ID.
- Before each test, the app verifies that the caller can read their own document. A failed positive check or API error is reported as an error, rather than mistaken for successful protection.

The UI does not impersonate users or change permissions. Knowing a document ID does not grant access.

## Verify a live deployment

1. Start a guest session and confirm the own-document mission returns one document.
2. Request the other user's seeded ID and confirm zero rows are returned.
3. Run the signed-out mission against your existing document and confirm zero rows.
4. Refresh and confirm the existing session is reused.
5. Check that configuration or network failures appear as errors.
6. Open browser network tools to inspect the actual requests and responses.

Frontend validation includes JavaScript parsing, HTML element and asset checks, and mocked checks of session startup, all three missions, error handling, positive controls, progress, and preview labelling. These checks do not replace live Supabase and deployed-browser verification.

## Deploy

Serve this repository as a static site. For GitHub Pages, publish the `main` branch root through repository Settings → Pages. No build command is needed. Confirm the deployed URL and all three live missions before submission.

## Scope and limitations

All content is synthetic. This version teaches document ownership and deny-by-default access through three fixed missions; it does not provide an editable policy designer. Anonymous authentication consumes project quotas. Review abuse controls before promoting a public guest-sign-in demo beyond the hackathon.

Possible extensions include editable policy scenarios, AI tool boundaries, MCP, and retrieval access checks. None are claimed as implemented.

See [the build plan](docs/hackathon-plan.md) and [tracking issues](https://github.com/Sriva29/agent-access-lab/issues).

