# Word History

Git-like version history for DOCX documents.

## Quick Start

### Save Version

```bash
npm run save
```

Saves current `docs/skripsi.docx` as a new version with hash-based duplicate detection.

### Restore Version

```bash
npm run restore <versionId>
```

Example:

```bash
npm run restore 20260608_223720
```

### View Version History Timeline

```bash
npm run history
```

Shows the complete history timeline of saved versions, indicating which version is currently active (`[CURRENT]`) and which is the latest (`[LATEST]`).

### Compare Versions

```bash
npm run compare-versions <versionId1> <versionId2>
```

Examples:

```bash
# Compare two saved versions
npm run compare-versions 20260608_223720 20260608_224119

# Compare version with current document
npm run compare-versions 20260608_223720 current
```

### Read Document

```bash
npm run read
```

Display content of `docs/skripsi.docx`.

### Compare Documents

```bash
npm run compare
```

Word-level comparison between `docs/v1.docx` and `docs/v2.docx`.

```bash
npm run compare-paragraphs
```

Paragraph-level comparison between `docs/v1.docx` and `docs/v2.docx`.

### Explore Document

```bash
npm run explore
```

List all paragraphs in `docs/skripsi.docx`.

```bash
npm run explore-both
```

List paragraphs in both `docs/v1.docx` and `docs/v2.docx` side-by-side.

## Storage Structure

```
docs/
├── skripsi.docx                    # Working document
├── skripsi.docx.backup            # Backup before restore
└── .wordhistory/
    ├── metadata.json              # Version metadata
    └── versions/
        ├── 20260608_204510.docx   # Version snapshots
        └── ...
```

## Features

- ✅ Hash-based duplicate detection
- ✅ Automatic version timestamping
- ✅ Backup before restore
- ✅ Version comparison with structured output
- ✅ Paragraph and word-level diffing
- ✅ Current version tracking and timeline visualization

## Tech Stack

- TypeScript (ESM)
- Node.js
- tsx (TypeScript runner)
- mammoth (DOCX parsing)
- diff (text diffing)
