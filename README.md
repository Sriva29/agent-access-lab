# Agent Access Lab

An interactive playground for understanding why an AI agent can or cannot access a resource.

## Status

Planning stage. This repository captures the concept and initial demo scope; the application has not been implemented yet.

## The idea

Give learners a small board of identities, tools, and private resources. Let them select a scenario, predict an access decision, then inspect the outcome and an explanation. Changing a permission should make the consequence visible.

The goal is to make identity, authorization, and least privilege easier to understand through experimentation.

## First demo

Target: a small working demo built during Supabase Builder Day Toronto.

- Start with Supabase Auth, PostgreSQL, and deny-by-default row-level security (RLS).
- Use synthetic resources and a minimal interface with selectable choices and click-to-learn explanations.
- Show an allowed request, a denied request, and an attempt to access another user's resource.
- Explain each result using the identity, requested resource, and applicable policy.
- Verify access at the database boundary; visual choices in the interface must not grant real permissions.

A richer board with drag-and-drop interactions can follow once the access checks work.

## Possible extensions

AI tool boundaries, MCP, gateway controls, and basic RAG are exploration areas after the first RLS demo. Tailscale-inspired identity and least-privilege concepts motivate the learning experience; a Tailscale integration is not implemented or claimed.

## Demo success criteria

1. A learner predicts whether a request should succeed.
2. The request is checked against actual RLS policies.
3. The interface explains the observed outcome.
4. A user cannot retrieve another user's protected resources by changing a UI selection or request identifier.

## Implementation decisions

Language, frontend framework, deployment, and detailed schema are still to be decided. No application code or live service is included yet.
