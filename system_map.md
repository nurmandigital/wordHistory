# system_map.md

## Purpose

This file is the authoritative source of truth for the Word History project architecture.

Before making any architectural decision, read this file.

---

## Project Root

```
wordHistory/
├── apps/
│   └── desktop/                  # Tauri + Vite React Desktop App (UI Layer)
│       ├── src-tauri/            # Tauri Rust desktop app configuration & build assets
│       ├── src/
│       │   ├── components/       # React components (document cards, timeline list, dialogs)
│       │   ├── layouts/          # Layout wrappers (MainLayout)
│       │   ├── pages/            # Main views (WorkspacePage, LogsPage)
│       │   ├── App.tsx           # Global state, router, and page switching
│       │   └── mockData.ts       # Mock data & fallback logic for web preview mode
├── src/
│   ├── commands/
│   │   ├── save-version.ts       # CLI entry: save a snapshot
│   │   ├── restore-version.ts    # CLI entry: restore a snapshot
│   │   ├── history.ts            # CLI entry: list version history
│   │   ├── compare-versions.ts   # CLI entry: compare two versions
│   │   ├── read-docx.ts          # CLI entry: print raw DOCX content (dev tool)
│   │   ├── explore-docx.ts       # CLI entry: print DOCX structure (dev tool)
│   │   └── workspace-bridge.ts   # CLI entry: bridge for Tauri desktop app
│   ├── services/
│   │   ├── version.service.ts    # Save/restore metadata & version DOCX files
│   │   ├── docx.service.ts       # Read/parse paragraphs from DOCX files
│   │   ├── compare.service.ts    # Word & paragraph level comparisons
│   │   ├── timeline.service.ts   # Generate version timeline for a document
│   │   └── workspace.service.ts  # Workspace registry & document status tracking
│   ├── types/
│   │   ├── comparison.ts         # Structs for comparisons & word diffs
│   │   ├── metadata.ts           # Structs for .wordhistory/metadata.json
│   │   ├── timeline.ts           # Structs for timeline entries
│   │   ├── version.ts            # Structs for individual versions & diff summaries
│   │   └── workspace.ts          # Structs for workspace registry & documents
│   └── utils/
│       ├── hash.ts               # SHA256 file hashing utility
│       ├── metadata-validator.ts # Metadata JSON schema validator & auto-migration
│       └── version-validator.ts  # Checks DOCX file readability & structure
├── tests/
│   ├── services/
│   │   ├── compare.test.ts
│   │   ├── timeline.test.ts
│   │   └── workspace.test.ts
│   └── utils/
│       └── metadata-validator.test.ts
├── .gitignore
├── Agents.md                     # AI agent instructions and development priorities
├── BACKLOG.md                    # Project backlog
├── ROADMAP.md                    # Project roadmap
├── WORKSPACE_REGISTRY_SPEC.md    # Specification for the workspace registry
├── package.json
├── tsconfig.json
├── vitest.config.ts              # Vitest test framework configuration
└── README.md
```

---

## npm Scripts

| Script             | File                               | Purpose                            |
| ------------------ | ---------------------------------- | ---------------------------------- |
| `save`             | `src/commands/save-version.ts`     | Save current document as a version |
| `restore`          | `src/commands/restore-version.ts`  | Restore a saved version            |
| `history`          | `src/commands/history.ts`          | List all saved versions            |
| `compare-versions` | `src/commands/compare-versions.ts` | Compare two saved versions         |
| `read`             | `src/commands/read-docx.ts`        | Print raw DOCX content (dev tool)  |
| `explore`          | `src/commands/explore-docx.ts`     | Print DOCX structure (dev tool)    |
| `test`             | N/A (runs Vitest runner)           | Run test suite once                |
| `test:watch`       | N/A (runs Vitest watch)            | Run test suite in watch mode       |
| `test:coverage`    | N/A (runs Vitest coverage)         | Generate coverage report           |

---

## Service Functions

### version.service.ts

