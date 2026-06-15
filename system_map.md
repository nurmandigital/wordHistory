# System Map - WordHistory

## Architecture Overview

The project follows a clean architecture pattern with clear separation between commands (entry points) and services (business logic).

```
src/
├── commands/          # Thin entry points - CLI commands
├── services/          # Business logic layer
├── types/            # TypeScript type definitions
└── utils/            # Utility functions
```

## Directory Structure

### Commands (`src/commands/`)

Thin entry points that parse arguments and call service functions.

- **save-version.ts** - Save current document as new version (supports optional snapshot message)
- **restore-version.ts** - Restore document to specific version (creates a `.backup` of the active file and updates `currentVersion` state)
- **read-docx.ts** - Read and display DOCX content
- **compare.ts** - Compare two documents word-by-word
- **compare-paragraphs.ts** - Compare two documents paragraph-by-paragraph
- **compare-versions.ts** - Compare two versions by versionId
- **explore-docx.ts** - Explore paragraphs in a document
- **explore-both.ts** - Explore paragraphs in two documents side-by-side
- **history.ts** - Display version history timeline (with active/latest indicators and paragraph-based diff summaries)

### Services (`src/services/`)

Business logic layer with core functionality.

#### docx.service.ts

Document reading operations.

**Functions:**

- `readDocx(filePath: string): Promise<string>` - Extract raw text from DOCX
- `getParagraphs(filePath: string): Promise<string[]>` - Extract paragraphs from DOCX

#### version.service.ts

Version control operations.

**Functions:**

- `loadMetadata(documentPath: string): Metadata` - Load metadata.json (validates contents first)
- `saveMetadata(documentPath: string, metadata: Metadata): void` - Save metadata.json
- `saveVersion(documentPath: string, note?: string): Promise<string | null>` - Create new version with hash checking and optional snapshot note
- `restoreVersion(documentPath: string, versionId: string): Promise<void>` - Restore to specific version, creates automatic `.backup`, and sets `currentVersion` in metadata

**Key Features:**

- SHA256 hash-based change detection (duplicate prevention)
- Automatic backup creation before restore
- Active version tracking via `currentVersion` schema

#### timeline.service.ts

Timeline retrieval operations.

**Functions:**

- `getTimeline(documentPath: string): TimelineEntry[]` - Load metadata and construct history entries with `isCurrent` and `isLatest` flags, sorted descending (newest first). Computes diff summaries for each version relative to its previous version.

#### compare.service.ts

Document comparison operations.

**Functions:**

- `compareWords(oldText: string, newText: string): WordChange[]` - Word-level diff
- `compareParagraphs(oldParagraphs: string[], newParagraphs: string[]): ParagraphChange[]` - Paragraph-level diff
- `compareVersions(documentPath: string, versionId1: string, versionId2: string | "current"): Promise<VersionComparisonResult>` - Compare two versions by ID

**Types:**

- `WordChange: { type: "added" | "removed" | "unchanged", value: string }`
- `ParagraphChange: { type: "added" | "removed" | "unchanged" | "modified", oldContent: string | null, newContent: string | null, index: number }`

### Types (`src/types/`)

TypeScript type definitions.

#### version.ts

```typescript
interface Version {
  id: string; // Format: YYYYMMDD_HHmmss
  filename: string; // Version file name (e.g. YYYYMMDD_HHmmss.docx)
  hash: string; // SHA256 hash of document content
  createdAt: string; // ISO timestamp
  note?: string; // Optional snapshot message/description
}
```

#### metadata.ts

```typescript
interface CurrentVersion {
  versionId: string | null;
  restoredAt?: string; // ISO timestamp
}

interface Metadata {
  document: string; // Original document name (e.g. skripsi.docx)
  currentVersion: CurrentVersion; // Track currently restored active version
  versions: Version[]; // Array of stored versions
}
```

#### timeline.ts

```typescript
interface TimelineEntry {
  id: string;
  filename: string;
  createdAt: string;
  note?: string; // Snapshot message
  isCurrent: boolean; // True if it is the currently restored version (fallback to latest if currentVersion is empty)
  isLatest: boolean; // True if it is the newest stored version
  diffSummary?: {
    added: number;
    removed: number;
    modified: number;
  };
}
```

#### comparison.ts

```typescript
interface VersionComparisonResult {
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

interface ParagraphComparison {
  index: number;
  type: "added" | "removed" | "unchanged" | "modified";
  oldContent: string | null;
  newContent: string | null;
  wordChanges?: WordChange[];
}

interface VersionInfo {
  id: string;
  filename: string;
  hash: string;
  createdAt: string;
  note?: string;
  paragraphCount: number;
}
```

### Utilities (`src/utils/`)

#### hash.ts

File hashing utility.

**Functions:**

- `generateFileHash(filePath: string): string` - Generate SHA256 hash of file content

#### metadata-validator.ts

Functions to validate, backup, and auto-recover `metadata.json`.

**Functions:**

