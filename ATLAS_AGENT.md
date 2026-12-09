# Atlas Agent

Atlas Agent is the maintenance and quality-control layer for Atlas Global.

## Phase 1: repository guardian (implemented)

The GitHub Actions workflow `.github/workflows/atlas-agent-check.yml` runs on pushes, pull requests, and manual dispatch.

The deterministic validator `scripts/validate-site.mjs` checks:
- Required website, workflow, and documentation files exist.
- The mobile viewport and Leaflet map initialization remain present.
- The public USGS earthquake feed and five-minute refresh remain configured.
- Event filters, safe public-data rendering, and network error handling remain present.
- The non-emergency disclaimer remains visible.
- No insecure plain-HTTP URL is introduced.
- Every inline JavaScript block passes Node.js syntax checking.

## Phase 2: deployment safeguards (implemented baseline)

The Pages workflow validates the site before attempting deployment and writes a diagnostic summary if deployment fails. A separate smoke-test workflow checks the published URL, page title, map container, and USGS feed after a successful deployment.

Known deployment blocker:
- The last inspected Pages run failed during Configure Pages.
- GitHub returned a missing Pages site response and denied the workflow's attempt to create it.
- Upload and deploy steps were consequently skipped.
- A successful validation run does not mean the public website is deployed.

Next work:
- Add uptime and feed-health monitoring after the public endpoint is available.
- Add uptime and feed-health monitoring after the public endpoint is available.
- Add controlled remediation only after the diagnosis and permissions model are tested.

## Phase 3: mobile companion

A future Android companion may assist with approved device workflows. Android permissions, accessibility access, app installation, and other protected capabilities must be granted explicitly by the device owner. Atlas Agent will not bypass Android security controls.

## Security model

- Never place API keys, passwords, or access tokens in website source code.
- Use GitHub Actions secrets for server-side credentials when needed.
- Grant workflows the minimum permissions required.
- Treat public data as untrusted input and escape it before rendering.
- Ask for confirmation before destructive actions or changes to account security.

## Current limitations

Atlas Agent currently provides deterministic CI validation and deployment diagnostics. It is not an unrestricted autonomous agent and cannot grant itself GitHub or Android permissions. AI-assisted diagnosis and controlled remediation require a secured server-side integration and explicit permission boundaries.
