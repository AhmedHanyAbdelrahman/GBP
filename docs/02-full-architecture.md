# Full Architecture

## System view

```mermaid
flowchart TB
    subgraph INBOUND[Inbound Work]
        H1[Human operator]
        H2[Client onboarding form]
        H3[CRM / task board]
        H4[Review feed]
        H5[Requests from other agents]
        H6[Alerts / webhooks]
    end

    subgraph BUS[Integration / Exchange Layer]
        B1[Task Queue]
        B2[Client State Store]
        B3[Approval Store]
        B4[MCP Server Layer]
        B5[Audit Log]
    end

    subgraph CORE[Claude GBP Agency Core]
        A0[gbp-orchestrator]
        A1[intake-normalizer]
        A2[profile-auditor]
        A3[policy-compliance]
        A4[content-writer]
        A5[review-reply-agent]
        A6[publisher]
        A7[reporting-agent]
        A8[agent-bridge]
    end

    subgraph EXTERNAL[External Systems]
        X1[Google Business Profile bridge]
        X2[Google account / owner handoff]
        X3[Drive / docs / brand assets]
        X4[CRM]
        X5[Analytics / reporting]
        X6[Other internal agents]
    end

    subgraph GUARD[Guard Rails]
        G1[No account ownership takeover]
        G2[No publish without approval]
        G3[No fake reviews]
        G4[No keyword stuffing]
        G5[Verification and 2FA stay human]
        G6[Every write logged]
        G7[Protected fields require escalation]
    end

    H1 --> B1
    H2 --> B1
    H3 --> B1
    H4 --> B1
    H5 --> B1
    H6 --> B1

    B1 --> A0
    B2 <--> A0
    B3 <--> A0
    B5 <--> A0
    B4 <--> A0

    A0 --> A1
    A0 --> A2
    A0 --> A3
    A0 --> A4
    A0 --> A5
    A0 --> A6
    A0 --> A7
    A0 --> A8

    A8 <--> X6
    A6 <--> X1
    A1 <--> X3
    A2 <--> X1
    A4 <--> X3
    A7 <--> X5
    B4 <--> X4
    X2 --> A6

    G1 -.-> A6
    G2 -.-> A6
    G3 -.-> A5
    G4 -.-> A4
    G5 -.-> X2
    G6 -.-> B5
    G7 -.-> A0
```

## Design principles

1. **Client ownership first**: the business owns its Google account and GBP.
2. **Supervised execution**: protected writes do not happen without approval.
3. **Structured handoffs**: other agents talk to this system through a shared schema.
4. **Stateful operations**: each client has a durable state store, approval record, and change log.
5. **Separation of concerns**: audit, content, compliance, publishing, and reporting are separate responsibilities.

## Why this architecture works

- It keeps the high-risk actions narrow and visible.
- It gives you room to add new agents without changing the whole system.
- It works inside Claude Code first, then grows into a real service later.
