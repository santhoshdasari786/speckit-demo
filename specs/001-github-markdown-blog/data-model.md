# Data Model: GitHub Markdown Blog

## Entity: RepositorySource
- Purpose: Defines where blog content and assets are loaded from.
- Fields:
  - `id` (string, immutable)
  - `owner` (string, required)
  - `repo` (string, required)
  - `branch` (string, default `main`)
  - `contentPath` (string, required, normalized)
  - `assetsPath` (string, optional)
  - `syncIntervalSeconds` (number, optional)
  - `createdAt` (ISO datetime)
  - `updatedAt` (ISO datetime)
- Validation:
  - `owner`, `repo`, `contentPath` must be non-empty and sanitized.
  - Paths must not contain traversal tokens (`..`).

## Entity: BlogPost
- Purpose: Canonical post representation derived from markdown + frontmatter.
- Fields:
  - `id` (string, deterministic hash of repository path)
  - `slug` (string, unique)
  - `title` (string, required)
  - `excerpt` (string, optional)
  - `bodyMarkdown` (string, required)
  - `bodyHtmlSanitized` (string, derived render cache)
  - `state` (enum: `draft` | `unpublished` | `published`)
  - `tags` (string[])
  - `author` (string, optional)
  - `publishedAt` (ISO datetime, required when `state=published`)
  - `sourcePath` (string, required)
  - `assetRefs` (string[])
  - `updatedAt` (ISO datetime)
- Validation:
  - `slug` must match `^[a-z0-9-]+$`.
  - `state=published` requires `publishedAt` and non-empty `title`/`bodyMarkdown`.
  - Markdown rendering must pass sanitization policy before publishing.

## Entity: PublicationEvent
- Purpose: Audit trail for state changes.
- Fields:
  - `id` (string)
  - `postId` (string, required)
  - `slug` (string, required)
  - `previousState` (enum)
  - `newState` (enum)
  - `changedBy` (string, required)
  - `reason` (string, optional)
  - `changedAt` (ISO datetime, required)
- Validation:
  - `previousState` and `newState` must be different.
  - `changedBy` must map to authenticated actor identity.

## Entity: ContentSyncResult
- Purpose: Tracks content synchronization and visibility refresh outcomes.
- Fields:
  - `syncId` (string)
  - `repositorySourceId` (string)
  - `startedAt` (ISO datetime)
  - `completedAt` (ISO datetime, optional)
  - `status` (enum: `running` | `success` | `failed`)
  - `postsDiscovered` (number)
  - `postsUpdated` (number)
  - `errors` (array of structured error records)
- Validation:
  - `completedAt` required when `status` is terminal (`success`/`failed`).

## Relationships
- `RepositorySource` 1 -> many `BlogPost`
- `BlogPost` 1 -> many `PublicationEvent`
- `RepositorySource` 1 -> many `ContentSyncResult`

## State Transitions: BlogPost.state
- Allowed transitions:
  - `draft` -> `unpublished`
  - `draft` -> `published` (if publish validations pass)
  - `unpublished` -> `published`
  - `published` -> `unpublished`
  - `unpublished` -> `draft`
- Forbidden transitions:
  - Any transition that skips validation requirements for target state.
- Business rules:
  - Public APIs only return `published` posts.
  - Any successful transition must emit a `PublicationEvent`.
