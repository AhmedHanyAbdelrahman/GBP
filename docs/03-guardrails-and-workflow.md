# Guardrails and Workflow

## Full request-to-publish flow

```mermaid
flowchart TD
    A[Requested change] --> B{Protected action?}
    B -- No --> C[Run audit]
    B -- Yes --> D[Require human approval]

    C --> E{Compliance pass?}
    E -- No --> F[Block and explain]
    E -- Yes --> G{Write action?}
    G -- No --> H[Return draft]
    G -- Yes --> I[Create approval packet]

    D --> I
    I --> J{Approved?}
    J -- No --> K[Hold task]
    J -- Yes --> L[Publisher executes]
    L --> M[Log change]
    M --> N[Update client state]
    N --> O[Return summary to source agent]
```

## Onboarding and ownership workflow

```mermaid
flowchart TD
    A[Client Onboarding] --> B[Collect business facts]
    B --> C{Has Google Account?}
    C -- Yes --> D[Owner signs in]
    C -- No --> E[Owner creates account]
    D --> F[Owner adds agency as manager]
    E --> F
    F --> G{Has existing GBP?}
    G -- Yes --> H[Claim existing profile]
    G -- No --> I[Create new GBP]
    H --> J[Verification required]
    I --> J
    J --> K[Owner completes verification and 2FA]
    K --> L[Agent audits and prepares optimization plan]
    L --> M[Approval]
    M --> N[Publish approved updates]
    N --> O[Ongoing monthly management]
```

## Non-negotiable guardrails

- No fake or bulk-created accounts
- No shared passwords as the operating model
- No bypassing verification, 2FA, or account recovery controls
- No keyword stuffing in the business name
- No fake reviews or incentivized review tactics
- No duplicate profiles for the same business location
- No direct publishing of protected changes without approval
- Every write must update the audit log and client state

## Protected actions

These actions should always trigger approval:
- business name changes
- category changes
- address or service-area changes
- phone or website changes
- owner or manager access changes
- first-time publishing for a new client
- deletion or suppression actions

## Safe autopilot actions

These can be prepared automatically and published only if the client policy allows it:
- draft posts
- draft Q and A entries
- draft review replies
- monthly reporting
- photo shot lists
- description rewrites that do not change business identity
