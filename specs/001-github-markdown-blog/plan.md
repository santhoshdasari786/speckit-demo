# Implementation Plan: GitHub Markdown Blog with Publication States

**Branch**: `001-github-markdown-blog` | **Date**: 2026-03-28 | **Spec**: [/specs/001-github-markdown-blog/spec.md](./spec.md)
**Input**: Feature specification from `/specs/001-github-markdown-blog/spec.md`

**Note**: This template is filled in by the `/speckit.plan` command. See `.specify/templates/plan-template.md` for the execution workflow.

## Summary

Build a React + TypeScript blog application that renders markdown content from a GitHub
repository while enforcing three publication states (`draft`, `unpublished`, `published`).
Use a TypeScript backend-for-frontend proxy with PAT-based GitHub access to keep tokens off
the client, sanitize markdown rendering, provide Material-first UX with liquid visual style,
and enforce strict Jest unit-test quality gates.

## Technical Context

<!--
  ACTION REQUIRED: Replace the content in this section with the technical details
  for the project. The structure here is presented in advisory capacity to guide
  the iteration process.
-->

**Language/Version**: TypeScript 5.x (strict mode), React 18+  
**Primary Dependencies**: React, Material UI (MUI), react-markdown, remark-gfm,
rehype-sanitize, Jest, React Testing Library  
**Storage**: GitHub repository markdown and asset files as source of truth, optional proxy
cache for efficiency  
**Testing**: Jest + React Testing Library unit tests (mandatory for every behavior change)  
**Target Platform**: Web browsers (Chrome, Edge, Safari, Firefox)
**Project Type**: React web application with TypeScript BFF proxy  
**Performance Goals**: Blog list p95 < 2s for 100 posts; detail p95 < 1.5s after content is
available from proxy cache  
**Constraints**: PAT must never reach browser; strict TypeScript; markdown sanitization;
Material accessibility baseline; containerized deployment via Docker  
**Scale/Scope**: MVP up to 5k posts, 50 concurrent editors, moderate public read traffic

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- [x] Security controls defined: input validation, secret handling, dependency-risk checks,
      and mitigation for identified threats.
- [x] Stack compliance confirmed: React + TypeScript only, with TypeScript strict mode.
- [x] Testing plan includes mandatory unit tests for all changed behaviors.
- [x] UX plan maps to Material design patterns and accessibility expectations.
- [x] Quality gates defined: lint, formatting, typecheck, unit tests, and code review criteria.

## Project Structure

### Documentation (this feature)

```text
specs/001-github-markdown-blog/
├── plan.md              # This file (/speckit.plan command output)
├── research.md          # Phase 0 output (/speckit.plan command)
├── data-model.md        # Phase 1 output (/speckit.plan command)
├── quickstart.md        # Phase 1 output (/speckit.plan command)
├── contracts/           # Phase 1 output (/speckit.plan command)
└── tasks.md             # Phase 2 output (/speckit.tasks command - NOT created by /speckit.plan)
```

### Source Code (repository root)
<!--
  ACTION REQUIRED: Replace the placeholder tree below with the concrete layout
  for this feature. Delete unused options and expand the chosen structure with
  real paths (e.g., apps/admin, packages/something). The delivered plan must
  not include Option labels.
-->

```text
frontend/
├── src/
│   ├── app/
│   ├── components/
│   ├── features/
│   │   ├── posts/
│   │   ├── publication/
│   │   └── search/
│   ├── hooks/
│   ├── services/
│   ├── theme/
│   └── utils/
└── tests/
  └── unit/

backend/
├── src/
│   ├── api/
│   ├── github/
│   ├── security/
│   ├── publication/
│   └── utils/
└── tests/
  └── unit/

infra/
├── docker/
│   ├── frontend.Dockerfile
│   ├── backend.Dockerfile
│   └── nginx.conf
└── compose/
  └── docker-compose.yml
```

**Structure Decision**: Use full-stack structure with a React frontend and TypeScript BFF
backend to satisfy PAT security and separation of concerns while preserving strict
TypeScript end-to-end.

## Complexity Tracking

> **Fill ONLY if Constitution Check has violations that must be justified**

No constitution violations identified.

## Post-Design Constitution Re-Check

- [x] Security model remains server-side for GitHub credentials; PAT never exposed to
  client runtime.
- [x] Frontend implementation remains React + TypeScript strict.
- [x] Unit-test strategy remains mandatory with Jest for frontend and backend modules.
- [x] UX approach remains Material-first with liquid visual enhancements only on
  non-critical surfaces.
- [x] Quality gates remain enforceable via lint, typecheck, unit tests, and security scans.
