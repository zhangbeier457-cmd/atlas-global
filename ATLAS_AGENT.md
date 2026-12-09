# Atlas Agent

Atlas Agent is the maintenance and quality-control layer for Atlas Global.

## Phase 1: repository guardian

The first phase uses GitHub Actions to automatically validate every change to the website.

It checks that:
- Core website and deployment files exist.
- The mobile viewport and interactive map container remain present.
- The public USGS earthquake feed remains configured.
- The five-minute refresh behavior remains present.
- The site keeps its informational / non-emergency disclaimer.
- No insecure plain-HTTP URL is introduced.

Workflow: `.github/workflows/atlas-agent-check.yml`

Validation script: `scripts/validate-site.mjs`

## Phase 2: deployment and diagnostics

Planned capabilities:
- Inspect deployment workflow results after each change.
- Summarize failed steps and propose targeted fixes.
- Verify the published website and key data sources.
- Keep a deployment history and health report.
- Avoid destructive repository or account changes without approval.

## Phase 3: mobile companion

A future Android companion may assist with approved device workflows. Android permissions, accessibility access, app installation, and other protected capabilities must be granted explicitly by the device owner. Atlas Agent will not bypass Android security controls.

## Security model

- Never place API keys, passwords, or access tokens in website source code.
- Use GitHub Actions secrets for server-side credentials when needed.
- Grant workflows the minimum permissions required.
- Treat public data as untrusted input and escape it before rendering.
- Ask for confirmation before destructive actions or changes to account security.

## Current limitations

Phase 1 is deterministic automation, not an unrestricted autonomous AI agent. It can run repeatable checks in GitHub Actions. AI-assisted diagnosis and controlled remediation will be added only through a secured server-side integration.
