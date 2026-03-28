# Tasks: GitHub Markdown Blog with Publication States

**Input**: Design documents from `/specs/001-github-markdown-blog/`
**Prerequisites**: plan.md (required), spec.md (required for user stories), research.md, data-model.md, contracts/

**Tests**: Unit test tasks are mandatory for each user story and MUST be completed before implementation is considered done.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to (e.g., US1, US2, US3)
- Include exact file paths in descriptions

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize React + TypeScript frontend, TypeScript backend proxy, and baseline toolchain.

- [x] T001 Initialize workspace scripts and package manager workspaces in package.json
- [x] T002 Create frontend app bootstrap and strict TS config in frontend/package.json and frontend/tsconfig.json
- [x] T003 Create backend service bootstrap and strict TS config in backend/package.json and backend/tsconfig.json
- [x] T004 [P] Configure Jest + RTL for frontend unit tests in frontend/jest.config.ts and frontend/tests/unit/setupTests.ts
- [x] T005 [P] Configure Jest for backend unit tests in backend/jest.config.ts and backend/tests/unit/setupTests.ts
- [x] T006 [P] Configure lint and formatting rules in .eslintrc.cjs and .prettierrc
- [x] T007 Add root quality-gate scripts in package.json for lint, typecheck, and test
- [x] T008 [P] Add Docker compose baseline for frontend/backend services in infra/compose/docker-compose.yml

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Implement shared security, domain contracts, GitHub PAT handling, and design-system foundations required by all stories.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [x] T009 Implement backend environment schema validation for PAT and repo settings in backend/src/security/env.ts
- [x] T010 [P] Implement PAT-aware GitHub API client with sanitized headers and retries in backend/src/github/client.ts
- [x] T011 [P] Implement shared API error model and mapper in backend/src/utils/apiError.ts
- [x] T012 [P] Implement core domain types and enums (`BlogPost`, `PublicationState`) in backend/src/publication/types.ts
- [x] T013 [P] Implement frontend shared API/domain types in frontend/src/features/posts/types.ts
- [x] T014 Implement markdown sanitization policy for rendered post output in backend/src/publication/markdownSanitizer.ts
- [x] T015 Implement Material + liquid design tokens and theme setup in frontend/src/theme/theme.ts
- [x] T016 [P] Implement backend auth guard and role check for manager endpoints in backend/src/security/authGuard.ts
- [x] T017 Add CI workflow for lint, typecheck, unit tests, and dependency audit in .github/workflows/ci.yml

**Checkpoint**: Foundation ready - user story implementation can now begin in parallel

---

## Phase 3: User Story 1 - Read Published Blog Content (Priority: P1) 🎯 MVP

**Goal**: Readers can browse and open published markdown posts rendered from GitHub content.

**Independent Test**: With a configured repository containing mixed-state posts, list/detail routes return only published posts and render sanitized markdown content.

### Tests for User Story 1 (MANDATORY) ⚠️

> **NOTE: Write these tests FIRST, ensure they FAIL before implementation**

- [x] T018 [P] [US1] Add backend unit test for published-only filtering in backend/tests/unit/publication/listPublishedPosts.test.ts
- [x] T019 [P] [US1] Add backend unit test for markdown sanitization and HTML safety in backend/tests/unit/publication/renderMarkdown.test.ts
- [x] T020 [P] [US1] Add frontend unit test for post list rendering and published visibility in frontend/tests/unit/features/posts/PostList.test.tsx
- [x] T021 [P] [US1] Add frontend unit test for post detail markdown rendering state in frontend/tests/unit/features/posts/PostDetail.test.tsx

### Implementation for User Story 1

- [x] T022 [US1] Implement repository content loader for markdown and frontmatter in backend/src/github/contentLoader.ts
- [x] T023 [US1] Implement published post query service in backend/src/publication/postQueryService.ts
- [x] T024 [US1] Implement GET /posts endpoint controller using published default visibility in backend/src/api/posts/listPostsHandler.ts
- [x] T025 [US1] Implement GET /posts/{slug} endpoint controller with visibility checks in backend/src/api/posts/getPostBySlugHandler.ts
- [x] T026 [US1] Implement frontend API client for list/detail post retrieval in frontend/src/services/postsApi.ts
- [x] T027 [US1] Implement blog list page with Material cards and liquid hero surface in frontend/src/features/posts/PostListPage.tsx
- [x] T028 [US1] Implement blog detail page with sanitized markdown rendering in frontend/src/features/posts/PostDetailPage.tsx
- [x] T029 [US1] Add loading/empty/error UI states and accessibility labels for reader flow in frontend/src/features/posts/components/PostStates.tsx
- [x] T030 [US1] Wire routes for post list/detail in frontend/src/app/routes.tsx
- [x] T031 [US1] Verify US1 gates in frontend/package.json and backend/package.json test scripts

