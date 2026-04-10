# Build Structure

## Recommended build format

Use a three-layer model.

### Layer 1: Claude project
This is the fastest way to prove the workflow.

- `CLAUDE.md`
- `.claude/agents/`
- `.claude/hooks/`
- `.claude/settings.json`
- `.mcp.json`
- client workspaces and state files

### Layer 2: Reusable plugin
This packages the same operating model for repeated use.

- packaged agents
- hooks
- skills
- settings
- MCP configuration

### Layer 3: Runtime service
This becomes the durable service for webhooks, queues, approvals, and cross-agent exchange.

- TypeScript or Python
- queue worker
- approval endpoints
- audit logger
- publisher worker
- reporting worker

## Suggested folder map

```text
project/
  docs/
  diagrams/
  schemas/
  claude-project-template/
  runtime-service/
  clients/
```

## Per-client workspace shape

```text
clients/
  client-a/
    CLAUDE.md
    brand/
      voice.md
      services.md
      offers.md
      policies.md
    state/
      profile-state.json
      approvals.json
      change-log.json
    tasks/
      inbox.json
      completed.json
    assets/
      faq.md
      reviews.csv
      photos/
```

## Why this format is adjustable

This format makes adjustments easy because:
- prompts live in Markdown and can be edited without rebuilding the whole system
- guardrails live in hooks and schemas
- client facts are isolated per workspace
- other agents can send structured jobs through the shared queue
- the runtime service can grow independently of the Claude project
