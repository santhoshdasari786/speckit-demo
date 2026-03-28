# Phase 0 Research: GitHub Markdown Blog

## Decision 1: Repository Access Architecture
- Decision: Use a server-side GitHub proxy (TypeScript BFF) for all GitHub API and raw content requests; frontend never calls GitHub APIs directly with credentials.
- Rationale: Prevents PAT exposure in browser bundles/logs, centralizes rate limiting/caching, and enables security controls.
- Alternatives considered:
  - Direct frontend-to-GitHub calls with PAT (rejected: credential leakage risk).
  - Public-only unauthenticated fetches (rejected for full feature because editorial/state operations need controlled access).

## Decision 2: GitHub Credential Strategy
- Decision: Use fine-grained PAT as current requirement with least privilege (`contents:read` plus minimum additional scopes required), stored only in server runtime secrets.
- Rationale: Meets user requirement for PAT while minimizing blast radius and preserving operational simplicity.
- Alternatives considered:
  - GitHub App installation tokens (preferred long-term, deferred to future enhancement).
  - Classic PAT (rejected due broad scope and weaker governance).

## Decision 3: Markdown Rendering Pipeline
- Decision: Use `react-markdown` + `remark-gfm` + strict sanitization via `rehype-sanitize`; disallow raw HTML by default.
- Rationale: Strong security posture and extensible parsing with predictable React rendering behavior.
- Alternatives considered:
  - `markdown-it` (rejected for this scope: more custom integration effort for safe React rendering).
  - `marked` + sanitizer (rejected: fewer pipeline guardrails for this use case).

## Decision 4: Metadata and State Model
- Decision: Keep post metadata in frontmatter (`title`, `slug`, `state`, `publishedAt`, `tags`) and enforce state enum: `draft`, `unpublished`, `published`.
- Rationale: Keeps authoring close to content, easy Git-based workflows, and deterministic visibility rules.
- Alternatives considered:
  - External database-only state (rejected for MVP complexity).
  - Filename-based state inference (rejected as brittle and unclear to authors).

## Decision 5: Test Strategy
- Decision: Use Jest + React Testing Library for mandatory unit tests; include visibility rules, rendering behavior, state transitions, and error-state coverage.
- Rationale: Matches user’s required tooling and constitution mandate for strict unit testing.
- Alternatives considered:
  - Vitest (rejected to align strictly with requested Jest stack).

## Decision 6: Containerization and Deployment
- Decision: Use Docker multi-stage builds for frontend and BFF, run as non-root, with health checks and vulnerability scanning gate in CI.
- Rationale: Consistent deployments and hardened runtime posture.
- Alternatives considered:
  - Non-containerized deploy (rejected: inconsistent runtime/environment parity).
  - Single-container static-only app (rejected: PAT-protected proxy still required).

## Decision 7: UX System (Material + Liquid)
- Decision: Material-first interaction model with liquid visual treatment limited to decorative surfaces (hero/background/card accents), not critical action/state semantics.
- Rationale: Preserves accessibility and consistency while supporting the requested liquid visual identity.
- Alternatives considered:
  - Pure Material only (rejected due explicit liquid design request).
  - Fully liquid interaction model (rejected due accessibility and consistency risk).

## Decision 8: Asset Source Strategy
- Decision: Store editorial assets (images/media) in GitHub repository and reference via validated repository paths; serve through proxy with caching.
- Rationale: Keeps content and assets versioned together and simplifies editorial workflow.
- Alternatives considered:
  - Separate asset CDN upload workflow (deferred for later scale phase).

## Resolved Technical Context Values
- Language/Version: TypeScript (strict mode), React 18+
- Primary Dependencies: React, Material UI (MUI), react-markdown, remark-gfm, rehype-sanitize, Jest, React Testing Library
- Storage: GitHub repository content as system of record; optional lightweight cache for fetch efficiency
- Testing: Jest + RTL mandatory unit tests
- Target Platform: Modern web browsers (Chrome, Edge, Safari, Firefox)
- Project Type: React web app + TypeScript BFF proxy service
- Performance Goals: Initial list view render under 2s p95 for 100 posts; post detail render under 1.5s p95 (excluding first fetch cold-start)
- Constraints: No PAT in frontend, strict TypeScript, material accessibility baseline, containerized deployment
- Scale/Scope: MVP supports up to 5k posts, 50 concurrent editors, and public readers at moderate traffic
