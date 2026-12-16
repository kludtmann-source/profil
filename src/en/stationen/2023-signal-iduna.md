---
# English text for src/stationen/2023-signal-iduna.md. Dates, zone, icon and ratings come from the German file.
learning: Scale design systems across an enterprise   # ENTWURF, bitte prüfen
role: "Frontend & UI Platform Architect (Role: UI Design Engineer) · Design Systems & Agentic SDLC"
teaser: Token architecture, one suite instead of many silos, conformance as a pipeline check, and the path to agentic development.
hook: "Six correction loops per screen, then zero. Fixed in the harness, not in the code."
facts:
  - "Frontend architecture and harness engineering for a top-3 corporate AI initiative: Server-Driven UI and automated EAA/WCAG 2.1 AA pipeline gates, manual correction loops per screen reduced from six to zero"
  - "Code-first DTCG token architecture in three tiers and multi-stack UI governance across 94 components on web, mobile app, and core enterprise platforms"
  - "UX task force under DORA (EU financial resilience regulation) time pressure: go-live in six weeks instead of two months, backed by evidence-based validation in an in-house usability testing lab"
  - "One Suite: product silos merged into an NX monorepo architecture, open to contributions from the teams"
  - "Tiered conformance model: principle-conformant, token-conformant, fully design-system-conformant"
  - EU Accessibility Act (BFSG) audit agent that automates manual governance checks
  - MCP server for tokens and component schemas
  - Figma plugin for component migrations
  - Lightning talks, a hackathon format and the DS Open Lab for the squads
tags: [DTCG, Web Components, NX, MCP, EAA / BFSG, Spec-driven development]
---
## Design system

I drive the architecture of the design system: DTCG tokens in three tiers, from primitives through semantics to tooling. Conformance should not be up for negotiation in review, it should be a finding in the pipeline.

## One suite instead of silos

The products sat in separate silos. Merging them into an NX monorepo creates a shared suite: less duplicated technology, a consistent experience and a place where teams can contribute themselves.

## Speed under regulation

I led the UX task force for insourcing an insurance product under DORA (EU financial resilience regulation) time pressure. Instead of negotiating opinions, we ran evidence-based validation in our in-house usability testing lab and settled decisions directly with stakeholders. The result: go-live in six weeks instead of two months.

## Agentic development

I drive spec-driven development across the teams. I provide tokens, specifications and UI patterns as skills that coding agents use directly. The rules live in the harness, the checks run before review. Reviewers then check the domain logic, not the spacing. Where checks were still manual work, dedicated agents take over, such as an automated EU Accessibility Act (BFSG) audit agent.