**Checkpoint**: User Story 1 should be fully functional and independently testable

---

## Phase 4: User Story 2 - Manage Publication States (Priority: P2)

**Goal**: Content managers can change post states (`draft`, `unpublished`, `published`) with audited transitions.

**Independent Test**: Authenticated manager updates a post state via API; transition rules are enforced; reader-visible content reflects state rules after sync/refresh.

### Tests for User Story 2 (MANDATORY) ⚠️

- [x] T032 [P] [US2] Add backend unit test for allowed/blocked state transitions in backend/tests/unit/publication/stateTransitionRules.test.ts
- [x] T033 [P] [US2] Add backend unit test for publication event creation on state change in backend/tests/unit/publication/publicationEventService.test.ts
- [x] T034 [P] [US2] Add backend unit test for manager authorization on PATCH state endpoint in backend/tests/unit/api/posts/updatePostStateAuth.test.ts
- [x] T035 [P] [US2] Add frontend unit test for manager state-control component behavior in frontend/tests/unit/features/publication/PublicationStateControl.test.tsx

### Implementation for User Story 2

- [x] T036 [US2] Implement state transition validation rules in backend/src/publication/stateTransitionRules.ts
- [x] T037 [US2] Implement publication event service and actor/timestamp recording in backend/src/publication/publicationEventService.ts
- [x] T038 [US2] Implement PATCH /posts/{slug}/state endpoint handler in backend/src/api/posts/updatePostStateHandler.ts
- [x] T039 [US2] Implement GET /posts with authorized state filter support in backend/src/api/posts/listPostsHandler.ts
- [x] T040 [US2] Implement manager state update API client in frontend/src/services/publicationApi.ts
- [x] T041 [US2] Implement manager state control UI with Material inputs and confirmations in frontend/src/features/publication/PublicationStateControl.tsx
- [x] T042 [US2] Integrate state-control actions into post detail manager view in frontend/src/features/posts/PostDetailPage.tsx
- [x] T043 [US2] Add sync trigger flow for manager updates in frontend/src/features/publication/SyncNowAction.tsx and backend/src/api/sync/triggerSyncHandler.ts
- [x] T044 [US2] Verify US2 gates in frontend/package.json and backend/package.json test scripts

**Checkpoint**: User Stories 1 and 2 should both work independently

---

## Phase 5: User Story 3 - Handle Repository and Content Errors Gracefully (Priority: P3)

**Goal**: Users receive clear actionable feedback when GitHub content is unavailable or malformed.

**Independent Test**: Simulated GitHub outages, malformed markdown, and missing metadata produce stable API responses and user-friendly UI error states.

### Tests for User Story 3 (MANDATORY) ⚠️

- [x] T045 [P] [US3] Add backend unit test for GitHub outage/retry and error mapping in backend/tests/unit/github/clientFailureModes.test.ts
- [x] T046 [P] [US3] Add backend unit test for malformed frontmatter handling in backend/tests/unit/publication/frontmatterValidation.test.ts
- [x] T047 [P] [US3] Add frontend unit test for error and retry UI behavior in frontend/tests/unit/features/posts/PostErrorStates.test.tsx
- [x] T048 [P] [US3] Add frontend unit test for empty-content UI behavior in frontend/tests/unit/features/posts/PostEmptyState.test.tsx

### Implementation for User Story 3

- [x] T049 [US3] Implement backend structured error mapping for GitHub/network failures in backend/src/github/errorMapper.ts
- [x] T050 [US3] Implement backend content validation and fallback handling for malformed posts in backend/src/publication/contentValidationService.ts
- [x] T051 [US3] Implement API health endpoint and readiness details in backend/src/api/health/getHealthHandler.ts
- [x] T052 [US3] Implement frontend retry flow and user-safe error messaging in frontend/src/features/posts/components/PostStates.tsx
- [x] T053 [US3] Implement frontend no-content guidance and next-step messaging in frontend/src/features/posts/components/NoPostsState.tsx
- [x] T054 [US3] Add telemetry-safe error logging (no PAT leakage) in backend/src/utils/utils.ts and frontend/src/utils/logger.ts
- [x] T055 [US3] Verify US3 gates in frontend/package.json and backend/package.json test scripts

