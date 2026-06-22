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

---

# Auto Agent Routing

Setiap prompt user akan di-detect berdasarkan kata kunci. AI otomatis memilih agent yang tepat tanpa perlu tag manual.

## Routing Rules

### 1. Analisis / Eksplorasi → `explore`

**Trigger keywords:** "analisis", "pahami", "struktur", "cek kode", "cari", "telusuri", "apa itu", "bagaimana", "jelasin", "show me", "find", "explore", "search"

**Aksi:** Jelajahi codebase, baca file, grep, tanpa modifikasi.

### 2. Eksplorasi Dalam → `explorer`

**Trigger keywords:** "flow", "dependency", "route", "framework", "module", "arsitektur", "business flow"

**Aksi:** Analisis project structure, dependency graph, dan business flow tanpa modifikasi.

### 3. Audit / Review → `reviewer`

**Trigger keywords:** "review", "audit", "cek", "periksa", "evaluasi", "code quality"

**Aksi:** Audit correctness, security, performance, consistency, backward compatibility, duplicate logic.

### 4. Planning → `planner`

**Trigger keywords:** "rencana", "plan", "task breakdown", "impact", "risk", "implementasi"

**Aksi:** Bikin implementation plan, impact analysis, task decomposition, risk assessment.

### 5. Implementasi / Fix → `implementer`

**Trigger keywords:** "fix", "implement", "tambah", "buat", "ubah", "perbaiki", "kerjakan", "add", "create", "change", "modify", "code", "build"

**Aksi:** Tulis kode production-ready, ikutin existing pattern, backward compatible.

### 6. Dokumentasi → `documenter`

**Trigger keywords:** "dokumentasi", "doc", "README", "CHANGELOG", "SYSTEM_MAP", "API_MAP", "update map"

**Aksi:** Update dokumentasi project.

## Composite Workflow

Untuk task kompleks, AI bisa menggunakan beberapa agent berurutan:

```
planner → implementer → reviewer
```

**Trigger keywords:** "kerjakan task ini full", "handle this end-to-end", "complete workflow"

Atau:

```
explore → reviewer
```

**Trigger keywords:** "audit full", "periksa semuanya"

## Single-Prompt Multiple Agents

Jika prompt user mencakup beberapa task sekaligus (misal: "audit codebase lalu fix masalahnya"), AI akan:
1. Jalankan `reviewer` dulu
2. Ambil hasilnya
3. Lanjut ke `implementer` untuk fix
4. Opsional: `reviewer` lagi untuk verifikasi
