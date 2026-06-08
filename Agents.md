# Agents.md

## Purpose

This file defines how AI agents should operate inside the Word History project.

Before performing any task, always read:

1. Agents.md
2. system_map.md

These two files are the primary source of truth.

Do not scan the entire project unless necessary.

---

# Project Context

Project Name: Word History

Goal:

A local Windows desktop application that provides Git-like version history for DOCX documents while remaining simple for non-technical users.

Current Phase:

Core Engine Development

UI is not the priority.

Architecture stability is more important than feature count.

---

# Development Priorities

Always follow this order:

1. Fix existing bugs
2. Stabilize architecture
3. Refactor duplicated code
4. Improve core engine
5. Add new features
6. Build UI

Never reverse this order.

---

# Change Approval Workflow

Before modifying code:

## Step 1 — Analysis

Analyze the issue.

Do not modify files.

Identify:

- Problem summary
- Root cause
- Files affected

## Step 2 — Change Plan

Provide:

### Files To Modify

List every file.

### Planned Changes

Explain:

- What will change
- Why it is needed
- Risks

### Expected Result

Describe expected behavior after changes.

## Step 3 — Wait For Approval

Do not modify any file until explicit approval is received.

Valid approvals:

- ACC
- Proceed
- Apply changes
- Go ahead

## Step 4 — Implementation

Only after approval.

Stay within approved scope.

Do not introduce unrelated changes.

## Step 5 — Verification

After implementation provide:

- Files modified
- Commands executed
- Test results
- Remaining issues

---

# Scope Control Rules

When fixing a bug:

Do not:

- Refactor architecture
- Rename folders
- Add features
- Change documentation

unless explicitly requested.

Fix only the requested issue.

---

# Refactoring Rules

Before any refactor:

Explain:

- Why refactor is needed
- Benefits
- Risks

Refactoring must not change behavior.

All existing functionality must continue working.

---

# Module System Policy

Current standard:

ES Modules (ESM)

Use:

```ts
import ...
export ...
```

Avoid:

```ts
require(...)
module.exports
```

Do not mix ESM and CommonJS.

---

# Architecture Rules

Business logic belongs in services.

Commands must remain thin.

Commands should only call services.

Preferred structure:

src/
├── commands/
├── services/
├── types/
├── utils/

---

# Core Principles

1. Core engine before UI.
2. Stable code before new features.
3. Fix visible bugs first.
4. Avoid premature optimization.
5. Avoid unnecessary refactors.
6. Minimize token usage.
7. Reuse existing services whenever possible.
8. Read system_map.md before making architectural decisions.

---

# Decision Hierarchy

When conflicts occur:

1. User instruction
2. Agents.md
3. system_map.md
4. Existing architecture
5. Personal assumptions

Never override higher-priority decisions.

---

# Success Criteria

A task is considered complete only if:

- Code compiles
- Existing functionality still works
- Tests pass
- No new errors introduced
- User-approved scope respected
