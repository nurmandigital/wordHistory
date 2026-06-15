# STAB-008: Cleanup Plan

## Status: Pending Approval

---

## 1. Files To Delete

### Legacy Duplicates (src/ root)

These files are dead code — exact copies of `src/commands/` versions. No npm script references them.

| File                        | Reason                                            |
| --------------------------- | ------------------------------------------------- |
| `src/compare.ts`            | Duplicate of `src/commands/compare.ts`            |
| `src/compare-paragraphs.ts` | Duplicate of `src/commands/compare-paragraphs.ts` |
| `src/read-docx.ts`          | Duplicate of `src/commands/read-docx.ts`          |
| `src/explore-docx.ts`       | Duplicate of `src/commands/explore-docx.ts`       |
| `src/explore-both.ts`       | Duplicate of `src/commands/explore-both.ts`       |
| `src/save-version.ts`       | Duplicate of `src/commands/save-version.ts`       |
| `src/restore-version.ts`    | Duplicate of `src/commands/restore-version.ts`    |

### Retired Prototype Commands (src/commands/)

These commands are superseded by `compare-versions.ts` and provide no value to end users or development workflow.

| File                                 | Reason                                                            |
| ------------------------------------ | ----------------------------------------------------------------- |
| `src/commands/compare.ts`            | Word-level diff CLI; superseded by compare-versions               |
| `src/commands/compare-paragraphs.ts` | Paragraph diff CLI; superseded by compare-versions                |
| `src/commands/explore-both.ts`       | Dual file explorer; superseded by compare-versions + explore-docx |

**Total files to delete: 10**

---

## 2. npm Scripts To Remove (package.json)

| Script               | Current Value                                |
| -------------------- | -------------------------------------------- |
| `compare`            | `npx tsx src/commands/compare.ts`            |
| `compare-paragraphs` | `npx tsx src/commands/compare-paragraphs.ts` |
| `explore-both`       | `npx tsx src/commands/explore-both.ts`       |

**Scripts to keep:**

- `save` → save-version.ts ✅
- `restore` → restore-version.ts ✅
- `history` → history.ts ✅
- `compare-versions` → compare-versions.ts ✅
- `read` → read-docx.ts ✅ (dev tool)
- `explore` → explore-docx.ts ✅ (dev tool)

---

## 3. Impact Analysis

### No Impact (Safe to Delete)

| File                                 | Imports From         | Imported By               |
| ------------------------------------ | -------------------- | ------------------------- |
| `src/compare.ts`                     | `compare.service.js` | Nothing                   |
| `src/compare-paragraphs.ts`          | `compare.service.js` | Nothing                   |
| `src/explore-both.ts`                | `docx.service.js`    | Nothing                   |
| `src/commands/compare.ts`            | `compare.service.js` | Nothing (npm script only) |
| `src/commands/compare-paragraphs.ts` | `compare.service.js` | Nothing (npm script only) |
| `src/commands/explore-both.ts`       | `docx.service.js`    | Nothing (npm script only) |
| All 7 `src/*.ts` root files          | Various services     | Nothing                   |

### Services That Remain (NOT deleted)

| Service                                     | Used By                                                    |
| ------------------------------------------- | ---------------------------------------------------------- |
| `compareWords()` in compare.service.ts      | Used internally by `compareParagraphs()` — still needed    |
| `compareParagraphs()` in compare.service.ts | Used by `compareVersions()` — still needed                 |
| `getParagraphs()` in docx.service.ts        | Used by compare.service.ts, explore-docx.ts — still needed |
| `readDocx()` in docx.service.ts             | Used by read-docx.ts, version.service.ts — still needed    |

### Risk Assessment

- **Risk Level: LOW**
- All deleted files are leaf nodes (entry points only)
- No service or utility depends on them
- No other command imports from them
- All underlying service functions remain intact

### Other Files To Review

| File                 | Status                                                                       |
| -------------------- | ---------------------------------------------------------------------------- |
| `metadata-good.json` | Appears to be a test/reference file in project root. Review if still needed. |

---

## 4. Execution Plan

1. Delete 7 legacy `src/*.ts` root files
2. Delete 3 retired `src/commands/` files
3. Remove 3 npm scripts from `package.json`
4. Run `npx tsc --noEmit` to verify no compile errors
5. Test remaining 6 commands manually
6. Update `system_map.md` to reflect removed files
7. Git commit with message: `chore: STAB-008 cleanup retired prototype commands`

---

**Status: ANALYSIS ONLY — Waiting for approval before implementation.**
