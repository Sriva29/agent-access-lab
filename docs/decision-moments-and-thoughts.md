# Agent Access Lab — decision moments and thoughts

**Project:** [Live lab](https://agent-access-lab-ux.vercel.app/) · [Public repository](https://github.com/Sriva29/agent-access-lab)

**Built and submitted:** December 10, 2026, Supabase Builder Day Toronto. This retrospective was assembled from the build conversation, implementation, audit, and recorded verification. It documents the reasoning we discussed; it is not a learner research report.

## What I was trying to build

I wanted a portfolio piece that brought together learning design and a working technical system. Agent Access Lab asks a narrow question: if an assistant knows where a document is, does that mean it can read it?

The learner predicts a result, sends a real request, and compares the response with their prediction. Three experiments change ownership and identity while keeping the task—read a document—consistent.

My role was to direct the experience, challenge the initial design, decide the scope and release sequence, and specify the final feedback. Codex assisted with architecture, implementation, testing, deployment, and documentation. A separate conversation supplied the [UX audit](ux-audit.md). The choices and critiques below distinguish my explicit direction from the team's technical implementation decisions.

## 1. Keep the technical claim small enough to demonstrate

**Decision:** Represent an assistant through its document request. Use real Supabase Auth and Postgres row-level security, without adding a live model.

The agreed scope did not require an LLM, MCP, retrieval pipeline, or Tailscale integration. A model was unnecessary for the access experiment: the important behavior was whether the database returned protected content for a particular identity.

**Tradeoff:** The app demonstrates an authorization boundary relevant to AI tools, rather than a complete agent system. It cannot establish that an agent, retrieval pipeline, or network is secure.

**Evidence:** [Database setup](../supabase/setup.sql) and the request flow in [app.js](../app.js). There is no model call in the application.

## 2. Use three controlled comparisons

**Decision:** Start with an owned document, change the owner, then remove the request's identity.

| Experiment | What changes | Observed live result |
| --- | --- | --- |
| Your notes | Establish the baseline: your identity and your document | One document returned |
| A colleague's notes | Keep your identity; request a known document owned by someone else | Zero documents returned |
| Your notes without identity | Return to your existing document; use a separate client without a user session | Zero documents returned |

This sequence gives the learner something to compare. Changing the requested ID does not change who owns the document. Removing identity does not move or delete it.

**Tradeoff:** These are fixed scenarios. They do not cover shared access, teams, roles, policy editing, or all possible authorization rules.

## 3. Remove account-form friction without pretending to switch users

**Decision:** Create or reuse a real guest session when the learner starts. Use a separate client for the no-identity experiment.

An email/password form would add a task unrelated to the lesson. The implemented guest flow gives the request an actual identity. The UI never lets a learner select another identity and treat that selection as authorization.

**Tradeoff:** Guest sign-ins consume project quotas. This remains a limited public demo; broader promotion needs an abuse-control review.

**Evidence:** The session is reused on reload. The no-session client disables session persistence, automatic token refresh, and URL session detection. It does not sign the learner out of the main client.

## 4. Refuse to count a broken request as successful protection

**Decision:** Read the learner's owned document before making an access conclusion. Treat API errors, failed controls, and unexpected results separately.

During live setup, the app reported that anonymous sign-ins were disabled. That was a configuration error, not evidence of a protected document. After enabling the planned guest flow, the three live checks passed.

The controller also checks that the owned-document query returns the expected ID. If that positive check fails, an empty result elsewhere cannot complete an experiment.

**Remaining limit:** The positive control proves that the caller can read their own document. It does not independently prove that the colleague's fixture still exists. The setup seeds that fixture; its continued existence is a prerequisite for interpreting that experiment. The evidence panel states this limit.

**Evidence:** [`run()` in app.js](../app.js), [setup SQL](../supabase/setup.sql), and [controller regression checks](../iterations/progressive/test.cjs).

## 5. A functioning interface can still be a weak learning experience

My first reaction to the working version was:

> “the ui has too much to read for someone trying to quickly skim and learn”

I also asked to hide elements until the learner needed them. The audit sharpened that critique: the sidebar stated the ownership rule before the learner predicted anything, and the board did little to explain the result visually.

**Decision:** Redesign the order of information, rather than only shortening the copy.

| First version | Revised version | Reason |
| --- | --- | --- |
| Large abstract introduction | A direct question and a start button | Get to the experiment sooner |
| All missions and the ownership rule visible | One experiment at a time; completed experiments remain revisitable | Preserve the prediction and reduce competing information |
| Explanations repeated across several regions | One explanation after the result | Put the explanation beside the evidence that makes it useful |
| Technical labels visible throughout | Optional “Show the evidence” disclosure | Let technical learners inspect details without requiring everyone to read them |
| Mostly unchanged request board | Returned-row count, identity/owner relationship, and document response on the board | Make the cause and outcome visible together |

**Constraint:** Identity and ownership must remain visible before predicting. Hiding the information needed to reason would turn the activity into guessing.

**Evidence:** [UX audit](ux-audit.md), the [first working version](https://github.com/Sriva29/agent-access-lab/tree/8a538d072fe629a4c8d20ba3cc763409f1809f59), and the [isolated redesign commit](https://github.com/Sriva29/agent-access-lab/commit/3e7a6edc200f1967d0447d456662a372bf7381ef).

## 6. Make the board carry part of the explanation

**Decision:** Show “1 document returned” or “0 documents returned” on the request path. Reveal the document when returned, and label the relevant identity/ownership relationship after testing.

Color reinforces the result, but text conveys it too. The third experiment explains the difference between a guest identity and no identity at the moment that difference affects the outcome.

**Thought:** An animation can show a request moving. The relationship between the identity, owner, and returned data is what gives that movement meaning. The animation is supplementary and respects reduced-motion preferences.

**Tradeoff:** The board is a teaching representation. It is not a packet trace or a full visualization of Supabase's internal request processing.

## 7. Cut more copy, then make correctness explicit

After reviewing the alternate, I asked to remove the opening framing paragraph, “A THREE-MINUTE EXPERIMENT,” the footer slogan, and the link back to the older submission. I also requested direct “Correct!” / “Not quite” feedback.

**Decision:** Keep the opening focused on the challenge. Put implementation context in the repository and optional evidence panel. State whether the prediction matched, then explain the observed result.

**Tradeoff:** Removing the opening clarification makes the AI framing less explicit at first glance. The technical disclosure and README still explain that this represents an assistant's request and runs no live model. This was a deliberate readability choice, rather than full adoption of every audit recommendation.

**Important distinction:** A wrong prediction can still complete an experiment after the intended database outcome is observed. An unexpected database result cannot. Completion records running the experiments, not mastery of the topic.

**Evidence:** [Promotion and feedback commit](https://github.com/Sriva29/agent-access-lab/commit/47c561e3defdbf629aea1c524b6ecd5dcdb0941d). Both feedback states were checked in the deployed app.

## 8. Protect the working release while exploring the redesign

I first asked to freeze the working submission while we discussed improvements. We built the redesign on `ux/progressive-disclosure` and deployed it to a separate Vercel project. The original implementation stayed available while the alternate was evaluated.

Once I approved the alternate, I explicitly changed that decision: make it the submission version, remove the version-switch link, and submit after the changes were complete.

**Decision:** Promote the reviewed design to `main` and the live submission. Preserve the earlier implementation in Git history rather than treating “freeze” as a permanent restriction.

**Tradeoff:** The final repository retains the nested iteration as well as the root app. That preserves the build trail but duplicates controller and style files. Consolidating them is maintenance work still to do.

The UI has no framework or build step. That kept the build focused on the experiment, though it also leaves dependency pinning and release automation as follow-up work. A blocked local preview server led to a separate hosted preview rather than a change to the submitted app during review.

## 9. Check outcomes and keep the claims proportionate

**Verified during the build:**

- All three experiments against live Supabase, including the owned-document positive control.
- Existing-session reuse after reload in the original published lab.
- Wrong-prediction feedback, completed-experiment review, replay, and the final comparison in the redesign.
- “Correct!” and “Not quite” in the final deployed submission.
- A keyboard path from the result heading to the next action and into the final comparison.
- Controller regression checks for failed controls, request/setup errors, unexpected access, safe text rendering, and explicit simulation labels.
- Database configuration checks confirming RLS and no direct browser INSERT, UPDATE, or DELETE privileges.

**Not established:** a complete security audit, full accessibility conformance, successful mobile verification, learning gains, user adoption, or competition placement. Browser tooling stalled during the mobile check; that is an unfinished check, not a pass.

**Submission outcome:** The event displayed “Agent Access Lab is in” and marked the app link, repository, screenshot/video, fair-play, and city-page checks complete. That confirms acceptance of the entry, not a prize or ranking result.

## What I would investigate next

First, watch a few learners use the lab without explanation. Can they explain why the colleague's notes stay hidden? Do they distinguish a guest session from no identity? Do they understand what the final table compares?

Then add one unfamiliar transfer scenario. The current three experiments can reveal the rule, but clicking through them does not establish whether someone can apply it elsewhere.

The technical follow-up is to verify the mobile experience, complete an accessibility review, consolidate duplicated source, pin the browser dependency, and review guest-sign-in abuse controls before wider promotion. None of those improvements is claimed as delivered here.

The portfolio evidence is the shipped experiment and the decisions behind it: a real access boundary, a working first version that I challenged, an audited redesign, and a release whose claims stay within what we actually checked.