| Function         | Signature                                                          | Description                                      |
| ---------------- | ------------------------------------------------------------------ | ------------------------------------------------ |
| `loadMetadata`   | `(documentPath: string) => Metadata`                               | Load and validate metadata from `.wordhistory`   |
| `saveMetadata`   | `(documentPath: string, metadata: Metadata) => void`               | Write metadata back to disk                      |
| `saveVersion`    | `(documentPath: string, note?: string) => Promise<string \| null>` | Create snapshot if there are changes since last  |
| `restoreVersion` | `(documentPath: string, versionId: string) => Promise<void>`       | Restore a version after verifying file integrity |

### docx.service.ts

| Function        | Signature                                 | Description                        |
| --------------- | ----------------------------------------- | ---------------------------------- |
| `readDocx`      | `(filePath: string) => Promise<string>`   | Read raw text from DOCX file       |
| `getParagraphs` | `(filePath: string) => Promise<string[]>` | Extract array of paragraphs (docx) |

### compare.service.ts

| Function            | Signature                                                                                                         | Description                                     |
| ------------------- | ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| `compareWords`      | `(oldText: string, newText: string) => WordChange[]`                                                              | Calculate word-level changes between two texts  |
| `compareParagraphs` | `(oldParagraphs: string[], newParagraphs: string[]) => ParagraphChange[]`                                         | Calculate paragraph-level changes               |
| `compareVersions`   | `(documentPath: string, versionId1: string, versionId2: string \| "current") => Promise<VersionComparisonResult>` | Compare two snapshots or one snapshot & current |

### timeline.service.ts

| Function      | Signature                                   | Description                                       |
| ------------- | ------------------------------------------- | ------------------------------------------------- |
| `getTimeline` | `(documentPath: string) => TimelineEntry[]` | Get read-only chronological list of version items |

### workspace.service.ts

| Function                 | Signature                                                                                      | Description                                                 |
| ------------------------ | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------- |
| `getDefaultRegistryPath` | `() => string`                                                                                 | Resolve workspace.json path based on OS AppData folders     |
| `loadRegistry`           | `(registryPath?: string) => WorkspaceRegistry`                                                 | Load workspace registry list                                |
| `saveRegistry`           | `(registry: WorkspaceRegistry, registryPath?: string) => void`                                 | Save workspace registry list                                |
| `addDocument`            | `(docPath: string, registryPath?: string) => Promise<WorkspaceDocumentWithStatus>`             | Add a new document tracking path to workspace               |
| `removeDocument`         | `(id: string, registryPath?: string) => Promise<void>`                                         | Remove a document from registry tracking                    |
| `relinkDocument`         | `(id: string, newPath: string, registryPath?: string) => Promise<WorkspaceDocumentWithStatus>` | Relink a missing document to a new file path                |
| `getDocumentsWithStatus` | `(registryPath?: string) => Promise<WorkspaceDocumentWithStatus[]>`                            | Load all documents with calculated status, count, and size  |
| `getDocumentHistory`     | `(id: string, registryPath?: string) => Promise<any>`                                          | Format and return history suitable for frontend UI timeline |

---

## Data Layer

### 1. Working Document Folder: `[document_folder]/.wordhistory/`

Every tracked document has a `.wordhistory` directory side-by-side with it, housing its snapshots and version logs.

```
[document_folder]/
├── document.docx
└── .wordhistory/
    ├── metadata.json
    └── versions/
        ├── 20260616_043000.docx
        ├── 20260616_044500.docx
        └── ...
```

#### Metadata File Schema (`metadata.json`)

```json
{
  "document": "document.docx",
  "currentVersion": {
    "versionId": "20260616_043000",
    "restoredAt": "2026-06-16T04:31:00.000Z"
  },
  "versions": [
    {
      "id": "20260616_043000",
      "filename": "20260616_043000.docx",
      "hash": "sha256_hash_here",
      "createdAt": "2026-06-16T04:30:00.000Z",
      "note": "Initial version",
      "diffSummary": {
        "added": 0,
        "modified": 0,
        "removed": 0
      }
    }
  ]
}
```

