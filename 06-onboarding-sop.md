# Agent Contracts and Exchange Formats

## Core idea

The GBP agent should never rely on loose, free-form task handoffs once the system scales.

Use a shared JSON packet for all inbound and outbound agent communication.

## Shared job packet

```json
{
  "job_id": "job_2026_04_10_001",
  "client_id": "client_a",
  "source_agent": "seo-strategy-agent",
  "target_agent": "gbp-orchestrator",
  "job_type": "profile_update",
  "priority": "high",
  "payload": {
    "requested_changes": [
      {"field": "business_description", "value": "New draft here"},
      {"field": "services", "value": ["Service A", "Service B"]}
    ],
    "reason": "Seasonal positioning update",
    "attachments": []
  },
  "approval_required": true,
  "status": "pending",
  "created_at": "2026-04-10T10:30:00Z"
}
```

## Supported job types

- `client_onboarding`
- `profile_audit`
- `profile_update`
- `description_refresh`
- `post_generation`
- `review_reply_batch`
- `monthly_report`
- `approval_request`
- `publish_request`
- `publish_result`
- `escalation`

## Expected outbound result format

```json
{
  "job_id": "job_2026_04_10_001",
  "client_id": "client_a",
  "handled_by": "gbp-orchestrator",
  "status": "approved_for_publish",
  "summary": "Description and services updated. Category change held for approval.",
  "artifacts": [
    "docs/client-a/apr-2026-description-draft.md",
    "docs/client-a/apr-2026-approval-packet.json"
  ],
  "next_action": "awaiting_human_approval",
  "updated_at": "2026-04-10T11:10:00Z"
}
```

## Best transport options

1. Queue plus database
2. MCP bridge to internal tools
3. API endpoints for external systems

## Do not do this

- do not pass important tasks only in raw chat text
- do not let agents publish without a schema-backed approval state
- do not let multiple agents overwrite the same client state file at once