**Checkpoint**: All user stories should now be independently functional

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Hardening, containerization, and final quality checks across all stories.

- [x] T056 [P] Add frontend multi-stage container build in infra/docker/frontend.Dockerfile
- [x] T057 [P] Add backend multi-stage container build with non-root runtime in infra/docker/backend.Dockerfile
- [x] T058 [P] Add reverse-proxy and security headers config in infra/docker/nginx.conf
- [x] T059 Add Docker compose wiring for health checks and envs in infra/compose/docker-compose.yml
- [x] T060 [P] Document PAT setup, rotation, and local run validation in specs/001-github-markdown-blog/quickstart.md
- [x] T061 [P] Update API contract for final endpoint behaviors in specs/001-github-markdown-blog/contracts/blog-api.openapi.yaml
- [x] T062 Run full validation and record outcomes in specs/001-github-markdown-blog/checklists/requirements.md

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies - can start immediately
- **Foundational (Phase 2)**: Depends on Setup completion - blocks all user stories
- **User Stories (Phase 3+)**: Depend on Foundational phase completion
- **Polish (Phase 6)**: Depends on all implemented user stories

### User Story Dependencies

- **US1 (P1)**: Starts after Foundational, no dependency on other stories
- **US2 (P2)**: Starts after Foundational, depends on US1 read models/endpoints for integration but remains independently testable
- **US3 (P3)**: Starts after Foundational and can run in parallel with US2 after shared error model is available

### Within Each User Story

- Write unit tests first and confirm they fail
- Implement backend services before API handlers
- Implement API handlers before frontend service integration
- Add/verify UI states and accessibility before closing story
- Re-run lint, typecheck, and unit tests before checkpoint

### Dependency Graph

- Setup -> Foundational -> US1 -> US2 -> Polish
- Setup -> Foundational -> US3 -> Polish

---

## Parallel Execution Examples

### User Story 1

```bash
Task: "T018 [US1] backend published filtering test in backend/tests/unit/publication/listPublishedPosts.test.ts"
Task: "T019 [US1] backend markdown safety test in backend/tests/unit/publication/renderMarkdown.test.ts"
Task: "T020 [US1] frontend post list test in frontend/tests/unit/features/posts/PostList.test.tsx"
Task: "T021 [US1] frontend post detail test in frontend/tests/unit/features/posts/PostDetail.test.tsx"
```

### User Story 2

```bash
Task: "T032 [US2] transition rule test in backend/tests/unit/publication/stateTransitionRules.test.ts"
Task: "T033 [US2] publication event test in backend/tests/unit/publication/publicationEventService.test.ts"
Task: "T034 [US2] auth guard test in backend/tests/unit/api/posts/updatePostStateAuth.test.ts"
Task: "T035 [US2] manager control UI test in frontend/tests/unit/features/publication/PublicationStateControl.test.tsx"
```

### User Story 3

```bash
Task: "T045 [US3] backend failure mapping test in backend/tests/unit/github/clientFailureModes.test.ts"
Task: "T046 [US3] malformed frontmatter test in backend/tests/unit/publication/frontmatterValidation.test.ts"
Task: "T047 [US3] frontend retry UI test in frontend/tests/unit/features/posts/PostErrorStates.test.tsx"
Task: "T048 [US3] frontend empty state test in frontend/tests/unit/features/posts/PostEmptyState.test.tsx"
```

---

## Implementation Strategy

### MVP First (US1 Only)

1. Complete Phase 1 and Phase 2
2. Complete all US1 tests and implementation tasks (T018-T031)
3. Validate US1 independently with quickstart scenarios
4. Demo/deploy MVP with published-only reading flow

### Incremental Delivery

1. Ship MVP (US1)
2. Add publication management (US2)
3. Add robust error handling and resilience (US3)
4. Complete cross-cutting hardening in Phase 6

### Parallel Team Strategy

1. Team A: Backend services and API handlers
2. Team B: Frontend views and UX states
3. Team C: Test authoring, container hardening, and CI quality gates
