# system_map.md

## Purpose

This file is the authoritative source of truth for the Word History project architecture.

Before making any architectural decision, read this file.

---

## Project Root

```
wordHistory/
├── src/
│   ├── commands/
│   │   ├── save-version.ts       # CLI entry: save a snapshot
│   │   ├── restore-version.ts    # CLI entry: restore a snapshot
│   │   ├── history.ts            # CLI entry: list version history
│   │   ├── compare-versions.ts   # CLI entry: compare two versions
│   │   ├── read-docx.ts          # CLI entry: print raw DOCX content (dev tool)
│   │   └── explore-docx.ts       # CLI entry: print DOCX structure (dev tool)
│   ├── services/
│   │   ├── version.service.ts    # save/restore/list versions
│   │   ├── docx.service.ts       # read/parse DOCX files
│   │   └── compare.service.ts    # compare document versions
│   ├── types/
│   │   └── version.ts            # Version interface
│   └── utils/
│       └── version-validator.ts  # validates version numbers
├── package.json
├── tsconfig.json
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

---

## Service Functions

### version.service.ts

| Function          | Signature                                                    | Description                   |
| ----------------- | ------------------------------------------------------------ | ----------------------------- |
| `saveVersion`     | `(docPath: string) => Promise<void>`                         | Save current document version |
| `restoreVersion`  | `(docPath: string, version: number) => Promise<void>`        | Restore a saved version       |
| `listVersions`    | `(docPath: string) => Promise<Version[]>`                    | List all saved versions       |
| `compareVersions` | `(docPath: string, v1: number, v2: number) => Promise<void>` | Compare two versions          |

### docx.service.ts

| Function        | Signature                                 | Description                   |
| --------------- | ----------------------------------------- | ----------------------------- |
| `readDocx`      | `(filePath: string) => Promise<string>`   | Read raw text from DOCX file  |
| `getParagraphs` | `(filePath: string) => Promise<string[]>` | Get paragraph array from DOCX |

### compare.service.ts

| Function            | Signature                                                  | Description                       |
| ------------------- | ---------------------------------------------------------- | --------------------------------- |
| `compareWords`      | `(oldText: string, newText: string) => DiffResult[]`       | Word-level diff between two texts |
| `compareParagraphs` | `(oldParas: string[], newParas: string[]) => DiffResult[]` | Paragraph-level diff              |

---

## Data Layer

### Metadata File: `.versions/metadata.json`

```json
{
  "versions": [
    {
      "version": 1,
      "timestamp": "...",
      "label": "..."
    }
  ]
}
```

### Version Storage: `.versions/`

```
.versions/
├── metadata.json
├── v1.docx
├── v2.docx
└── ...
```

---

## Type Definitions

### Version (`src/types/version.ts`)

```ts
interface Version {
  version: number;
  timestamp: string;
  label: string;
}
```

---

## Architecture Notes

1. Commands are thin entry points — no business logic.
2. All logic lives in services.
3. Services are imported using `.js` extension (ESM requirement).
4. Path resolution is centralised in `version.service.ts` and `docx.service.ts`.
