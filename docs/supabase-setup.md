# Connect the live lab

Use a new, dedicated free Supabase project. The lab contains synthetic data only.

1. Create the project and wait until it is ready.
2. Open SQL Editor. Paste `supabase/setup.sql` and run it once. The script runs in a transaction; it is intentionally not a migration for an existing database.
3. Under Authentication, Sign In / Providers, enable anonymous sign-ins. This gives each visitor a real guest identity without collecting email or passwords. An anonymous signed-in user is distinct from an unauthenticated request.
4. Copy the Project URL and publishable key from the project's connection/API settings into `config.js`. The `supabaseAnonKey` property accepts the public publishable key or legacy anon key. Never paste a secret/service-role key.
5. Serve the repository over HTTP and open the app. Each authenticated guest receives one synthetic document through `bootstrap_lab()`. All document reads still use the caller's real identity and RLS.

## Verify before submitting

- Own-document request returns exactly one row and the expected synthetic notes.
- Other-document request targets the known seeded ID but returns zero rows.
- Signed-out request uses a separate client with no session and returns zero rows for the same existing own document.
- A network, schema, authentication, or permission error is shown as an error, never interpreted as successful protection.
- Attempting direct browser insert/update/delete on documents is rejected; only the narrow bootstrap helper can create the caller's synthetic row.
- Refresh reuses the guest session. Repeat missions do not create more users.

The board represents an assistant's request. There is no live language model or Tailscale integration.

## Hosting

The static files can be served with GitHub Pages from the main branch root; no build step is needed. Enable Pages in repository Settings after frontend files are committed.

## Notes for a public demo

Guest sign-ins consume project authentication quotas. Supabase recommends CAPTCHA/rate controls for public anonymous sign-in flows. This hackathon version should be treated as a limited demo; review abuse controls before sharing widely.

References: https://supabase.com/docs/guides/auth/auth-anonymous and https://supabase.com/docs/guides/database/postgres/row-level-security
