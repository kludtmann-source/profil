---
# English text for src/stationen/2023-signal-iduna.md. Dates, zone, icon and ratings come from the German file.
learning: Scale design systems across an enterprise   # ENTWURF, bitte prüfen
role: UI Design Engineer and AI Champion
teaser: Token architecture, one suite instead of many silos, conformance as a pipeline check, and the path to agentic development.
hook: "Six correction loops per screen, then zero. Fixed in the harness, not in the code."
facts:
  - "Pilot for agentic development: correction loops per screen until design system standard down from six to zero, fixed in the harness rather than in the code"
  - "UX task force under DORA time pressure: go-live in six weeks instead of two months, backed by evidence-based validation in the Test Café"
  - "One Suite: product silos merged into an NX monorepo architecture, open to contributions from the teams"
  - Three-tier DTCG token architecture
  - "Tiered conformance model: principle-conformant, token-conformant, fully design-system-conformant"
  - BFSG audit agent (German Accessibility Act) that automates manual governance checks
  - MCP server for tokens and component schemas
  - Figma plugin for component migrations
  - Lightning talks, a hackathon format and the DS Open Lab for the squads
tags: [DTCG, Web Components, NX, MCP, BFSG, Spec-driven development]
---
## Design system

I drive the architecture of the design system: DTCG tokens in three tiers, from primitives through semantics to tooling. Conformance should not be up for negotiation in review, it should be a finding in the pipeline.

## One suite instead of silos

The products sat in separate silos. Merging them into an NX monorepo creates a shared suite: less duplicated technology, a consistent experience and a place where teams can contribute themselves.

## Speed under regulation

I led the UX task force for insourcing an insurance product under DORA time pressure. Instead of negotiating opinions, we validated with evidence in the Test Café and settled decisions directly with the stakeholders. The result: go-live in six weeks instead of two months.

## Agentic development

As AI Champion I bring spec-driven development to the teams. I provide tokens, specifications and UI patterns as skills that coding agents use directly. The rules live in the harness, the checks run before review. Reviewers then check the domain logic, not the spacing. Where checks were still manual work, dedicated agents take over, such as a BFSG audit agent.
