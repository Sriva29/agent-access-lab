# Agent Access Lab — UX audit handoff

Reviewed December 10, 2026, in the side conversation. This document records findings and recommendations only; it does not authorize implementation or changes to the submitted app.

## Scope and evidence

- Read index.html, app.js, styles.css, config.js, supabase/setup.sql, README.md, and submission notes.
- Inspected the deployed desktop interface at https://sriva29.github.io/agent-access-lab/.
- Observed an existing successful owned-document result; reran the other-owner and signed-out requests, both returning zero rows. An intentionally incorrect prediction received corrective feedback. Completion reached 3/3.
- Did not perform a full mobile, accessibility, or security audit. Source-level observations do not verify the deployed database configuration.
- No app files were changed during this audit.

## Overall finding

The app functions, but learners can click through without much reasoning. Prioritize reducing reading, revealing information when needed, and making the cause of each result visually apparent. Preserve the working submission; discuss an alternate version before implementing changes.

## Recommended changes, in priority order

1. **Do not reveal the rule before the prediction.** The sidebar explicitly states that users can read only their own documents. This makes Allow → Deny → Deny largely mechanical. Reveal the rule after an experiment or offer it as an optional hint.
2. **Make the board explain the result.** Identity → Request → Resource remains visually unchanged after testing. Highlight the relevant identity/ownership relationship and display “1 document returned” or “0 documents returned” on the board. Use text as well as color.
3. **Reduce reading and improve readability.** Several regions repeat the same explanation. Show the immediate scenario and decision first; reveal the result and explanation after testing; retain optional implementation detail under the disclosure. Supporting text is small and faint, with some CSS labels at 6–8px. Increase size and contrast.
4. **Use a concrete opening.** “A capable assistant. A deliberate boundary.” is abstract. Suggested alternative: “Your assistant can read your notes. Can it read someone else’s?” Introduce the action immediately.
5. **Clarify the assistant framing earlier.** The fact that no model is running is currently inside “Look under the hood.” Add a brief visible explanation that the app represents an assistant’s document request while testing real database permissions. Avoid another long paragraph.
6. **Explain guest identity versus no identity at the relevant moment.** Mission three should connect the comparison explicitly: a guest session has an identity without email/password; the separate signed-out request sends no user identity. Do not front-load the terminology.
7. **Consider one transfer question.** Completion currently measures running three tests, not understanding or correct predictions. A short new scenario could check understanding. Example topic: being signed in does not automatically grant access to a colleague’s document; an appropriate permission rule is still required. This is optional scope, after the reading and hierarchy improvements.

## Preserve

- Restrained visual style and a workspace organized around the experiment.
- Real database requests and specific explanations of observed outcomes.
- The positive owned-document control before testing denials.
- Clear separation of connection/request errors from access outcomes.
- Explicit preview labels and no silent fallback from failed live setup to simulated success.
- Optional technical detail and visible keyboard-focus styling.

## Research basis and limits

These recommendations combine observed app behavior with design judgment. Visual conventions such as cards, gradients, or particular fonts are not reliable AI-authorship indicators and should not be banned categorically.

- Wikipedia, Signs of AI writing: https://en.wikipedia.org/wiki/Wikipedia:Signs_of_AI_writing — editorial observations about inflated significance, superficial analysis, vague attribution, and formulaic writing. Descriptive, not proof of authorship.
- NN/g, AI Prototyping in Real Design Contexts: https://www.nngroup.com/articles/ai-prototyping/ — evaluations identified generic styles and inappropriate patterns; specific requirements improved outputs.
- NN/g, Prompt to Design Interfaces: https://www.nngroup.com/articles/vague-prototyping/ — duplicated information, clutter, weak hierarchy, and prominent low-information containers.
- Chi and Wylie, ICAP framework: https://csi.asu.edu/wp-content/uploads/2018/01/ChiWylie2014ICAP.pdf — distinguishes cognitive engagement modes; clicking an interactive interface alone does not establish deeper learning.
- Microsoft, Guidelines for Human–AI Interaction: https://www.microsoft.com/en-us/research/publication/guidelines-for-human-ai-interaction/ — capabilities, limitations, explanations, correction, and recovery.
- W3C, WCAG 2.2: https://www.w3.org/TR/WCAG22/ — testable accessibility requirements; this audit does not establish conformance.
- Supabase, empty SELECT responses: https://supabase.com/kb/troubleshooting/why-is-my-select-returning-an-empty-data-array-and-i-have-data-in-the-table-xvOPgx — zero rows alone do not prove a permission denial. The app's positive control is valuable; the other-owner fixture must also exist as intended.

## Suggested immediate scope

For a small alternate version: remove the advance answer, reduce and progressively reveal copy, improve text readability, and reflect the outcome on the board. Keep the existing submission stable. Do not add a chatbot or live model merely to make the app feel more like AI.
