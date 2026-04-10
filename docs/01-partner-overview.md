# Partner Overview

## What this project is

A Google Business Profile agency agent that helps onboard clients, audit listings, draft compliant updates, prepare posts, answer reviews, coordinate approvals, and pass work to or receive work from other agents.

## What it is not

It is not a bot that should create fake accounts, bypass Google checks, or publish blindly without approval.

## High-level model

- **Hub**: one orchestrator agent owns task routing and state
- **Spokes**: specialist agents handle intake, audit, compliance, content, publishing, reporting, and agent exchange
- **Bridge layer**: shared queue plus MCP or API integrations for handoffs to and from other agents
- **Approval layer**: protected actions pause until approved
- **Audit layer**: every write creates a traceable log entry

## Business value

- faster onboarding for GBP clients
- repeatable profile optimization
- cleaner review-response workflow
- safer publishing with approvals
- reusable architecture for multiple clients
- room to plug in SEO, CRM, content, analytics, and reporting agents later

## Recommended product shape

### Phase 1
Claude Code project with subagents, hooks, and a shared client workspace.

### Phase 2
Reusable plugin with packaged agents, hooks, skills, and MCP config.

### Phase 3
TypeScript runtime service for webhooks, task queues, approvals, and structured cross-agent communication.

## Core promise

The system should help an agency scale Google Business Profile operations **without** taking unsafe shortcuts.
