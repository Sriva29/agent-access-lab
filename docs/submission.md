# Agent Access Lab — submission notes

Submitted successfully to Toronto Builder Day on December 10, 2026. The event confirmed “Agent Access Lab is in” and completed checks for the live app, repository ownership/creation, screenshot and video capture, fair play, and appearance on the city page.

## Links

- Submitted app: https://agent-access-lab-ux.vercel.app/
- GitHub Pages: https://sriva29.github.io/agent-access-lab/
- Public repository: https://github.com/Sriva29/agent-access-lab
- Submit in Toronto: https://supabase.com/builderday/city/toronto

## Short description

A three-minute lab for learning AI access boundaries. Predict whether an assistant's document request will succeed, run it against a real Supabase database, and inspect what row-level security returns.

## Longer description

Knowing a document ID does not grant permission to read it. Agent Access Lab lets learners test that idea through three missions: read their own notes, request another owner's known document ID, and request their own notes without a signed-in session. Each visitor gets a real guest identity through Supabase Auth. PostgreSQL row-level security enforces document ownership. Learners predict, test, and get an explanation based on the observed response.

Built with static HTML, CSS, JavaScript, Supabase Auth, and Postgres. All documents are synthetic. The assistant is represented by a document request; no language model makes the access decision.

## 60-second demo

1. Open the app and click **Let’s find out**. Say: "An assistant can know exactly where a document is and still have no right to read it. This lab makes that boundary visible."
2. Mission one: choose **Allow** and test. Your own document appears.
3. Mission two: choose **Deny** and test. The request knows another owner's document ID, but the database returns zero rows.
4. Mission three: choose **Deny** and test. The same owned document stays hidden when the request has no user session.
5. Close: "The prediction changes the learning experience. It never changes access. Supabase Auth supplies identity; Postgres RLS enforces the boundary."

## Verification on December 10, 2026

- Published app: all three missions passed against live Supabase.
- Reload: same guest identity reused.
- Incorrect prediction: corrective feedback displayed; database result unchanged.
- Initial configuration failure: disabled anonymous sign-in was shown as an error, not a successful denial. Guest sign-in was then enabled and the app connected.
- Database: RLS enabled; authenticated browser role has SELECT but no INSERT, UPDATE, or DELETE privileges.
- Supabase issues: security, performance, and health checks completed; no findings at warning severity or higher.
- Frontend source and configuration contain a public publishable key, not a service-role key.

## Submission record

- The event form accepted the public app URL, public repository, and the declaration that the project was built during Builder Day.
- The submitted app and public repository are linked above.
- The implementation uses Supabase Database and Auth; the submission form did not require a separate product selection.
- The entry was accepted before the 7:00 p.m. Toronto deadline on December 10, 2026.
- Entries cannot be edited. Deleting and resubmitting loses existing votes. The deployed app can continue to be updated until the deadline.
- Submission status: confirmed by the event’s success screen, “Agent Access Lab is in.”

Rules and timing: https://supabase.com/builderday/city/toronto

## Scope

There is no live LLM, MCP, RAG, or Tailscale integration. The portfolio contribution is the learning design and a working database-enforced access experiment. Review guest-sign-in abuse controls before sharing this limited hackathon demo widely.

## Post-event verification — December 12, 2026

See [fresh verification evidence](verification-2026-12-12.md). Live database-level tests passed (1/0/0 rows); the Vercel production deployment is READY. Current security advisor warnings and browser/bundle verification limitations are recorded separately. The event is closed; no resubmission was attempted.
