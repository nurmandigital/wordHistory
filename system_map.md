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

- **save-version.ts** - Save current document as new version
- **restore-version.ts** - Restore document to specific version
- **read-docx.ts** - Read and display DOCX content
- **compare.ts** - Compare two documents word-by-word
- **compare-paragraphs.ts** - Compare two documents paragraph-by-paragraph
- **compare-versions.ts** - Compare two versions by versionId
- **explore-docx.ts** - Explore paragraphs in a document
- **explore-both.ts** - Explore paragraphs in two documents side-by-side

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

- `loadMetadata(documentPath: string): Metadata` - Load metadata.json
- `saveMetadata(documentPath: string, metadata: Metadata): void` - Save metadata.json
- `saveVersion(documentPath: string): Promise<string | null>` - Create new version with hash checking
- `restoreVersion(documentPath: string, versionId: string): void` - Restore to specific version

**Key Features:**

- SHA256 hash-based change detection
- Automatic duplicate prevention
- Backup creation before restore

#### compare.service.ts

Document comparison operations.

**Functions:**

- `compareWords(oldText: string, newText: string): WordChange[]` - Word-level diff
- `compareParagraphs(oldParagraphs: string[], newParagraphs: string[]): ParagraphChange[]` - Paragraph-level diff
- `compareVersions(documentPath: string, versionId1: string, versionId2: string | "current"): Promise<VersionComparisonResult>` - Compare two versions by ID

**Types:**

- `WordChange: { type: "added" | "removed" | "unchanged", value: string }`
- `ParagraphChange: { type: "added" | "removed" | "unchanged", value: string, index: number }`

### Types (`src/types/`)

TypeScript type definitions.

#### version.ts

```typescript
interface Version {
  id: string; // Format: YYYYMMDD_HHmmss
  filename: string; // Version file name
  hash: string; // SHA256 hash of document
  createdAt: string; // ISO timestamp
  note?: string; // Optional note
}
```

#### metadata.ts

```typescript
interface Metadata {
  document: string; // Original document name
  versions: Version[]; // Array of versions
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

### Utils (`src/utils/`)

#### hash.ts

File hashing utility.

**Functions:**

- `generateFileHash(filePath: string): string` - Generate SHA256 hash of file

## Data Flow

### Save Version Flow

```
save-version.ts (command)
    ↓
version.service.saveVersion()
    ↓
1. Generate hash using utils/hash
2. Load metadata
3. Compare with last version hash
4. If different: copy file & update metadata
5. If same: skip & notify user
```

### Restore Version Flow

```
restore-version.ts (command)
    ↓
version.service.restoreVersion()
    ↓
1. Load metadata
2. Find version by ID
3. Create backup of current file
4. Copy version file to document path
```

### Compare Flow

```
compare.ts (command)
    ↓
docx.service.readDocx() × 2
    ↓
compare.service.compareWords()
    ↓
Display diff output
```

### Compare Versions Flow

```
compare-versions.ts (command)
    ↓
compare.service.compareVersions()
    ↓
1. Load metadata (via version.service)
2. Find version files
3. Extract paragraphs (via docx.service)
4. Perform comparison (compareParagraphs)
5. Build structured result
6. Return VersionComparisonResult
```

## Storage Structure

```
docs/
├── skripsi.docx                    # Working document
├── skripsi.docx.backup            # Backup before restore
└── .wordhistory/
    ├── metadata.json              # Version metadata
    └── versions/
        ├── 20260608_204510.docx   # Version snapshots
        ├── 20260608_213543.docx
        └── ...
```

### metadata.json Structure

```json
{
  "document": "skripsi.docx",
  "versions": [
    {
      "id": "20260608_213543",
      "filename": "20260608_213543.docx",
      "hash": "86da60e7aa6deee7ded7114a3de237b0196d6d9aacd6ed64f49f69cb7bfc547a",
      "createdAt": "2026-06-08T14:35:43.692Z"
    }
  ]
}
```

## NPM Scripts

```json
{
  "save": "tsx src/commands/save-version.ts",
  "restore": "tsx src/commands/restore-version.ts",
  "read": "tsx src/commands/read-docx.ts",
  "compare": "tsx src/commands/compare.ts",
  "compare-paragraphs": "tsx src/commands/compare-paragraphs.ts",
  "compare-versions": "tsx src/commands/compare-versions.ts",
  "explore": "tsx src/commands/explore-docx.ts",
  "explore-both": "tsx src/commands/explore-both.ts"
}
```

## Dependencies

- **mammoth** - DOCX parsing and text extraction
- **diff** - Text and array diffing
- **dayjs** - Date formatting for version IDs
- **crypto** (Node.js built-in) - SHA256 hashing

## Key Design Decisions

1. **Hash-based Change Detection**: Uses SHA256 to detect actual content changes, preventing duplicate versions
2. **Immutable Version History**: Versions are never modified, only added
3. **Automatic Backup**: Creates backup before restore to prevent data loss
4. **Timestamp-based IDs**: Version IDs use `YYYYMMDD_HHmmss` format for clarity and sorting
5. **Separation of Concerns**: Commands only handle I/O, services contain all business logic
6. **Type Safety**: TypeScript interfaces ensure data structure consistency

## Testing Verification

All existing features verified working:

- ✅ Save version with hash-based duplicate detection
- ✅ Restore version with backup creation
- ✅ Read DOCX content
- ✅ Compare documents (word and paragraph level)
- ✅ Compare versions by versionId
- ✅ Explore document structure

## Future Considerations

- Unit tests for services
- CLI argument validation
- Version notes/descriptions
- Version pruning/cleanup utilities
- Diff visualization improvements
