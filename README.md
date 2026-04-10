# GBP Agency Agent Project Assets

This package is a partner-ready and Claude-ready asset bundle for a Google Business Profile agency agent.

## What is inside

- `01-partner-overview.md` - plain-English overview for founders and partners
- `02-full-architecture.md` - the full system design with updated diagrams
- `03-guardrails-and-workflow.md` - workflow, approvals, and compliance controls
- `04-build-structure.md` - exact build structure and rollout plan
- `05-agent-contracts.md` - message formats, task schema, and cross-agent handoffs
- `06-onboarding-sop.md` - client onboarding and verification workflow
- `07-publishing-model.md` - safe publishing model and escalation rules
- `08-implementation-roadmap.md` - phased build plan
- `diagrams/` - Mermaid source files and HTML viewers
- `claude-project-template/` - a starter Claude project you can feed into Claude Code
- `runtime-service/` - a starter TypeScript service skeleton
- `schemas/` - shared JSON schemas

## Best way to use this bundle

1. Share `01-partner-overview.md` and `02-full-architecture.md` with partners.
2. Open the files in `diagrams/` for the visuals.
3. Feed `claude-project-template/` into Claude Code as the initial project seed.
4. Use `schemas/job-packet.json` as the shared task contract between agents.
5. Implement the runtime service only after the workflow is approved.

## Core design decision

This agent should be built as a **supervised agency system**, not an unsupervised account creator.

That means:
- the business owner keeps ownership of the Google account and Business Profile
- the agent drafts, audits, routes, and prepares changes
- protected actions require approval
- verification and 2FA stay with the human owner
- every write is logged