- `validateMetadata(data: any, metadataPath: string): Metadata` - Validates parsed metadata object structure; throws `MetadataValidationError` on invalid data
- `backupCorruptedMetadata(metadataPath: string): string | null` - Creates a timestamped `.corrupted.TIMESTAMP` backup of the metadata file; returns backup path or null
- `MetadataValidationError` - Error class carrying `message`, `recoveryHint`, `metadataPath`, and optional `backupPath`

## Data Flow

### Save Version Flow

```
save-version.ts (command)
    ↓
version.service.saveVersion()
    ↓
1. Validate metadata.json integrity (auto-recover if corrupt)
2. Generate SHA256 hash using utils/hash
3. Compare with last stored version hash to check for duplicates
4. If different: copy file to versions/ & update metadata with optional note
5. Reset currentVersion to point to this new latest version
6. Save metadata.json
```

### Restore Version Flow

```
restore-version.ts (command)
    ↓
version.service.restoreVersion()
    ↓
1. Validate metadata.json integrity (auto-recover if corrupt)
2. Find target version by ID
3. Create backup of current document (skripsi.docx.backup)
4. Copy target version file over current document
5. Update currentVersion fields (versionId, restoredAt)
6. Save metadata.json
```

### History Timeline Flow

```
history.ts (command)
    ↓
timeline.service.getTimeline()
    ↓
1. Validate metadata.json integrity
2. Load all version entries sorted descending (newest first)
3. Check currentVersion in metadata:
   - If currentVersion.versionId exists, that version gets isCurrent = true
   - If currentVersion.versionId is null/empty, fallback to latest version gets isCurrent = true
4. For each version entry:
   - Retrieve predecessor version (older version in metadata order)
   - Read paragraphs of both versions
   - Run compareParagraphs to calculate diff counts (added, modified, removed)
5. Format and display timeline CLI with indicators:
   - [CURRENT] for active version
   - [LATEST] for newest version
   - "+A, -R, ~M" diff summary
```

### Compare Flow

```
compare.ts (command)
    ↓
docx.service.readDocx() × 2
    ↓
compare.service.compareWords()
    ↓
Display word-by-word diff output
```

### Compare Versions Flow

```
compare-versions.ts (command)
    ↓
compare.service.compareVersions()
    ↓
1. Load metadata (via version.service)
2. Find version files in .wordhistory/versions/
3. Extract paragraphs (via docx.service)
4. Perform comparison (compareParagraphs)
5. Build structured result (added, modified, removed counts)
6. Return VersionComparisonResult
```

## Storage Structure

```
docs/
├── skripsi.docx                    # Working document
├── skripsi.docx.backup            # Backup of working document created on restore
└── .wordhistory/
    ├── metadata.json              # Version database metadata
    ├── backup/                    # Auto-recovery backups of corrupted metadata.json
    └── versions/
        ├── 20260608_204510.docx   # Version snapshots named by versionId
        ├── 20260608_213543.docx
        └── ...
```

## NPM Scripts

```json
{
  "save": "tsx src/commands/save-version.ts",
  "restore": "tsx src/commands/restore-version.ts",
  "history": "tsx src/commands/history.ts",
  "read": "tsx src/commands/read-docx.ts",
  "compare": "tsx src/commands/compare.ts",
  "compare-paragraphs": "tsx src/commands/compare-paragraphs.ts",
  "compare-versions": "tsx src/commands/compare-versions.ts",
  "explore": "tsx src/commands/explore-docx.ts",
  "explore-both": "tsx src/commands/explore-both.ts"
}
```

## Dependencies

- **mammoth** - DOCX parsing and text/paragraph extraction
- **diff** - Text and array diffing (word-level and paragraph-level)
- **dayjs** - Date formatting for version IDs and metadata timestamps
- **crypto** (Node.js built-in) - SHA256 hashing

## Key Design Decisions

1. **Hash-based Change Detection**: Uses SHA256 of document content to prevent storing duplicate version files.
2. **Immutable Version Storage**: Old snapshot files are never overwritten or changed.
3. **Fail-safe Restore**: Creates a working copy backup (`skripsi.docx.backup`) before overwriting it.
4. **Current Version Fallback**: If the metadata `currentVersion` is empty (e.g. after fresh save/clone), the latest saved version is treated as the active current version.
5. **Auto-Recovery Metadata Validation**: If `metadata.json` becomes corrupted, the system automatically backs it up and reconstructs a new metadata file using files present in the `versions/` folder.

## Testing Verification

All features verified working. Results of manual test scenarios for diff summaries:

- **Pure Addition**: Adding a single paragraph results in exactly `+1` added paragraph.
- **Pure Deletion**: Deleting a single paragraph results in exactly `-1` removed paragraph.
- **Pure Modification**: Modifying a paragraph's content results in exactly `~1` modified paragraph.
- **Paragraph Split**: Splitting one paragraph into two paragraphs results in `~1` modified paragraph (the first part) and `+1` added paragraph (the second part).
