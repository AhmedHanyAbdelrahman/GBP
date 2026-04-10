{
  "$schema": "https://json-schema.org/draft/2020-12/schema",
  "title": "GBP Agent Job Packet",
  "type": "object",
  "required": [
    "job_id",
    "client_id",
    "source_agent",
    "target_agent",
    "job_type",
    "priority",
    "payload",
    "approval_required",
    "status",
    "created_at"
  ],
  "properties": {
    "job_id": {
      "type": "string"
    },
    "client_id": {
      "type": "string"
    },
    "source_agent": {
      "type": "string"
    },
    "target_agent": {
      "type": "string"
    },
    "job_type": {
      "type": "string",
      "enum": [
        "client_onboarding",
        "profile_audit",
        "profile_update",
        "description_refresh",
        "post_generation",
        "review_reply_batch",
        "monthly_report",
        "approval_request",
        "publish_request",
        "publish_result",
        "escalation"
      ]
    },
    "priority": {
      "type": "string",
      "enum": [
        "low",
        "medium",
        "high",
        "urgent"
      ]
    },
    "payload": {
      "type": "object"
    },
    "approval_required": {
      "type": "boolean"
    },
    "status": {
      "type": "string"
    },
    "created_at": {
      "type": "string",
      "format": "date-time"
    }
  }
}