### 2. Workspace Registry: `workspace.json`

Keeps track of all documents managed by the application.

- **Default Path**:
  - Windows: `%APPDATA%\WordHistory\workspace.json`
  - macOS: `~/Library/Application Support/WordHistory/workspace.json`
  - Linux: `~/.config/WordHistory/workspace.json`

#### Registry Schema (`workspace.json`)

```json
{
  "documents": [
    {
      "id": "a1b2c3d4-e5f6-7a8b-9c0d-1e2f3a4b5c6d",
      "path": "D:\\Documents\\proposal.docx",
      "addedAt": "2026-06-16T04:00:00.000Z",
      "isPinned": false,
      "tags": ["proposal", "work"]
    }
  ]
}
```

---

## Type Definitions

### Metadata & Version (`src/types/metadata.ts` & `src/types/version.ts`)

```ts
export interface CurrentVersion {
  versionId: string | null;
  restoredAt?: string;
}

export interface DiffSummary {
  added: number;
  modified: number;
  removed: number;
}

export interface Version {
  id: string;
  filename: string;
  hash: string;
  createdAt: string;
  note?: string;
  diffSummary?: DiffSummary;
}

export interface Metadata {
  document: string;
  currentVersion: CurrentVersion;
  versions: Version[];
}
```

### Workspace Types (`src/types/workspace.ts`)

```ts
export type DocumentStatus =
  | "no_snapshot"
  | "up_to_date"
  | "changes_detected"
  | "missing";

export interface WorkspaceDocument {
  id: string;
  path: string;
  addedAt: string;
  isPinned?: boolean;
  tags?: string[];
}

export interface WorkspaceRegistry {
  documents: WorkspaceDocument[];
}

export interface WorkspaceDocumentWithStatus extends WorkspaceDocument {
  name: string;
  status: DocumentStatus;
  versionCount: number;
  lastUpdated: string | null;
  size: string;
}
```

### Timeline Types (`src/types/timeline.ts`)

```ts
export interface TimelineEntry {
  id: string;
  filename: string;
  createdAt: string;
  isCurrent: boolean;
  isLatest: boolean;
  note?: string;
  diffSummary?: DiffSummary;
}
```

### Comparison Types (`src/types/comparison.ts`)

```ts
export interface WordChange {
  type: "added" | "removed" | "unchanged";
  value: string;
  position: number;
}

export interface ParagraphComparison {
  index: number;
  type: "added" | "removed" | "unchanged" | "modified";
  oldContent: string | null;
  newContent: string | null;
  wordChanges?: WordChange[];
}

export interface VersionInfo {
  id: string;
  filename: string;
  hash: string;
  createdAt: string;
  note?: string;
  paragraphCount: number;
}

export interface VersionComparisonResult {
  documentName: string;
  oldVersion: VersionInfo;
  newVersion: VersionInfo;
  paragraphs: ParagraphComparison[];
  summary: {
    totalParagraphs: number;
    addedParagraphs: number;
    removedParagraphs: number;
    modifiedParagraphs: number;
    unchangedParagraphs: number;
  };
  comparedAt: string;
}
```

---

## Architecture Notes

1. **Thin CLI Commands**: Command files (`src/commands/`) remain thin wrappers that handle parsing command-line parameters and printing output/errors. They delegate all core logic to services.
2. **Local-First Core Services**: Services (`src/services/`) hold the core domain rules. All paths are resolved locally; there are no remote network calls.
3. **Tauri CLI Bridge**: The bridge script `src/commands/workspace-bridge.ts` integrates the React desktop application (frontend) with the TypeScript back-end. The desktop app spawns this bridge command to query document registries, retrieve history, save snapshots, and restore versions, receiving structured JSON output.
4. **Strict ES Modules**: To match runtime specifications, imports use the `.js` extension, and files avoid using CommonJS (`require` or `module.exports`).
