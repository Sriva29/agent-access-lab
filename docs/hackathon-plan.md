# Hackathon build plan

Historical build plan. The app was submitted successfully; see [the decision record](decision-moments-and-thoughts.md) for the retrospective and [submission notes](submission.md) for the confirmation. The original timebox below was a planning constraint, not a measured development-duration claim.

## Goal

Build Agent Access Lab: a small interactive experience where learners predict an access decision, run a real Supabase document request, and inspect the observed outcome.

Finish the working submission within a 60-minute build window, keeping the final 10 minutes before the event deadline for submission.

## Agreed constraints

- Audience: technically curious people who understand AI assistants but have not used database access policies. Lead with plain-English explanations; make technical details optional.
- Confirmed stack: static HTML, CSS, and JavaScript with Supabase; no React, Node.js, or build step.

- Free Supabase account and basic GitHub account.
- Commit after each working milestone.
- Use synthetic data only.
- Real database enforcement through Supabase row-level security (RLS), starting with deny by default.
- A minimal board connects identity, request, and protected resource.
- Learners choose a prediction, run the request, and see an explanation.
- Three initial cases: read an owned document, request another user's document, request without authentication.
- A blocked SELECT may return zero rows; do not report an explicit authorization error unless one actually occurred.
- No live LLM, MCP, RAG, or Tailscale integration is required for the first demo. These remain possible extensions.
- Do not put service-role keys, passwords, or session tokens in browser code or Git history.
- UI selections must not impersonate a user or grant access.

## Final decisions and status

- Hosting: GitHub Pages, https://sriva29.github.io/agent-access-lab/.
- The dedicated Supabase project is provisioned; anonymous sign-in and the bootstrap RPC work in the published app.
- All three learner scenarios and their explanations passed live browser checks. Refresh reuses the guest identity, and incorrect predictions receive corrective feedback.
- Toronto submission requires a public repository and deployed app link before 7:00 p.m. Toronto time on December 10, 2026. Entries cannot be edited; resubmitting resets their votes. See https://supabase.com/builderday/city/toronto.
- Submission confirmed: the event displayed “Agent Access Lab is in” and all five checks passed. The progressively revealed UI was promoted to main at the user’s request; submitted app: https://agent-access-lab-ux.vercel.app/.

## Milestones

1. Repository setup and build plan.
2. Supabase identity, synthetic resources, and RLS policies, with direct access checks.
3. Interactive board, prediction, request execution, and result explanation (implemented and verified live).
4. End-to-end verification, deployment, README, screenshots, and submission.

Each milestone should end with a focused commit. Close its tracking issue only when acceptance criteria have been checked.

## Verification checklist

- Owned resource returns expected content.
- A known resource identifier owned by another user returns no protected content.
- The same protected resource remains hidden without a session.
- Changing the requested resource identifier cannot bypass RLS.
- Network or configuration errors are distinct from access outcomes.
- The interface reports the real session and database result.
- Repository and frontend bundle contain no privileged credentials.
- README distinguishes implemented features from future plans.
- Submission URL opens and the three scenarios can be demonstrated.

## Environment observations

Initial local checks found Git and Python available. Node.js, npm, and GitHub CLI were not available in the current shell PATH. The workspace denied creation of the local .git directory, so repository setup commits use the connected GitHub tools until local Git access is available.

