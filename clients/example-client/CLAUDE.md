# Client: Example Client

This workspace contains all files for the `example-client` account.

## Files

- `brand/voice.md` — tone and style guidelines
- `brand/services.md` — services offered
- `brand/policies.md` — approval and publishing policies
- `state/profile-state.json` — current GBP connection state and protected fields
- `state/approvals.json` — approval packet history
- `state/change-log.json` — write audit log
- `tasks/inbox.json` — pending job packets
- `tasks/completed.json` — completed job results
- `assets/photos/` — photo filenames for this client

## How to work with this client

Start with `gbp-orchestrator` and provide the client_id `example-client`.

The orchestrator will:
1. Read profile state from `state/profile-state.json`
2. Read brand context from `brand/`
3. Route work to specialist agents
4. Hold protected-field changes for approval before publishing
