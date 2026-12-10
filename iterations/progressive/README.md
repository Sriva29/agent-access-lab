# Progressive disclosure alternate

An isolated redesign of Agent Access Lab based on `docs/ux-audit.md`. The submission at the repository root is unchanged. This version lives on `ux/progressive-disclosure` and is not published to the submission's GitHub Pages branch.

Preview: https://agent-access-lab-ux.vercel.app/iterations/progressive/

This separate Vercel project is named `agent-access-lab-ux`. Its source-file deployment contains this folder's HTML/CSS/JS, the public root `config.js`, and `preview.json` deployed as the preview project's root `vercel.json`. The latter redirects `/` to this folder. The submission's hosting configuration is unchanged.

Serve the repository root with an HTTP server and open `/iterations/progressive/`. The alternate reads the existing public `config.js` and uses the same Supabase schema and policies. No migration or additional permissions are needed.

## Flow

Start → one prediction → live request → board outcome → optional evidence → next experiment → three-outcome comparison.

The ownership rule is revealed through outcomes and the final comparison. Future experiments are hidden behind numbered, disabled progress buttons; completed experiments can be revisited. Small print, repeated instructions, and the sidebar have been removed. Request IDs, implementation details, and timing appear only under “Show the evidence.”

Guest identity is contrasted with no identity in the third result. The board reflects returned documents with text as well as color. Motion respects reduced-motion settings. The opening visibly clarifies that this represents an assistant request, uses synthetic data, and enforces real database permissions.

## Preserved safeguards

- Every live test first reads the caller's owned document; failed controls and API errors are not interpreted as denials.
- The unauthenticated request uses a separate non-persistent client with no user session.
- Existing guest sessions are reused. Signed-out tests never sign out the user's real client.
- Unexpected access results do not count as completed experiments.
- Blank configuration shows an explicitly labelled simulation; live errors do not switch to simulation.
- Rendering uses text nodes for returned content. No service-role credentials or policy changes.
- Zero rows alone do not prove access denial. The seeded colleague fixture must exist; evidence explains this limit.

## Review checklist

- All three missions with real Supabase, including the own-document control.
- Wrong prediction and unexpected database outcomes.
- Session reuse after reload, replay, and revisit completed experiments.
- Connection, positive-control, and request failures; simulation labelling.
- Desktop and narrow viewport; keyboard focus and reduced motion.
- Submission root files and main branch unchanged.

## Verification performed

- JavaScript parses. Run the dependency-free controller regression suite with `node iterations/progressive/test.cjs`.
- Regression checks passed for the three request flows, positive-control failures, network/API failures, wrong predictions, unexpected access, session reuse, replay/review, safe text rendering, and simulation labelling.
- On the hosted alternate, all three missions passed against real Supabase; optional evidence showed the returned row count and own-document positive check. An incorrect first prediction displayed corrective feedback.
- Keyboard Tab moved from the result heading to the next action; Enter opened the final comparison. The comparison showed all three outcomes. Replay returned to a prediction with the test button disabled until a choice was made.
- Desktop layout was visually inspected. Mobile verification remains outstanding: the browser viewport override did not change its measured width, and the responsive-tools attempt timed out. No mobile or full accessibility conformance claim is made.
- The five original submission implementation files match their original Git blob hashes. The new source lives in `iterations/progressive/` on the alternate branch; main is unchanged.
