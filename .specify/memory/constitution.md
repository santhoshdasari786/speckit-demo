<!--
Sync Impact Report
- Version change: 0.0.0 -> 1.0.0
- Modified principles:
	- Placeholder Principle 1 -> I. Security Is Non-Negotiable
	- Placeholder Principle 2 -> II. React + TypeScript Only
	- Placeholder Principle 3 -> III. Unit Tests Are Mandatory
	- Placeholder Principle 4 -> IV. Material User Experience Standard
	- Placeholder Principle 5 -> V. Code Quality and Standards Compliance
- Added sections:
	- Technical Standards and Constraints
	- Delivery Workflow and Quality Gates
- Removed sections:
	- None
- Templates requiring updates:
	- ✅ updated: .specify/templates/plan-template.md
	- ✅ updated: .specify/templates/spec-template.md
	- ✅ updated: .specify/templates/tasks-template.md
	- ⚠ pending: .specify/templates/commands/*.md (directory not present in repository)
- Follow-up TODOs:
	- None
-->

# Rakki Sreenu Demo Constitution

## Core Principles

### I. Security Is Non-Negotiable
All delivered code MUST implement secure-by-default behavior. Every feature MUST include
threat-aware input validation, output encoding where relevant, and least-privilege access
patterns. Secrets MUST NOT be hard-coded or committed. Dependencies MUST be reviewed for
known vulnerabilities before merge. Security findings with High or Critical severity MUST
be fixed before release.
Rationale: Security defects create immediate business and user risk and are more expensive
to remediate after deployment.

### II. React + TypeScript Only
All application code MUST be implemented as a React application using TypeScript. New
runtime code in JavaScript is prohibited. TypeScript strict mode MUST be enabled and
maintained. Type bypasses (`any`, unchecked casts, and suppressions) MUST include a
documented justification and a tracked cleanup task.
Rationale: A single typed frontend stack improves maintainability, onboarding speed, and
defect prevention.

### III. Unit Tests Are Mandatory
Every behavior change MUST include unit tests that validate happy path, error path, and
critical edge cases. A change is not complete until related unit tests pass in CI. Merged
changes MUST NOT reduce test coverage for touched modules unless explicitly approved with
written risk acceptance.
Rationale: Mandatory unit testing provides fast regression detection and safer iteration.

### IV. Material User Experience Standard
User interfaces MUST follow Material design guidance for navigation, layout, states,
feedback, and accessibility. Components MUST provide clear loading, error, and empty
states. Keyboard interaction and semantic markup MUST be preserved for all interactive UI
elements.
Rationale: Consistent, accessible UX improves task completion, usability, and trust.

### V. Code Quality and Standards Compliance
Code MUST pass linting, formatting, type checks, and review gates before merge. Changes
MUST be minimal, readable, and maintainable; unnecessary complexity is prohibited.
Pull requests MUST include clear scope, test evidence, and risk notes. Architectural
decisions MUST follow established project standards unless an exception is explicitly
documented and approved.
Rationale: Enforced standards reduce long-term maintenance cost and prevent quality drift.

## Technical Standards and Constraints

- Runtime stack MUST be React + TypeScript only.
- TypeScript configuration MUST keep strict type-checking enabled.
- Unit test framework and lint/typecheck tooling MUST run in local and CI workflows.
- Security checks (dependency audit and static analysis when available) MUST run before
	release and SHOULD run on pull requests.
- UI implementation MUST use Material-aligned components/patterns and meet accessibility
	baseline expectations (keyboard access, focus visibility, semantic roles, and color
	contrast compliance with adopted design tokens).

## Delivery Workflow and Quality Gates

1. Specification MUST define security impact, test strategy, and UX acceptance criteria.
2. Implementation plans MUST include explicit constitution checks before and after design.
3. Tasks MUST include unit-test work for each user story and required quality/security
	 checks.
4. Pull requests MUST include evidence of passing lint, typecheck, and unit tests.
5. Releases MUST be blocked if unresolved High/Critical security issues remain.

## Governance

This constitution overrides conflicting local conventions and templates. Amendments MUST
be proposed in writing, include rationale and migration impact, and be approved by project
maintainers before adoption.

Versioning policy:
- MAJOR: incompatible governance changes or principle removals/redefinitions.
- MINOR: new principle/section or materially expanded mandatory guidance.
- PATCH: clarifications, wording improvements, and non-semantic refinements.

Compliance review policy:
- Every plan, spec, and task artifact MUST pass constitution alignment checks.
- Every pull request review MUST verify compliance with all Core Principles.
- Exceptions MUST be time-bound, explicitly documented, and approved by maintainers.

**Version**: 1.0.0 | **Ratified**: 2026-03-28 | **Last Amended**: 2026-03-28
