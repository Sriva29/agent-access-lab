# Progressive disclosure submission

A redesign of Agent Access Lab based on `docs/ux-audit.md`, promoted to the submission version at the user’s request. The repository root now contains this UI, with a root-relative config path. The original submission is preserved in Git history at commit 8a538d072fe629a4c8d20ba3cc763409f1809f59.

Preview: https://agent-access-lab-ux.vercel.app/iterations/progressive/

The current Vercel deployment serves the promoted app at `/` and retains this nested path. Both controllers and styles currently match; the HTML uses a different relative path to the public root `config.js`. No additional migration or permissions are required.

`preview.json` records the earlier preview-only redirect configuration. It is not the current production configuration. This folder preserves the redesign and its regression suite; the repository root is the submission entry point. See [the decision record](../../docs/decision-moments-and-thoughts.md).

## Flow

Start → one prediction → live request → board outcome → optional evidence → next experiment → three-outcome comparison.

The ownership rule is revealed through outcomes and the final comparison. Future experiments are hidden behind numbered, disabled progress buttons; completed experiments can be revisited. Small print, repeated instructions, and the sidebar have been removed. Request IDs, implementation details, and timing appear only under “Show the evidence.”

Guest identity is contrasted with no identity in the third result. The board reflects returned documents with text as well as color. Motion respects reduced-motion settings. The initial alternate included visible explanatory framing. It was removed at the user’s request before submission; the optional evidence panel and README retain the model/permission clarification.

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
- Root submission and nested version use the same controller and styles.

## Verification performed

- JavaScript parses. Run the dependency-free controller regression suite with `node iterations/progressive/test.cjs`.
- Regression checks passed for the three request flows, positive-control failures, network/API failures, wrong predictions, unexpected access, session reuse, replay/review, safe text rendering, and simulation labelling.
- On the hosted alternate, all three missions passed against real Supabase; optional evidence showed the returned row count and own-document positive check. An incorrect first prediction displayed corrective feedback.
- Keyboard Tab moved from the result heading to the next action; Enter opened the final comparison. The comparison showed all three outcomes. Replay returned to a prediction with the test button disabled until a choice was made.
- Desktop layout was visually inspected. Mobile verification remains outstanding: the browser viewport override did not change its measured width, and the responsive-tools attempt timed out. No mobile or full accessibility conformance claim is made.
- Before promotion, the five original submission implementation files matched their original Git blob hashes. Promotion now intentionally updates main and the root UI.
